import { describe, expect, it } from 'vitest'
import { safeRedirect } from '@/config/routes'
import { makeReservation } from '@/test/fixtures'
import { buildReservationIcs } from './calendar'

describe('buildReservationIcs', () => {
  const ics = buildReservationIcs(
    makeReservation({ service: { id: 's', name: 'Henna; bridal, session', durationMinutes: 60, price: 10 }, partySize: 2 }),
    new Date('2026-11-30T10:00:00.000Z'),
  )

  it('produces a valid VEVENT with local start and end times', () => {
    expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true)
    expect(ics).toContain('DTSTART:20261201T090000\r\n')
    expect(ics).toContain('DTEND:20261201T100000\r\n')
    expect(ics).toContain('DTSTAMP:20261130T100000Z\r\n')
    expect(ics.trimEnd().endsWith('END:VCALENDAR')).toBe(true)
  })

  it('escapes special characters', () => {
    expect(ics).toContain('SUMMARY:Henna\\; bridal\\, session — Test Shop')
    expect(ics).toContain('for 2 people.')
  })
})

describe('safeRedirect', () => {
  it('only allows same-origin app paths', () => {
    expect(safeRedirect('/account/orders')).toBe('/account/orders')
    expect(safeRedirect('//evil.example')).toBe('/')
    expect(safeRedirect('https://evil.example')).toBe('/')
    expect(safeRedirect(null, '/home')).toBe('/home')
  })
})
