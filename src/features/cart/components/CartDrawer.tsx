import { useEffect, useRef } from 'react'
import { ArrowRight, Info, Package, ShoppingBag, Trash2, Truck, X } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { FREE_DELIVERY_THRESHOLD } from '@/config/commerce'
import { paths, ROUTES } from '@/config/routes'
import { formatPrice } from '@/lib/format'
import { Button } from '@/components/ui/Button'
import { buttonStyles } from '@/components/ui/button-styles'
import { MediaImage } from '@/components/ui/MediaImage'
import { QuantityStepper } from '@/components/ui/QuantityStepper'
import { MAX_LINE_QUANTITY } from '@/config/commerce'
import { cartActions, cartCount, groupByShop, useCartState, type CartGroup } from '../lib/cart-store'

/** Mounted once in the layout; opens via `cartActions.open()`. */
export function CartDrawer() {
  const { isOpen } = useCartState()
  return isOpen ? <CartDialog /> : null
}

function CartDialog() {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const { items } = useCartState()
  const groups = groupByShop(items)
  const count = cartCount(items)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    dialog.showModal()
    const root = document.documentElement
    const previousOverflow = root.style.overflow
    root.style.overflow = 'hidden'
    return () => {
      root.style.overflow = previousOverflow
      if (dialog.open) dialog.close()
    }
  }, [])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="cart-title"
      onCancel={(event) => {
        event.preventDefault()
        cartActions.close()
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) cartActions.close()
      }}
      className="m-0 ml-auto h-dvh max-h-dvh w-full max-w-md bg-beige-50 p-0 text-ink shadow-2xl backdrop:bg-navy/45 backdrop:backdrop-blur-sm motion-safe:animate-[drawer-in_260ms_cubic-bezier(0.22,1,0.36,1)]"
    >
      <div className="flex h-full flex-col">
        <header className="flex items-center justify-between border-b border-line bg-white px-5 py-4">
          <h2 id="cart-title" className="flex items-center gap-2 font-sans text-lg font-semibold text-navy">
            <ShoppingBag className="size-5 text-turquoise-700" aria-hidden="true" />
            Your cart
            {count > 0 && <span className="rounded-full bg-navy px-2 py-0.5 text-xs text-white">{count}</span>}
          </h2>
          <button
            type="button"
            onClick={cartActions.close}
            aria-label="Close cart"
            className="flex size-9 items-center justify-center rounded-full text-muted hover:bg-navy/5 hover:text-navy"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </header>

        {groups.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <span className="flex size-20 items-center justify-center rounded-full bg-beige text-brown">
              <ShoppingBag className="size-9" strokeWidth={1.5} aria-hidden="true" />
            </span>
            <p className="mt-5 font-display text-2xl font-semibold text-navy">Your cart is empty</p>
            <p className="mt-2 text-muted">Discover handmade ceramics, local food and more from Tunisian shops.</p>
            <Link to={ROUTES.products} onClick={cartActions.close} className={buttonStyles({ variant: 'secondary' }, 'mt-6')}>
              Browse products
            </Link>
          </div>
        ) : (
          <div className="flex-1 space-y-4 overflow-y-auto p-4">
            {groups.length > 1 && (
              <p className="flex items-start gap-2 rounded-lg bg-amber/15 p-3 text-sm text-ink">
                <Info className="mt-0.5 size-4 shrink-0 text-brown" aria-hidden="true" />
                Items from {groups.length} shops. Each shop prepares its own order, so you check out one shop at a time.
              </p>
            )}
            {groups.map((group) => (
              <ShopGroup key={group.shop.id} group={group} />
            ))}
          </div>
        )}
      </div>
    </dialog>
  )
}

function ShopGroup({ group }: { group: CartGroup }) {
  const navigate = useNavigate()
  const remaining = Math.max(FREE_DELIVERY_THRESHOLD - group.subtotal, 0)
  const progress = Math.min(group.subtotal / FREE_DELIVERY_THRESHOLD, 1)

  return (
    <section aria-label={`Items from ${group.shop.name}`} className="overflow-hidden rounded-xl border border-line bg-white">
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <Link
          to={paths.shop(group.shop.id)}
          onClick={cartActions.close}
          className="font-semibold text-navy hover:text-turquoise-700 hover:underline"
        >
          {group.shop.name}
        </Link>
        <span className="text-xs font-medium text-muted">
          {group.count} {group.count === 1 ? 'item' : 'items'}
        </span>
      </div>

      <ul className="divide-y divide-line">
        {group.items.map((item) => (
          <li key={item.variantId} className="flex gap-3 p-4">
            <Link to={paths.product(item.productId)} onClick={cartActions.close} className="shrink-0">
              <MediaImage src={item.image} alt="" fallbackIcon={Package} className="size-18 rounded-lg" />
            </Link>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-navy">{item.name}</p>
                  <p className="text-sm text-muted">{item.variantLabel}</p>
                </div>
                <button
                  type="button"
                  onClick={() => cartActions.remove(item.variantId)}
                  aria-label={`Remove ${item.name} from cart`}
                  className="flex size-8 shrink-0 items-center justify-center rounded-full text-muted hover:bg-red-50 hover:text-red-700"
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </button>
              </div>
              <div className="mt-2 flex items-center justify-between gap-2">
                <QuantityStepper
                  size="sm"
                  label={`Quantity of ${item.name}`}
                  value={item.quantity}
                  max={Math.min(item.maxQuantity ?? MAX_LINE_QUANTITY, MAX_LINE_QUANTITY)}
                  onChange={(quantity) => cartActions.setQuantity(item.variantId, quantity)}
                />
                <p className="font-semibold text-navy tabular-nums">{formatPrice(item.price * item.quantity)}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div className="space-y-3 bg-beige-50/60 p-4">
        <div>
          <p className="flex items-center gap-2 text-xs font-medium text-muted">
            <Truck className="size-4 text-turquoise-700" aria-hidden="true" />
            {remaining > 0 ? (
              <>
                Add <span className="font-semibold text-navy">{formatPrice(remaining)}</span> for free delivery
              </>
            ) : (
              <span className="font-semibold text-turquoise-700">Free delivery unlocked!</span>
            )}
          </p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line" aria-hidden="true">
            <div
              className="h-full rounded-full bg-gradient-to-r from-turquoise to-turquoise-700 transition-[width] duration-500"
              style={{ width: `${progress * 100}%` }}
            />
          </div>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted">Subtotal</span>
          <span className="text-lg font-semibold text-navy">{formatPrice(group.subtotal)}</span>
        </div>
        <Button
          className="w-full"
          onClick={() => {
            cartActions.close()
            navigate(paths.checkout(group.shop.id))
          }}
        >
          Checkout from {group.shop.name}
          <ArrowRight className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </section>
  )
}
