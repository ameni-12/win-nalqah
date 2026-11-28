import type { ReactNode } from 'react'
import { ArrowRight, BellRing, CalendarDays, Coins, ReceiptText, ShieldCheck, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ROUTES } from '@/config/routes'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useNow } from '@/hooks/useNow'
import { formatPrice, formatRelativeSlot } from '@/lib/format'
import { OrderStatusBadge } from '@/features/orders/components/OrderStatusBadge'
import { ReservationStatusBadge } from '@/features/reservations/components/ReservationStatusBadge'
import { buttonStyles } from '@/components/ui/button-styles'
import { ErrorState } from '@/components/ui/ErrorState'
import { RevenueChart } from '../components/RevenueChart'
import { useMyShop, useSellerDashboard } from '../hooks/useSeller'
import { bookingValue, localDateKey } from '../lib/dashboard'
import { canRequestVerification } from '../lib/verification'

export function SellerDashboardPage() {
  useDocumentTitle('Seller dashboard')
  const { data: shop } = useMyShop()
  const { data: dashboard, isPending, isError, refetch } = useSellerDashboard()
  const now = useNow(60_000)

  if (isError) return <ErrorState onRetry={() => void refetch()} />
  if (isPending || !dashboard) return <DashboardSkeleton />

  const weekTotal = dashboard.revenueByDay.reduce((sum, day) => sum + day.total, 0)
  const awaiting = dashboard.awaiting.orders + dashboard.awaiting.bookings
  const kpis: { label: string; value: string | number; icon: LucideIcon; hint: string }[] = [
    { label: 'Orders today', value: dashboard.today.orders, icon: ReceiptText, hint: 'Placed since midnight' },
    { label: 'Bookings today', value: dashboard.today.bookings, icon: CalendarDays, hint: 'Appointments on today’s agenda' },
    { label: 'Revenue today', value: formatPrice(dashboard.today.revenue), icon: Coins, hint: 'Orders + confirmed bookings' },
    {
      label: 'Awaiting reply',
      value: awaiting,
      icon: BellRing,
      hint: `${dashboard.awaiting.orders} orders · ${dashboard.awaiting.bookings} bookings`,
    },
  ]

  return (
    <div className="space-y-8">
      {shop && canRequestVerification(shop.verification.status) && (
        <div className="flex flex-wrap items-center gap-4 rounded-xl bg-gradient-to-br from-amber/30 to-beige p-5">
          <ShieldCheck className="size-7 shrink-0 text-brown" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-navy">
              {shop.verification.status === 'rejected' ? 'Your verification needs another look' : 'Get the verified badge'}
            </p>
            <p className="text-sm text-ink/80">Verified shops earn more trust for bookings and cash-on-delivery orders.</p>
          </div>
          <Link to={ROUTES.sellerVerification} className={buttonStyles({ variant: 'secondary', size: 'sm' })}>
            {shop.verification.status === 'rejected' ? 'Resubmit' : 'Request verification'}
          </Link>
        </div>
      )}

      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Today at a glance">
        {kpis.map((kpi) => (
          <li key={kpi.label} className="rounded-xl border border-line bg-white p-4 sm:p-5">
            <span className="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted uppercase">
              <kpi.icon className="size-4 text-turquoise-700" aria-hidden="true" />
              {kpi.label}
            </span>
            <span className="mt-2 block font-display text-3xl font-semibold text-navy tabular-nums">{kpi.value}</span>
            <span className="mt-1 block text-xs text-muted">{kpi.hint}</span>
          </li>
        ))}
      </ul>

      <section aria-labelledby="revenue-title" className="rounded-xl border border-line bg-white p-5 sm:p-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="revenue-title" className="font-sans text-lg font-semibold text-navy">
              Revenue, last 7 days
            </h2>
            <p className="text-sm text-muted">Orders on the day placed, bookings on the day of the appointment (TND).</p>
          </div>
          <p className="font-display text-2xl font-semibold text-navy tabular-nums">{formatPrice(weekTotal)}</p>
        </div>
        <RevenueChart days={dashboard.revenueByDay} today={localDateKey(now)} />
      </section>

      <div className="grid gap-8 lg:grid-cols-2">
        <section aria-labelledby="upcoming-title">
          <h2 id="upcoming-title" className="text-2xl font-semibold">
            Upcoming bookings
          </h2>
          {dashboard.upcomingBookings.length ? (
            <ul className="mt-4 divide-y divide-line rounded-xl border border-line bg-white">
              {dashboard.upcomingBookings.map((booking) => (
                <li key={booking.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3">
                  <span className="w-full text-sm font-semibold text-navy sm:w-36 sm:shrink-0">{formatRelativeSlot(booking.slot.start, now)}</span>
                  <span className="min-w-0 flex-1 basis-40">
                    <span className="block truncate text-sm font-medium text-ink">{booking.service.name}</span>
                    <span className="block text-xs text-muted">
                      {booking.contact.name}
                      {booking.partySize > 1 && ` · ${booking.partySize} people`}
                      {booking.service.price !== null && ` · ${formatPrice(bookingValue(booking))}`}
                    </span>
                  </span>
                  <ReservationStatusBadge status={booking.status} />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyList>No upcoming bookings. They’ll appear here as soon as customers book your services.</EmptyList>
          )}
        </section>

        <section aria-labelledby="recent-orders-title">
          <h2 id="recent-orders-title" className="text-2xl font-semibold">
            Recent orders
          </h2>
          {dashboard.recentOrders.length ? (
            <ul className="mt-4 divide-y divide-line rounded-xl border border-line bg-white">
              {dashboard.recentOrders.map((order) => (
                <li key={order.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3">
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-navy">{order.number}</span>
                    <span className="block text-xs text-muted">
                      {order.contact.name} · {order.items.reduce((sum, item) => sum + item.quantity, 0)} items ·{' '}
                      {order.fulfilment === 'delivery' ? 'Delivery' : 'Pickup'}
                    </span>
                  </span>
                  <span className="text-sm font-semibold tabular-nums">{formatPrice(order.total)}</span>
                  <OrderStatusBadge status={order.status} />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyList>
              No orders yet. Product management arrives in the next release; your services can already be booked.
            </EmptyList>
          )}
        </section>
      </div>

      <p className="flex items-center gap-2 text-sm text-muted">
        <ArrowRight className="size-4" aria-hidden="true" />
        Next up in your workspace: answering orders and bookings, products and service availability.
      </p>
    </div>
  )
}

function EmptyList({ children }: { children: ReactNode }) {
  return <p className="mt-4 rounded-xl border border-dashed border-line bg-white px-5 py-8 text-center text-sm text-muted">{children}</p>
}

function DashboardSkeleton() {
  return (
    <div className="space-y-8" aria-busy="true" aria-label="Loading your dashboard">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="h-32 animate-pulse rounded-xl bg-beige" />
        ))}
      </div>
      <div className="h-80 animate-pulse rounded-xl bg-beige" />
    </div>
  )
}
