import { describe, expect, it } from 'vitest'
import { makeReservation, makeService, MONDAY_8AM } from '@/test/fixtures'
import { canCancelReservation, getSlotOccupancy, heldSlot, seatsLeft, validateBooking } from './reservation-rules'

const SLOT = '2026-11-30T09:00'

describe('getSlotOccupancy', () => {
  it('sums party sizes of active reservations per slot', () => {
    const occupancy = getSlotOccupancy(
      [
        makeReservation({ id: 'a', partySize: 2, slot: { start: SLOT, end: '2026-11-30T10:00' } }),
        makeReservation({ id: 'b', partySize: 1, status: 'pending', slot: { start: SLOT, end: '2026-11-30T10:00' } }),
        makeReservation({ id: 'c', partySize: 3, status: 'cancelled', slot: { start: SLOT, end: '2026-11-30T10:00' } }),
        makeReservation({ id: 'd', partySize: 1, service: { id: 'other', name: '', durationMinutes: 60, price: 1 } }),
      ],
      'svc-test',
    )
    expect(occupancy).toEqual({ [SLOT]: 3 })
  })

  it('counts a proposed reservation against the proposed slot', () => {
    const reservation = makeReservation({
      status: 'proposed',
      slot: { start: '2026-11-30T11:00', end: '2026-11-30T12:00' },
      proposedSlot: { start: SLOT, end: '2026-11-30T10:00' },
    })
    expect(heldSlot(reservation).start).toBe(SLOT)
    expect(getSlotOccupancy([reservation], 'svc-test')).toEqual({ [SLOT]: 1 })
  })
})

describe('validateBooking', () => {
  const base = { service: makeService(), slotStart: SLOT, partySize: 1, occupancy: {}, ownReservations: [], now: MONDAY_8AM }

  it('accepts a valid request', () => {
    expect(validateBooking(base)).toBeNull()
  })

  it('rejects slots that are not offered', () => {
    expect(validateBooking({ ...base, slotStart: '2026-11-30T09:15' })).toMatch(/no longer available/)
    expect(validateBooking({ ...base, slotStart: '2026-12-06T09:00' })).toMatch(/no longer available/) // Sunday
  })

  it('enforces capacity and remaining seats', () => {
    expect(validateBooking({ ...base, partySize: 3 })).toMatch(/up to 2 people/)
    expect(validateBooking({ ...base, occupancy: { [SLOT]: 2 } })).toMatch(/fully booked/)
    expect(validateBooking({ ...base, partySize: 2, occupancy: { [SLOT]: 1 } })).toMatch(/Only 1 place is left/)
  })

  it('explains private services', () => {
    expect(validateBooking({ ...base, service: makeService({ capacity: 1 }), partySize: 2 })).toMatch(/private service/)
  })

  it('rejects invalid party sizes', () => {
    expect(validateBooking({ ...base, partySize: 0 })).toMatch(/how many people/)
    expect(validateBooking({ ...base, partySize: 1.5 })).toMatch(/how many people/)
  })

  it('prevents double booking the same slot', () => {
    const existing = makeReservation({ status: 'pending', slot: { start: SLOT, end: '2026-11-30T10:00' } })
    expect(validateBooking({ ...base, ownReservations: [existing] })).toMatch(/already have a booking/)
    // A cancelled booking doesn't block rebooking.
    expect(validateBooking({ ...base, ownReservations: [{ ...existing, status: 'cancelled' }] })).toBeNull()
  })
})

describe('seatsLeft', () => {
  it('never goes below zero', () => {
    expect(seatsLeft(makeService(), { [SLOT]: 5 }, SLOT)).toBe(0)
    expect(seatsLeft(makeService(), {}, SLOT)).toBe(2)
  })
})

describe('canCancelReservation', () => {
  const future = makeReservation({ slot: { start: '2026-12-01T09:00', end: '2026-12-01T10:00' } })

  it('allows cancelling active bookings before they start', () => {
    expect(canCancelReservation(future, MONDAY_8AM)).toBe(true)
    expect(canCancelReservation({ ...future, status: 'pending' }, MONDAY_8AM)).toBe(true)
  })

  it('blocks cancelling finished, cancelled or started bookings', () => {
    expect(canCancelReservation({ ...future, status: 'completed' }, MONDAY_8AM)).toBe(false)
    expect(canCancelReservation({ ...future, status: 'cancelled' }, MONDAY_8AM)).toBe(false)
    expect(canCancelReservation(future, new Date(2026, 11, 1, 9, 30))).toBe(false)
  })
})
