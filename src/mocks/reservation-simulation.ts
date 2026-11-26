// TEMPORARY: simulates the shop answering new booking requests so the flow can be demoed.
import type { Reservation } from '@/types/account'
import type { Service } from '@/types/marketplace'
import { getServiceDays } from '@/features/catalog/lib/service-slots'
import { getSlotOccupancy, seatsLeft } from '@/features/reservations/lib/reservation-rules'

/** Seconds after the request before the shop "answers". */
const RESPONSE_DELAY_S = 20
/** Private appointments requested from this hour on get an earlier time proposed (demo rule). */
const LATE_HOUR = 16

const iso = (ms: number) => new Date(ms).toISOString()

function earlierAlternative(reservation: Reservation, service: Service, all: Reservation[]) {
  const occupancy = getSlotOccupancy(all, service.id)
  const requested = reservation.slot.start
  const day = requested.slice(0, 10)
  const candidates = getServiceDays(service, new Date(reservation.createdAt), 14)
    .flatMap((item) => item.slots)
    .filter((slot) => slot.start !== requested && seatsLeft(service, occupancy, slot.start) >= reservation.partySize)
  // Prefer an earlier time the same day, otherwise the first free slot on another day.
  return (
    candidates.filter((slot) => slot.start.startsWith(day) && slot.start < requested).at(-1) ??
    candidates.find((slot) => !slot.start.startsWith(day) && Number(slot.start.slice(11, 13)) < LATE_HOUR)
  )
}

/** Returns the reservation with any status changes that "happened" since it was requested. */
export function advanceMockReservation(
  reservation: Reservation,
  service: Service | undefined,
  all: Reservation[],
  now = Date.now(),
): Reservation {
  let next = reservation
  const created = new Date(reservation.createdAt).getTime()

  if (next.status === 'pending' && service && now - created >= RESPONSE_DELAY_S * 1000) {
    const at = iso(created + RESPONSE_DELAY_S * 1000)
    const isLate = Number(next.slot.start.slice(11, 13)) >= LATE_HOUR
    const alternative = service.capacity === 1 && isLate ? earlierAlternative(next, service, all) : undefined
    next = alternative
      ? {
          ...next,
          status: 'proposed',
          proposedSlot: alternative,
          history: [...next.history, { status: 'proposed', at, note: 'The shop suggested an earlier time.' }],
        }
      : { ...next, status: 'confirmed', history: [...next.history, { status: 'confirmed', at }] }
  }

  if (next.status === 'confirmed' && new Date(next.slot.end).getTime() <= now) {
    next = { ...next, status: 'completed', history: [...next.history, { status: 'completed', at: iso(new Date(next.slot.end).getTime()) }] }
  }

  return next
}
