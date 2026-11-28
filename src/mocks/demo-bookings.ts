// TEMPORARY: bookings at Couture Lella (the demo seller's shop) dated around the moment the table is
// seeded, so the seller dashboard has a week of activity to show.
import type { Reservation, ReservationStatus } from '@/types/account'
import { mockImage } from './utils'

const SHOP = { id: 'shop-couture-lella', slug: 'couture-lella-sousse', name: 'Couture Lella' }

const SERVICES = {
  alterations: { id: 'svc-alterations', name: 'Express alterations', image: mockImage('shop-sousse-dressmaker'), durationMinutes: 30, price: 15 },
  wedding: { id: 'svc-wedding-outfit', name: 'Wedding outfit consultation', image: mockImage('shop-sousse-dressmaker'), durationMinutes: 60, price: 30 },
}

/** Fictional customers; no real people. */
const CUSTOMERS = ['Sami T.', 'Nour H.', 'Ines K.', 'Yassine B.', 'Rim M.', 'Hela S.']

const pad = (value: number) => String(value).padStart(2, '0')
const localIso = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`

/** Nearest day at `offset` days from `now` that isn't a Sunday (the shop is closed). */
function workingDay(now: Date, offset: number, hour: number, minute = 0) {
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset, hour, minute)
  if (date.getDay() === 0) date.setDate(date.getDate() + (offset < 0 ? -1 : 1))
  return date
}

export function seedDemoShopBookings(now = new Date()): Reservation[] {
  const plan: { offset: number; hour: number; minute?: number; service: keyof typeof SERVICES; party?: number; status: ReservationStatus }[] = [
    { offset: -6, hour: 10, service: 'alterations', status: 'completed' },
    { offset: -5, hour: 11, service: 'wedding', status: 'completed' },
    { offset: -4, hour: 9, minute: 30, service: 'alterations', party: 2, status: 'completed' },
    { offset: -3, hour: 15, service: 'alterations', status: 'cancelled' },
    { offset: -2, hour: 10, service: 'wedding', status: 'completed' },
    { offset: -1, hour: 11, service: 'alterations', status: 'completed' },
    { offset: 1, hour: 10, service: 'alterations', status: 'confirmed' },
    { offset: 2, hour: 14, service: 'wedding', status: 'confirmed' },
    { offset: 3, hour: 9, service: 'alterations', party: 2, status: 'confirmed' },
  ]

  return plan.map((entry, index) => {
    const service = SERVICES[entry.service]
    const start = workingDay(now, entry.offset, entry.hour, entry.minute)
    const end = new Date(start.getTime() + service.durationMinutes * 60_000)
    const createdAt = new Date(start.getTime() - 2 * 86_400_000).toISOString()
    const history: Reservation['history'] = [{ status: 'pending', at: createdAt }]
    if (entry.status !== 'cancelled') history.push({ status: 'confirmed', at: createdAt })
    if (entry.status !== 'confirmed') history.push({ status: entry.status, at: end.toISOString() })
    const name = CUSTOMERS[index % CUSTOMERS.length]

    return {
      id: `resv-demo-${index + 1}`,
      number: `WR-${String(520100 + index * 37)}`,
      userId: 'user-demo-guest',
      service,
      shop: SHOP,
      slot: { start: localIso(start), end: localIso(end) },
      partySize: entry.party ?? 1,
      status: entry.status,
      history,
      contact: { name, phone: '20 000 000' },
      createdAt,
    }
  })
}
