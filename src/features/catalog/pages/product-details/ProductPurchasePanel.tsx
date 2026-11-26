import { useState } from 'react'
import { Banknote, ShoppingBag, Store, Zap } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { MAX_LINE_QUANTITY } from '@/config/commerce'
import { paths } from '@/config/routes'
import { cn } from '@/lib/cn'
import { formatPrice } from '@/lib/format'
import { toast } from '@/lib/toast-store'
import type { Product, ProductVariant } from '@/types/marketplace'
import { cartActions } from '@/features/cart/lib/cart-store'
import { availabilityStyles } from '@/components/marketplace/availability'
import { Button } from '@/components/ui/Button'
import { QuantityStepper } from '@/components/ui/QuantityStepper'
import { defaultVariant, getVariantAvailability, isPurchasable, LOW_STOCK_THRESHOLD } from '../../lib/product-availability'
import { VariantSelector } from './VariantSelector'

function stockMessage(stock: number, status: ReturnType<typeof getVariantAvailability>) {
  switch (status) {
    case 'made_to_order':
      return 'Made for you after you order — the shop confirms the lead time.'
    case 'out_of_stock':
      return 'Currently unavailable. Choose another option or check back later.'
    case 'low_stock':
      return stock === 1 ? 'Only 1 left in stock.' : `Only ${stock} left in stock.`
    default:
      return stock > LOW_STOCK_THRESHOLD * 3 ? 'In stock and ready to order.' : `${stock} in stock.`
  }
}

const maxQuantityFor = (product: Product, variant: ProductVariant) =>
  product.madeToOrder ? MAX_LINE_QUANTITY : Math.min(variant.stock, MAX_LINE_QUANTITY)

export function ProductPurchasePanel({ product }: { product: Product }) {
  const [selected, setSelected] = useState(() => defaultVariant(product))
  const [quantity, setQuantity] = useState(1)
  const navigate = useNavigate()
  const status = getVariantAvailability(product, selected)
  const availability = availabilityStyles[status]
  const canBuy = isPurchasable(status)
  const max = Math.max(maxQuantityFor(product, selected), 1)

  const selectVariant = (variant: ProductVariant) => {
    setSelected(variant)
    setQuantity((value) => Math.min(value, Math.max(maxQuantityFor(product, variant), 1)))
  }

  const addToCart = () =>
    cartActions.add({
      productId: product.id,
      variantId: selected.id,
      name: product.name,
      variantLabel: selected.label,
      image: product.images[0],
      price: selected.price,
      quantity,
      maxQuantity: product.madeToOrder ? null : selected.stock,
      shop: product.shop,
    })

  return (
    <div className="space-y-6">
      <div>
        <p className="text-3xl font-semibold text-navy">{formatPrice(selected.price)}</p>
        <div role="status" aria-live="polite" className="mt-2 text-sm">
          <p className="flex items-center gap-2 font-semibold text-ink">
            <span className={cn('size-2.5 rounded-full', availability.dotClassName)} aria-hidden="true" />
            {availability.label}
          </p>
          <p className="mt-1 text-muted">{stockMessage(selected.stock, status)}</p>
        </div>
      </div>

      <VariantSelector product={product} selected={selected} onSelect={selectVariant} />

      <div className="rounded-lg border border-line bg-white p-5">
        <div className="flex flex-wrap items-center gap-3">
          <QuantityStepper label="Quantity" value={quantity} max={max} onChange={setQuantity} />
          <Button
            size="lg"
            className="min-w-0 flex-1"
            disabled={!canBuy}
            onClick={() => {
              const inCart = addToCart()
              toast({
                title: 'Added to cart',
                description: `${product.name} · ${selected.label} — ${inCart} in cart`,
                action: { label: 'View cart', onClick: cartActions.open },
              })
            }}
          >
            <ShoppingBag className="size-5" aria-hidden="true" />
            Add to cart
          </Button>
        </div>
        <Button
          variant="secondary"
          size="lg"
          className="mt-3 w-full"
          disabled={!canBuy}
          onClick={() => {
            addToCart()
            navigate(paths.checkout(product.shop.id))
          }}
        >
          <Zap className="size-5 text-amber" aria-hidden="true" />
          Buy now
        </Button>
        <ul className="mt-4 grid gap-2 text-sm text-muted sm:grid-cols-2">
          <li className="flex items-center gap-2">
            <Banknote className="size-4 text-turquoise-700" aria-hidden="true" />
            Cash on delivery
          </li>
          <li className="flex items-center gap-2">
            <Store className="size-4 text-turquoise-700" aria-hidden="true" />
            Or pick up from {product.shop.name}
          </li>
        </ul>
      </div>
    </div>
  )
}
