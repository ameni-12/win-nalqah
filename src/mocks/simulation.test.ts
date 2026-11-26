import { describe, expect, it } from 'vitest'
import { makeReservation, makeService } from '@/test/fixtures'
import type { Order } from '@/types/account'
import { advanceMockOrder } from './order-simulation'
import { advanceMockReservation } from './reservation-simulation'

const created = new Date('2026-11-30T10:00:00Z').getTime()
const after = (seconds: number) => created + seconds * 1000

const order: Order = {
  id: 'o1',
  number: 'WN-1',
  userId: 'u',
  shop: { id: 's', slug: 's', name: 'S' },
  items: [],
  subtotal: 0,
  deliveryFee: 0,
  total: 0,
  fulfilment: 'delivery',
  payment: 'cash_on_delivery',
  status: 'pending',
  history: [{ status: 'pending', at: '2026-11-30T10:00:00Z' }],
  contact: { name: 'A', phone: '1' },
  createdAt: '2026-11-30T10:00:00Z',
}

describe('advanceMockOrder', () => {
  it('walks the delivery steps over time with back-dated history', () => {
    expect(advanceMockOrder(order, after(10)).status).toBe('pending')
    expect(advanceMockOrder(order, after(65)).status).toBe('preparing')
    const delivered = advanceMockOrder(order, after(400))
    expect(delivered.history.map((entry) => entry.status)).toEqual(['pending', 'confirmed', 'preparing', 'shipped', 'delivered'])
    expect(delivered.history[1].at).toBe('2026-11-30T10:00:20.000Z')
  })

  it('ends pickup orders at "ready" and never advances cancelled ones', () => {
    expect(advanceMockOrder({ ...order, fulfilment: 'pickup' }, after(1000)).status).toBe('ready')
    expect(advanceMockOrder({ ...order, status: 'cancelled' }, after(1000)).status).toBe('cancelled')
  })
})

describe('advanceMockReservation', () => {
  const pending = makeReservation({
    status: 'pending',
    createdAt: '2026-11-30T10:00:00Z',
    slot: { start: '2026-12-01T09:00', end: '2026-12-01T10:00' },
  })

  it('waits before the shop answers, then confirms', () => {
    expect(advanceMockReservation(pending, makeService(), [pending], after(5)).status).toBe('pending')
    expect(advanceMockReservation(pending, makeService(), [pending], after(25)).status).toBe('confirmed')
  })

  it('proposes an earlier time for late private appointments', () => {
    const service = makeService({
      capacity: 1,
      availability: [{ weekday: 2, start: '09:00', end: '18:00' }],
    })
    const late = { ...pending, slot: { start: '2026-12-01T16:00', end: '2026-12-01T17:00' } }
    const result = advanceMockReservation(late, service, [late], after(25))
    expect(result.status).toBe('proposed')
    expect(result.proposedSlot?.start).toBe('2026-12-01T15:00')
  })

  it('completes confirmed bookings once they are over', () => {
    const confirmed = { ...pending, status: 'confirmed' as const }
    const result = advanceMockReservation(confirmed, makeService(), [confirmed], new Date(2026, 11, 1, 11).getTime())
    expect(result.status).toBe('completed')
  })
})
