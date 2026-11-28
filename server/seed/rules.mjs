// Business rules shared by the seed generator and the checker. They mirror docs/ARCHITECTURE.md
// (status machines) and src/config/commerce.ts (delivery fee), so the data is valid by construction.

/** Reference "now" for the data set. Dates are spread before (and bookings a little after) it. */
export const ANCHOR = new Date('2026-11-28T10:00:00Z')

/** Tunisia is UTC+1 all year (no daylight saving). Slots are stored as local "YYYY-MM-DDTHH:mm". */
export const TZ_OFFSET_MINUTES = 60

export const DELIVERY_FEE = 7
export const FREE_DELIVERY_THRESHOLD = 150
export const deliveryFeeFor = (subtotal, fulfilment) =>
  fulfilment === 'pickup' || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE

export const ORDER_TRANSITIONS = {
  pending: ['confirmed', 'rejected', 'cancelled'],
  confirmed: ['preparing', 'cancelled'],
  preparing: ['ready_for_pickup', 'out_for_delivery', 'cancelled'],
  ready_for_pickup: ['completed', 'cancelled'],
  out_for_delivery: ['completed', 'cancelled'],
  completed: [],
  rejected: [],
  cancelled: [],
}
export const ORDER_TERMINAL = ['completed', 'rejected', 'cancelled']

export const RESERVATION_TRANSITIONS = {
  requested: ['confirmed', 'rejected', 'alternative_proposed', 'cancelled'],
  alternative_proposed: ['confirmed', 'cancelled'],
  confirmed: ['completed', 'cancelled', 'no_show'],
  completed: [],
  rejected: [],
  cancelled: [],
  no_show: [],
}
export const RESERVATION_TERMINAL = ['completed', 'rejected', 'cancelled', 'no_show']
/** Statuses whose party holds seats in `slot` (an open proposal holds seats in `proposedSlot`). */
export const SEAT_HOLDING = ['requested', 'confirmed', 'completed', 'no_show']

export const VERIFICATION_STATUSES = ['unverified', 'pending', 'verified', 'rejected', 'suspended']

const pad = (value) => String(value).padStart(2, '0')
export const toMinutes = (hhmm) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5))
export const fromMinutes = (total) => `${pad(Math.floor(total / 60))}:${pad(total % 60)}`

/** Local calendar date ("YYYY-MM-DD") of an instant in Tunisia. */
export function localDate(instant) {
  const shifted = new Date(instant.getTime() + TZ_OFFSET_MINUTES * 60_000)
  return shifted.toISOString().slice(0, 10)
}

/** Instant (Date) of a local Tunisian "YYYY-MM-DDTHH:mm". */
export const localToInstant = (local) => new Date(Date.parse(`${local}:00Z`) - TZ_OFFSET_MINUTES * 60_000)

export const addDays = (isoDate, days) => {
  const date = new Date(`${isoDate}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

export const weekdayOf = (isoDate) => new Date(`${isoDate}T00:00:00Z`).getUTCDay()

/**
 * Bookable slots of a service on a local date: each availability window is cut into consecutive
 * slots of the service duration, starting at the window start; a slot must end within the window.
 */
export function slotsOn(service, isoDate) {
  const weekday = weekdayOf(isoDate)
  return service.availability
    .filter((rule) => rule.weekday === weekday)
    .flatMap((rule) => {
      const slots = []
      for (let start = toMinutes(rule.start); start + service.durationMinutes <= toMinutes(rule.end); start += service.durationMinutes) {
        slots.push({ start: `${isoDate}T${fromMinutes(start)}`, end: `${isoDate}T${fromMinutes(start + service.durationMinutes)}` })
      }
      return slots
    })
}

/** Seats used per "serviceId|slotStart". */
export function occupancy(reservations) {
  const seats = new Map()
  const add = (serviceId, start, count) => seats.set(`${serviceId}|${start}`, (seats.get(`${serviceId}|${start}`) ?? 0) + count)
  for (const reservation of reservations) {
    if (SEAT_HOLDING.includes(reservation.status)) add(reservation.serviceId, reservation.slot.start, reservation.partySize)
    if (reservation.status === 'alternative_proposed') add(reservation.serviceId, reservation.proposedSlot.start, reservation.partySize)
  }
  return seats
}

/** Mean rounded to one decimal, as stored on shops, products and services. */
export const ratingSummary = (ratings) =>
  ratings.length
    ? { average: Math.round((ratings.reduce((sum, value) => sum + value, 0) / ratings.length) * 10) / 10, count: ratings.length }
    : { average: 0, count: 0 }
