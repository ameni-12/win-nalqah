import { AlertTriangle, ArrowRight, Loader2 } from 'lucide-react'
import { formatPrice } from '@/lib/format'
import type { CartItem } from '@/types/account'
import { Button } from '@/components/ui/Button'
import type { CartQuote, QuoteLine } from '../lib/cart-quote'

function describe(line: QuoteLine, item: CartItem | undefined) {
  const name = item ? `${item.name} (${item.variantLabel})` : 'An item'
  switch (line.status) {
    case 'price_changed':
      return (
        <>
          {name}: price changed from <s className="text-muted">{formatPrice(line.previousPrice)}</s>{' '}
          <ArrowRight className="inline size-3.5" aria-label="to" /> <strong>{formatPrice(line.price)}</strong>
        </>
      )
    case 'insufficient_stock':
      return (
        <>
          {name}: only <strong>{line.available}</strong> left — your quantity will be reduced from {line.requestedQuantity}.
        </>
      )
    case 'unavailable':
      return <>{name} is no longer available and will be removed.</>
    default:
      return null
  }
}

/** Shown at checkout when the shop's prices or stock changed since items were added to the cart. */
export function QuoteChangesNotice({
  quote,
  items,
  onAccept,
  isUpdating,
}: {
  quote: CartQuote
  items: CartItem[]
  onAccept: () => void
  isUpdating: boolean
}) {
  const changed = quote.lines.filter((line) => line.status !== 'ok')

  return (
    <div role="alert" className="rounded-xl border border-amber bg-amber/10 p-5">
      <p className="flex items-center gap-2 font-semibold text-navy">
        <AlertTriangle className="size-5 text-brown" aria-hidden="true" />
        Your cart changed since you added these items
      </p>
      <ul className="mt-3 space-y-1.5 text-sm text-ink">
        {changed.map((line) => (
          <li key={line.variantId} className="flex gap-2">
            <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-brown" />
            <span>{describe(line, items.find((item) => item.variantId === line.variantId))}</span>
          </li>
        ))}
      </ul>
      <Button size="sm" variant="secondary" className="mt-4" onClick={onAccept} disabled={isUpdating}>
        {isUpdating && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
        Update my cart
      </Button>
    </div>
  )
}
