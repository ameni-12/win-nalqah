import type { Reservation, ReservationStatus, SlotOccupancy } from '@/types/account'
import type { Service } from '@/types/marketplace'
import { getServiceDays } from '@/features/catalog/lib/service-slots'

/** How far ahead customers can book. */
export const BOOKING_WINDOW_DAYS = 14

/** Reservations that hold seats in a slot. */
export const ACTIVE_RESERVATION_STATUSES: ReservationStatus[] = ['pending', 'confirmed', 'proposed']

/** Customers may cancel or respond until the appointment starts. */
export const CANCELLABLE_RESERVATION_STATUSES: ReservationStatus[] = ['pending', 'confirmed', 'proposed']

/** The slot a reservation currently holds: the shop's proposal while one is pending. */
export const heldSlot = (reservation: Reservation) =>
  reservation.status === 'proposed' && reservation.proposedSlot ? reservation.proposedSlot : reservation.slot

export const isActiveReservation = (reservation: Reservation) =>
  ACTIVE_RESERVATION_STATUSES.includes(reservation.status)

/** Seats taken per slot start for one service, counting only active reservations. */
export function getSlotOccupancy(reservations: Reservation[], serviceId: string): SlotOccupancy {
  const occupancy: SlotOccupancy = {}
  for (const reservation of reservations) {
    if (reservation.service.id !== serviceId || !isActiveReservation(reservation)) continue
    const start = heldSlot(reservation).start
    occupancy[start] = (occupancy[start] ?? 0) + reservation.partySize
  }
  return occupancy
}

export const seatsLeft = (service: Service, occupancy: SlotOccupancy, slotStart: string) =>
  Math.max(service.capacity - (occupancy[slotStart] ?? 0), 0)

/** A reservation can be cancelled only while its status allows it and the held time slot is still in the future. */
export function canCancelReservation(reservation: Reservation, now = new Date()): boolean {
  return (
    CANCELLABLE_RESERVATION_STATUSES.includes(reservation.status) &&
    new Date(heldSlot(reservation).start).getTime() > now.getTime()
  )
}

interface BookingCheck {
  service: Service
  slotStart: string
  partySize: number
  occupancy: SlotOccupancy
  /** The customer's existing reservations, to prevent double booking. */
  ownReservations: Reservation[]
  now?: Date
}

/**
 * Server-side booking validation (mirrored by the API). Returns a user-facing error, or null when
 * the booking can be requested.
 */
export function validateBooking({ service, slotStart, partySize, occupancy, ownReservations, now = new Date() }: BookingCheck): string | null {
  if (!Number.isInteger(partySize) || partySize < 1) return 'Choose how many people are coming.'
  if (partySize > service.capacity) {
    return service.capacity === 1
      ? 'This is a private service for one person per slot.'
      : `This slot fits up to ${service.capacity} people.`
  }

  const slot = getServiceDays(service, now, BOOKING_WINDOW_DAYS)
    .flatMap((day) => day.slots)
    .find((item) => item.start === slotStart)
  if (!slot) return 'This time is no longer available. Please choose another slot.'

  const alreadyBooked = ownReservations.some(
    (reservation) =>
      reservation.service.id === service.id && isActiveReservation(reservation) && heldSlot(reservation).start === slotStart,
  )
  if (alreadyBooked) return 'You already have a booking for this time.'

  const left = seatsLeft(service, occupancy, slotStart)
  if (left === 0) return 'This slot was just fully booked. Please choose another time.'
  if (partySize > left) return `Only ${left} ${left === 1 ? 'place is' : 'places are'} left in this slot.`

  return null
}
