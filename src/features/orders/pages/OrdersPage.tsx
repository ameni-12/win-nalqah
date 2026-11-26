import { useState } from 'react'
import { ArrowRight, Package, ReceiptText } from 'lucide-react'
import { Link } from 'react-router-dom'
import { paths, ROUTES } from '@/config/routes'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { cn } from '@/lib/cn'
import { formatPrice } from '@/lib/format'
import type { Order } from '@/types/account'
import { buttonStyles } from '@/components/ui/button-styles'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { FilterChip } from '@/components/ui/FilterChip'
import { MediaImage } from '@/components/ui/MediaImage'
import { OrderStatusBadge } from '../components/OrderStatusBadge'
import { useMyOrders } from '../hooks/useOrders'
import { FULFILMENT_ICON, isActiveOrder } from '../lib/order-status'

const FILTERS = [
  { value: 'all', label: 'All', match: () => true },
  { value: 'active', label: 'In progress', match: isActiveOrder },
  { value: 'completed', label: 'Completed', match: (order: Order) => ['delivered', 'ready'].includes(order.status) },
  { value: 'cancelled', label: 'Cancelled', match: (order: Order) => order.status === 'cancelled' },
] as const

const dateFormatter = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

export function OrdersPage() {
  useDocumentTitle('My orders')
  const { data: orders, isPending, isError, refetch } = useMyOrders()
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['value']>('all')
  const visible = orders?.filter(FILTERS.find((item) => item.value === filter)!.match)

  if (isError) return <ErrorState onRetry={() => void refetch()} />

  return (
    <div>
      <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter orders">
        {FILTERS.map((item) => (
          <FilterChip key={item.value} selected={filter === item.value} onClick={() => setFilter(item.value)}>
            {item.label}
            {orders && <span className="ml-1.5 opacity-60">{orders.filter(item.match).length}</span>}
          </FilterChip>
        ))}
      </div>

      <div className="mt-6">
        {isPending ? (
          <div className="space-y-4" aria-busy="true" aria-label="Loading orders">
            {Array.from({ length: 3 }, (_, index) => (
              <div key={index} className="h-36 animate-pulse rounded-xl bg-beige-200/60" />
            ))}
          </div>
        ) : !visible?.length ? (
          <EmptyState
            icon={ReceiptText}
            title={orders?.length ? 'No orders here' : 'No orders yet'}
            description={
              orders?.length ? 'Try another filter.' : 'When you order from a shop, you’ll track it here step by step.'
            }
            action={
              !orders?.length && (
                <Link to={ROUTES.products} className={buttonStyles({ variant: 'secondary' })}>
                  Start shopping
                </Link>
              )
            }
          />
        ) : (
          <ul className="space-y-4">
            {visible.map((order, index) => (
              <li
                key={order.id}
                className="motion-safe:animate-[fade-up_350ms_ease-out_both]"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <OrderCard order={order} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

function OrderCard({ order }: { order: Order }) {
  const FulfilmentIcon = FULFILMENT_ICON[order.fulfilment]
  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <article className="group relative rounded-xl border border-line bg-white p-5 transition-shadow hover:shadow-card">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-semibold text-navy">{order.shop.name}</p>
          <p className="mt-0.5 text-sm text-muted">
            {order.number} · {dateFormatter.format(new Date(order.createdAt))}
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      <div className="mt-4 flex items-center gap-4">
        <div className="flex -space-x-3">
          {order.items.slice(0, 4).map((item) => (
            <MediaImage
              key={item.variantId}
              src={item.image}
              alt=""
              fallbackIcon={Package}
              className="size-14 rounded-lg ring-2 ring-white"
            />
          ))}
        </div>
        <div className="min-w-0 flex-1 text-sm text-muted">
          <p className="truncate">{order.items.map((item) => item.name).join(', ')}</p>
          <p className="mt-0.5 flex items-center gap-1.5">
            <FulfilmentIcon className="size-4" aria-hidden="true" />
            {itemCount} {itemCount === 1 ? 'item' : 'items'} · {order.fulfilment === 'delivery' ? 'Delivery' : 'Pickup'}
          </p>
        </div>
        <p className="text-lg font-semibold text-navy tabular-nums">{formatPrice(order.total)}</p>
      </div>

      <Link
        to={paths.order(order.id)}
        className={cn(
          'mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-turquoise-700 after:absolute after:inset-0',
          'group-hover:text-navy',
        )}
      >
        {isActiveOrder(order) ? 'Track order' : 'View details'}
        <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
      </Link>
    </article>
  )
}
