import { describe, expect, it } from 'vitest'
import { makeService, MONDAY_8AM } from '@/test/fixtures'
import { getNextSlot, getServiceDays } from './service-slots'

describe('getServiceDays', () => {
  it('builds slots from weekly rules, stepping by the service duration', () => {
    const [monday] = getServiceDays(makeService(), MONDAY_8AM, 1)
    expect(monday.date).toBe('2026-11-30')
    expect(monday.slots.map((slot) => slot.start)).toEqual(['2026-11-30T09:00', '2026-11-30T10:00', '2026-11-30T11:00'])
    expect(monday.slots[0].end).toBe('2026-11-30T10:00')
  })

  it('never lets a slot run past the closing time', () => {
    const service = makeService({ durationMinutes: 90 })
    const [monday] = getServiceDays(service, MONDAY_8AM, 1)
    // 09:00–10:30 and 10:30–12:00 fit; 12:00 would end at 13:30.
    expect(monday.slots.map((slot) => slot.start.slice(11))).toEqual(['09:00', '10:30'])
  })

  it('uses a 30-minute minimum step for short services', () => {
    const service = makeService({ durationMinutes: 20, availability: [{ weekday: 1, start: '09:00', end: '10:00' }] })
    const [monday] = getServiceDays(service, MONDAY_8AM, 1)
    expect(monday.slots.map((slot) => slot.start.slice(11))).toEqual(['09:00', '09:30'])
  })

  it('drops slots that already started', () => {
    const tenThirty = new Date(2026, 10, 30, 10, 30)
    const [monday] = getServiceDays(makeService(), tenThirty, 1)
    expect(monday.slots.map((slot) => slot.start.slice(11))).toEqual(['11:00'])
  })

  it('returns empty days when the shop is closed (Sunday)', () => {
    const days = getServiceDays(makeService(), MONDAY_8AM, 7)
    const sunday = days.find((day) => day.date === '2026-12-06')
    expect(sunday?.slots).toEqual([])
  })
})

describe('getNextSlot', () => {
  it('skips to the next open day', () => {
    const saturdayEvening = new Date(2026, 11, 5, 18, 0)
    expect(getNextSlot(makeService(), saturdayEvening)?.start).toBe('2026-12-07T09:00')
  })

  it('returns null when the service has no availability', () => {
    expect(getNextSlot(makeService({ availability: [] }), MONDAY_8AM)).toBeNull()
  })
})
