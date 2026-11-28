import type { Order, Reservation, ReservationStatus } from '@/types/account'
import type { ShopSummary } from '@/types/marketplace'
import type { RevenueDay, SellerDashboard } from '@/types/seller'

const pad = (value: number) => String(value).padStart(2, '0')

/** Local calendar date of an instant, "YYYY-MM-DD". */
export const localDateKey = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

/** Bookings that hold a seat in the agenda. */
const SCHEDULED: ReservationStatus[] = ['pending', 'confirmed', 'proposed']
/** Bookings that count as earned revenue once their slot day is reached. */
const EARNING: ReservationStatus[] = ['confirmed', 'completed']

export const bookingValue = (reservation: Reservation) => (reservation.service.price ?? 0) * reservation.partySize

/**
 * Seller KPIs for one shop, computed the same way the API will:
 * - orders count on the day they were placed; cancelled orders never count as revenue;
 * - bookings count on the day of their slot; only confirmed/completed bookings with a price earn revenue.
 */
export function computeDashboard(input: {
  shop: ShopSummary
  orders: Order[]
  reservations: Reservation[]
  now?: Date
  days?: number
  listSize?: number
}): SellerDashboard {
  const { shop, now = new Date(), days = 7, listSize = 5 } = input
  const orders = input.orders.filter((order) => order.shop.id === shop.id)
  const reservations = input.reservations.filter((reservation) => reservation.shop.id === shop.id)
  const today = localDateKey(now)

  const revenueByDay: RevenueDay[] = Array.from({ length: days }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (days - 1 - index))
    return { date: localDateKey(date), orders: 0, bookings: 0, total: 0 }
  })
  const byDate = new Map(revenueByDay.map((day) => [day.date, day]))

  for (const order of orders) {
    if (order.status === 'cancelled') continue
    const day = byDate.get(localDateKey(new Date(order.createdAt)))
    if (day) day.orders += order.total
  }
  for (const reservation of reservations) {
    if (!EARNING.includes(reservation.status)) continue
    const day = byDate.get(reservation.slot.start.slice(0, 10))
    if (day) day.bookings += bookingValue(reservation)
  }
  revenueByDay.forEach((day) => (day.total = day.orders + day.bookings))

  const nowLocal = `${today}T${pad(now.getHours())}:${pad(now.getMinutes())}`
  const scheduled = reservations.filter((reservation) => SCHEDULED.includes(reservation.status))

  return {
    shop,
    today: {
      orders: orders.filter((order) => localDateKey(new Date(order.createdAt)) === today).length,
      bookings: scheduled.filter((reservation) => reservation.slot.start.startsWith(today)).length,
      revenue: byDate.get(today)?.total ?? 0,
    },
    awaiting: {
      orders: orders.filter((order) => order.status === 'pending').length,
      bookings: reservations.filter((reservation) => reservation.status === 'pending').length,
    },
    revenueByDay,
    upcomingBookings: scheduled
      .filter((reservation) => reservation.slot.end > nowLocal)
      .sort((a, b) => a.slot.start.localeCompare(b.slot.start))
      .slice(0, listSize),
    recentOrders: [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, listSize),
  }
}

/** Rounds a chart axis maximum up to 1, 2 or 5 × 10ⁿ so gridline labels stay readable. */
export function niceMax(value: number): number {
  if (value <= 0) return 10
  const magnitude = 10 ** Math.floor(Math.log10(value))
  const step = [1, 2, 5, 10].find((factor) => factor * magnitude >= value) ?? 10
  return step * magnitude
}
