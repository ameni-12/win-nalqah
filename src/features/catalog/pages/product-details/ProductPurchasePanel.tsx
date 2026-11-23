import { useState } from 'react'
import { ShoppingBag } from 'lucide-react'
import { Link } from 'react-router-dom'
import { paths } from '@/config/routes'
import { cn } from '@/lib/cn'
import { formatPrice } from '@/lib/format'
import type { Product } from '@/types/marketplace'
import { availabilityStyles } from '@/components/marketplace/availability'
import { Button } from '@/components/ui/Button'
import { defaultVariant, getVariantAvailability, LOW_STOCK_THRESHOLD } from '../../lib/product-availability'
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

export function ProductPurchasePanel({ product }: { product: Product }) {
  const [selected, setSelected] = useState(() => defaultVariant(product))
  const status = getVariantAvailability(product, selected)
  const availability = availabilityStyles[status]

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

      <VariantSelector product={product} selected={selected} onSelect={setSelected} />

      <div className="rounded-lg border border-line bg-white p-5">
        <Button size="lg" className="w-full" disabled aria-describedby="ordering-note">
          <ShoppingBag className="size-5" aria-hidden="true" />
          Add to cart
        </Button>
        <p id="ordering-note" className="mt-3 text-sm text-muted">
          Online ordering opens soon. Meanwhile, you can{' '}
          <Link to={`${paths.shop(product.shop.id)}#about`} className="font-semibold text-turquoise-700 hover:underline">
            contact {product.shop.name}
          </Link>{' '}
          directly.
        </p>
      </div>
    </div>
  )
}
