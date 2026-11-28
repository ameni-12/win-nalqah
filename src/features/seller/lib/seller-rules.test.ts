import { describe, expect, it } from 'vitest'
import { slugify } from '@/lib/text'
import { makeReservation, MONDAY_8AM } from '@/test/fixtures'
import type { Order } from '@/types/account'
import { computeDashboard, localDateKey, niceMax } from './dashboard'
import { onboardingSchema, toShopInput, toWhatsAppNumber, type OnboardingValues } from './onboarding-schema'
import { defaultWeeklyHours, groupOpeningHours } from './opening-hours'
import { canRequestVerification, verificationSchema } from './verification'

const shop = { id: 'shop-test', slug: 'shop-test', name: 'Test Shop' }

describe('groupOpeningHours', () => {
  it('groups consecutive days with identical hours, Monday first', () => {
    expect(groupOpeningHours(defaultWeeklyHours())).toEqual([
      { days: 'Mon – Sat', hours: '09:00 – 18:00' },
      { days: 'Sunday', hours: null },
    ])
  })

  it('keeps single days as full names and splits on any change', () => {
    const week = defaultWeeklyHours().map((day) =>
      day.weekday === 6 ? { ...day, to: '14:00' } : day.weekday === 0 ? { ...day, open: true, from: '10:00', to: '13:00' } : day,
    )
    expect(groupOpeningHours(week)).toEqual([
      { days: 'Mon – Fri', hours: '09:00 – 18:00' },
      { days: 'Saturday', hours: '09:00 – 14:00' },
      { days: 'Sunday', hours: '10:00 – 13:00' },
    ])
  })

  it('treats closed days as one group even if their stored times differ', () => {
    const week = defaultWeeklyHours().map((day) => (day.weekday >= 5 || day.weekday === 0 ? { ...day, open: false, from: '00:00' } : day))
    expect(groupOpeningHours(week).at(-1)).toEqual({ days: 'Fri – Sun', hours: null })
  })
})

describe('onboardingSchema', () => {
  const valid: OnboardingValues = {
    name: 'Dar Yasmine',
    categorySlug: 'handmade-crafts',
    description: 'Hand-painted ceramics from a small family workshop.',
    city: 'Nabeul',
    governorate: 'Nabeul',
    phone: '20 123 456',
    whatsapp: '',
    email: '',
    hours: defaultWeeklyHours(),
  }

  it('accepts a complete shop', () => {
    expect(onboardingSchema.safeParse(valid).success).toBe(true)
  })

  it('rejects a week with no open day', () => {
    const result = onboardingSchema.safeParse({ ...valid, hours: valid.hours.map((day) => ({ ...day, open: false })) })
    expect(result.success).toBe(false)
    expect(result.error?.issues[0].message).toBe('Open at least one day a week.')
  })

  it('rejects closing before opening on an open day, and ignores it on closed days', () => {
    const late = valid.hours.map((day, index) => (index === 0 ? { ...day, from: '18:00', to: '09:00' } : day))
    expect(onboardingSchema.safeParse({ ...valid, hours: late }).error?.issues[0].path).toEqual(['hours', 0, 'to'])
    const closed = late.map((day, index) => (index === 0 ? { ...day, open: false } : day))
    expect(onboardingSchema.safeParse({ ...valid, hours: closed }).success).toBe(true)
  })

  it('rejects unknown governorates and invalid optional contacts', () => {
    expect(onboardingSchema.safeParse({ ...valid, governorate: 'Paris' }).success).toBe(false)
    expect(onboardingSchema.safeParse({ ...valid, whatsapp: '123' }).success).toBe(false)
    expect(onboardingSchema.safeParse({ ...valid, email: 'not-an-email' }).success).toBe(false)
  })

  it('maps to the API input, defaulting WhatsApp to the phone number', () => {
    const input = toShopInput({ ...valid, name: '  Dar Yasmine ' })
    expect(input.name).toBe('Dar Yasmine')
    expect(input.contact).toEqual({ phone: '20 123 456', whatsapp: '21620123456', email: undefined })
    expect(toShopInput({ ...valid, whatsapp: '+216 55 000 111' }).contact.whatsapp).toBe('21655000111')
  })

  it('normalises WhatsApp numbers to international format', () => {
    expect(toWhatsAppNumber('20 123 456')).toBe('21620123456')
    expect(toWhatsAppNumber('+216 20123456')).toBe('21620123456')
  })
})

describe('verification', () => {
  it('allows a request only before review or after a rejection', () => {
    expect(canRequestVerification('unverified')).toBe(true)
    expect(canRequestVerification('rejected')).toBe(true)
    expect(canRequestVerification('pending')).toBe(false)
    expect(canRequestVerification('verified')).toBe(false)
  })

  it('requires a plausible number and the confirmation', () => {
    const base = { document: 'tax_card', registrationNumber: '1234567A', note: '', confirm: true }
    expect(verificationSchema.safeParse(base).success).toBe(true)
    expect(verificationSchema.safeParse({ ...base, registrationNumber: '12' }).success).toBe(false)
    expect(verificationSchema.safeParse({ ...base, registrationNumber: '<script>' }).success).toBe(false)
    expect(verificationSchema.safeParse({ ...base, confirm: false }).success).toBe(false)
  })
})

describe('slugify', () => {
  it('strips accents and punctuation', () => {
    expect(slugify('Épices du Sahara — Douz!')).toBe('epices-du-sahara-douz')
    expect(slugify('  ---  ')).toBe('')
  })
})

describe('niceMax', () => {
  it('rounds the axis up to 1/2/5 × 10ⁿ', () => {
    expect(niceMax(0)).toBe(10)
    expect(niceMax(7)).toBe(10)
    expect(niceMax(45)).toBe(50)
    expect(niceMax(120)).toBe(200)
    expect(niceMax(500)).toBe(500)
  })
})

describe('computeDashboard', () => {
  const now = MONDAY_8AM // Mon 30 Nov 2026, 08:00
  const order = (overrides: Partial<Order>): Order => ({
    id: 'order-1',
    number: 'WN-100001',
    userId: 'user-test',
    shop,
    items: [{ productId: 'p', variantId: 'v', name: 'Plate', variantLabel: 'S', price: 40, quantity: 2 }],
    subtotal: 80,
    deliveryFee: 0,
    total: 80,
    fulfilment: 'pickup',
    payment: 'pay_on_pickup',
    status: 'pending',
    history: [],
    contact: { name: 'A', phone: '20 000 000' },
    createdAt: new Date(2026, 10, 30, 7, 30).toISOString(),
    ...overrides,
  })

  it('counts today’s orders, bookings on today’s agenda and what awaits a reply', () => {
    const result = computeDashboard({
      shop,
      now,
      orders: [
        order({ id: 'o1' }),
        order({ id: 'o2', status: 'confirmed', createdAt: new Date(2026, 10, 29, 12).toISOString() }),
        order({ id: 'o3', shop: { ...shop, id: 'other' } }),
      ],
      reservations: [
        makeReservation({ id: 'r1', slot: { start: '2026-11-30T10:00', end: '2026-11-30T11:00' }, status: 'pending' }),
        makeReservation({ id: 'r2', slot: { start: '2026-11-30T15:00', end: '2026-11-30T16:00' }, status: 'cancelled' }),
        makeReservation({ id: 'r3', slot: { start: '2026-12-01T09:00', end: '2026-12-01T10:00' } }),
      ],
    })
    expect(result.today).toEqual({ orders: 1, bookings: 1, revenue: 80 })
    expect(result.awaiting).toEqual({ orders: 1, bookings: 1 })
    expect(result.upcomingBookings.map((item) => item.id)).toEqual(['r1', 'r3'])
    expect(result.recentOrders.map((item) => item.id)).toEqual(['o1', 'o2'])
  })

  it('builds a 7-day revenue series ending today, excluding cancelled orders and unconfirmed bookings', () => {
    const result = computeDashboard({
      shop,
      now,
      orders: [
        order({ id: 'o1', total: 50, createdAt: new Date(2026, 10, 28, 10).toISOString() }),
        order({ id: 'o2', total: 99, status: 'cancelled', createdAt: new Date(2026, 10, 28, 11).toISOString() }),
        order({ id: 'o3', total: 70, createdAt: new Date(2026, 10, 20).toISOString() }),
      ],
      reservations: [
        makeReservation({ id: 'r1', partySize: 2, status: 'completed', slot: { start: '2026-11-28T09:00', end: '2026-11-28T10:00' } }),
        makeReservation({ id: 'r2', status: 'pending', slot: { start: '2026-11-28T11:00', end: '2026-11-28T12:00' } }),
        makeReservation({
          id: 'r3',
          status: 'confirmed',
          service: { id: 's', name: 'Quote', durationMinutes: 60, price: null },
          slot: { start: '2026-11-28T14:00', end: '2026-11-28T15:00' },
        }),
      ],
    })
    expect(result.revenueByDay).toHaveLength(7)
    expect(result.revenueByDay[0].date).toBe('2026-11-24')
    expect(result.revenueByDay.at(-1)?.date).toBe(localDateKey(now))
    expect(result.revenueByDay.find((day) => day.date === '2026-11-28')).toEqual({
      date: '2026-11-28',
      orders: 50,
      bookings: 40,
      total: 90,
    })
    expect(result.revenueByDay.reduce((sum, day) => sum + day.total, 0)).toBe(90)
  })

  it('drops bookings that already ended from the upcoming list', () => {
    const result = computeDashboard({
      shop,
      now: new Date(2026, 10, 30, 12, 0),
      orders: [],
      reservations: [makeReservation({ id: 'past', slot: { start: '2026-11-30T09:00', end: '2026-11-30T10:00' } })],
    })
    expect(result.upcomingBookings).toEqual([])
    expect(result.today.bookings).toBe(1)
  })
})
