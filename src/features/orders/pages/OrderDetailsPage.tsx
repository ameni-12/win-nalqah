import { useState, type ReactNode } from 'react'
import { ArrowLeft, Banknote, Check, Loader2, Package, PartyPopper, Phone, ReceiptText, StickyNote } from 'lucide-react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { paths, ROUTES } from '@/config/routes'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { getErrorMessage } from '@/lib/api-error'
import { cn } from '@/lib/cn'
import { formatPrice } from '@/lib/format'
import { toast } from '@/lib/toast-store'
import type { Order, OrderStatus } from '@/types/account'
import { Button } from '@/components/ui/Button'
import { buttonStyles } from '@/components/ui/button-styles'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { MediaImage } from '@/components/ui/MediaImage'
import { OrderStatusBadge } from '../components/OrderStatusBadge'
import { useCancelOrder, useOrder } from '../hooks/useOrders'
import { CANCELLABLE_STATUSES, FULFILMENT_ICON, isActiveOrder, ORDER_STATUS, ORDER_STEPS, PAYMENT_LABEL } from '../lib/order-status'

const dateTimeFormatter = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
})

export function OrderDetailsPage() {
  const { orderId = '' } = useParams()
  const { data: order, isPending, isError, refetch } = useOrder(orderId)
  useDocumentTitle(order ? `Order ${order.number}` : 'Order')

  if (isPending) return <div className="h-96 animate-pulse rounded-xl bg-beige-200/60" aria-busy="true" />
  if (isError) return <ErrorState onRetry={() => void refetch()} />
  if (!order) {
    return (
      <EmptyState
        icon={ReceiptText}
        title="Order not found"
        description="This order doesn’t exist or belongs to another account."
        action={
          <Link to={ROUTES.orders} className={buttonStyles({ variant: 'secondary' })}>
            Back to my orders
          </Link>
        }
      />
    )
  }

  return <OrderView order={order} />
}

function OrderView({ order }: { order: Order }) {
  const [params] = useSearchParams()
  const justPlaced = params.get('placed') === '1'
  const FulfilmentIcon = FULFILMENT_ICON[order.fulfilment]

  return (
    <div className="space-y-6">
      <Link to={ROUTES.orders} className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-navy">
        <ArrowLeft className="size-4" aria-hidden="true" />
        All orders
      </Link>

      {justPlaced && <PlacedBanner order={order} />}

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted">Order {order.number}</p>
          <h2 className="mt-1 text-3xl font-semibold">{ORDER_STATUS[order.status].label}</h2>
          <p className="mt-1 text-muted">{ORDER_STATUS[order.status].description}</p>
        </div>
        <OrderStatusBadge status={order.status} className="text-sm" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-6">
          <section aria-label="Order progress" className="rounded-xl border border-line bg-white p-5 sm:p-6">
            <h3 className="font-sans font-semibold text-navy">Tracking</h3>
            <Timeline order={order} />
            {isActiveOrder(order) && (
              <p className="mt-4 flex items-center gap-2 text-xs text-muted">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-turquoise opacity-60" />
                  <span className="relative inline-flex size-2 rounded-full bg-turquoise" />
                </span>
                Live — updates automatically
              </p>
            )}
          </section>

          <section aria-label="Items" className="rounded-xl border border-line bg-white">
            <h3 className="border-b border-line px-5 py-4 font-sans font-semibold text-navy">
              Items from{' '}
              <Link to={paths.shop(order.shop.id)} className="hover:text-turquoise-700 hover:underline">
                {order.shop.name}
              </Link>
            </h3>
            <ul className="divide-y divide-line px-5">
              {order.items.map((item) => (
                <li key={item.variantId} className="flex items-center gap-4 py-4">
                  <Link to={paths.product(item.productId)} className="shrink-0">
                    <MediaImage src={item.image} alt="" fallbackIcon={Package} className="size-16 rounded-lg" />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link to={paths.product(item.productId)} className="font-semibold text-navy hover:underline">
                      {item.name}
                    </Link>
                    <p className="text-sm text-muted">
                      {item.variantLabel} · {item.quantity} × {formatPrice(item.price)}
                    </p>
                  </div>
                  <p className="font-semibold tabular-nums">{formatPrice(item.price * item.quantity)}</p>
                </li>
              ))}
            </ul>
            <dl className="space-y-2 border-t border-line px-5 py-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">Subtotal</dt>
                <dd className="tabular-nums">{formatPrice(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">{order.fulfilment === 'delivery' ? 'Delivery' : 'Pickup'}</dt>
                <dd className="tabular-nums">{order.deliveryFee ? formatPrice(order.deliveryFee) : 'Free'}</dd>
              </div>
              <div className="flex justify-between border-t border-line pt-2 text-base font-semibold text-navy">
                <dt>Total</dt>
                <dd className="tabular-nums">{formatPrice(order.total)}</dd>
              </div>
            </dl>
          </section>
        </div>

        <aside className="space-y-6">
          <section aria-label="Delivery details" className="space-y-4 rounded-xl border border-line bg-white p-5 text-sm">
            <Detail icon={FulfilmentIcon} title={order.fulfilment === 'delivery' ? 'Home delivery' : 'Pickup in store'}>
              {order.address ? (
                <>
                  {order.address.street}
                  <br />
                  {order.address.city}, {order.address.governorate}
                </>
              ) : (
                <Link to={`${paths.shop(order.shop.id)}#about`} className="font-semibold text-turquoise-700 hover:underline">
                  Shop address & hours
                </Link>
              )}
            </Detail>
            <Detail icon={Phone} title="Contact">
              {order.contact.name}
              <br />
              {order.contact.phone}
            </Detail>
            <Detail icon={Banknote} title="Payment">
              {PAYMENT_LABEL[order.payment]}
            </Detail>
            {order.note && (
              <Detail icon={StickyNote} title="Note">
                {order.note}
              </Detail>
            )}
            <Detail icon={ReceiptText} title="Placed">
              {dateTimeFormatter.format(new Date(order.createdAt))}
            </Detail>
          </section>
          {CANCELLABLE_STATUSES.includes(order.status) && <CancelOrder order={order} />}
        </aside>
      </div>
    </div>
  )
}

function Timeline({ order }: { order: Order }) {
  const reachedAt = new Map(order.history.map((entry) => [entry.status, entry.at]))
  const steps: OrderStatus[] =
    order.status === 'cancelled'
      ? [...order.history.map((entry) => entry.status)]
      : ORDER_STEPS[order.fulfilment]
  const currentIndex = steps.indexOf(order.status)

  return (
    <ol className="mt-5">
      {steps.map((status, index) => {
        const at = reachedAt.get(status)
        const isDone = index < currentIndex || (index === currentIndex && !isActiveOrder(order))
        const isCurrent = index === currentIndex && isActiveOrder(order)
        const isCancelled = status === 'cancelled'
        const Icon = ORDER_STATUS[status].icon
        return (
          <li key={status} className="relative flex gap-4 pb-6 last:pb-0">
            {index < steps.length - 1 && (
              <span
                aria-hidden="true"
                className={cn(
                  'absolute top-9 bottom-0 left-[1.0625rem] w-0.5 rounded-full',
                  index < currentIndex ? 'bg-turquoise' : 'bg-line',
                )}
              />
            )}
            <span
              className={cn(
                'relative flex size-9 shrink-0 items-center justify-center rounded-full transition-colors',
                isCancelled
                  ? 'bg-red-50 text-red-700'
                  : isDone
                    ? 'bg-turquoise text-navy'
                    : isCurrent
                      ? 'bg-navy text-amber ring-4 ring-turquoise/25'
                      : 'bg-beige-50 text-muted ring-1 ring-line',
              )}
            >
              {isDone && !isCancelled ? <Check className="size-4.5" aria-hidden="true" /> : <Icon className="size-4.5" aria-hidden="true" />}
            </span>
            <div className="pt-1.5">
              <p className={cn('font-semibold', at ? 'text-navy' : 'text-muted')}>
                {ORDER_STATUS[status].label}
                {isCurrent && <span className="sr-only"> (current step)</span>}
              </p>
              <p className="text-sm text-muted">{at ? dateTimeFormatter.format(new Date(at)) : 'Pending'}</p>
            </div>
          </li>
        )
      })}
    </ol>
  )
}

function Detail({ icon: Icon, title, children }: { icon: typeof Phone; title: string; children: ReactNode }) {
  return (
    <div className="flex gap-3">
      <Icon className="mt-0.5 size-4.5 shrink-0 text-turquoise-700" aria-hidden="true" />
      <div>
        <p className="font-semibold text-navy">{title}</p>
        <div className="mt-0.5 text-muted">{children}</div>
      </div>
    </div>
  )
}

function CancelOrder({ order }: { order: Order }) {
  const [confirming, setConfirming] = useState(false)
  const cancel = useCancelOrder()

  if (!confirming) {
    return (
      <Button variant="outline" className="w-full" onClick={() => setConfirming(true)}>
        Cancel order
      </Button>
    )
  }

  return (
    <div role="alertdialog" aria-labelledby="cancel-title" className="rounded-xl border border-red-200 bg-red-50 p-4">
      <p id="cancel-title" className="font-semibold text-red-900">
        Cancel order {order.number}?
      </p>
      <p className="mt-1 text-sm text-red-800">The shop will be notified. This can’t be undone.</p>
      {cancel.isError && <p className="mt-2 text-sm font-medium text-red-900">{getErrorMessage(cancel.error)}</p>}
      <div className="mt-3 flex gap-2">
        <Button
          size="sm"
          className="bg-red-600 text-white hover:bg-red-700"
          disabled={cancel.isPending}
          onClick={() =>
            cancel.mutate(order.id, {
              onSuccess: () => toast({ tone: 'info', title: 'Order cancelled', description: order.number }),
            })
          }
        >
          {cancel.isPending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          Yes, cancel
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setConfirming(false)}>
          Keep order
        </Button>
      </div>
    </div>
  )
}

const CONFETTI_COLORS = ['#14b8a6', '#f2b35e', '#0b1f3a', '#844f39', '#e7f8f6']

function PlacedBanner({ order }: { order: Order }) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-navy p-6 text-white sm:p-8">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 motion-reduce:hidden">
        {Array.from({ length: 28 }, (_, index) => (
          <span
            key={index}
            className="absolute top-0 block h-3 w-1.5 rounded-sm opacity-0 animate-[confetti-fall_2.6s_ease-in_forwards]"
            style={{
              left: `${(index * 37) % 100}%`,
              backgroundColor: CONFETTI_COLORS[index % CONFETTI_COLORS.length],
              animationDelay: `${(index % 7) * 90}ms`,
              rotate: `${(index * 47) % 360}deg`,
            }}
          />
        ))}
      </div>
      <div className="relative flex items-start gap-4">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-turquoise text-navy motion-safe:animate-[heart-pop_600ms_ease-out]">
          <PartyPopper className="size-6" aria-hidden="true" />
        </span>
        <div>
          <p className="font-display text-2xl font-semibold text-white">Thank you! Your order is placed.</p>
          <p className="mt-1 text-white/75">
            {order.shop.name} will call {order.contact.phone} to confirm. You’ll{' '}
            {order.payment === 'cash_on_delivery' ? 'pay cash on delivery' : 'pay when you pick it up'} —{' '}
            <strong className="text-amber">{formatPrice(order.total)}</strong>.
          </p>
        </div>
      </div>
    </div>
  )
}
