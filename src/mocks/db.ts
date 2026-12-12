// TEMPORARY mock persistence — stands in for the backend database until Phase 6.
// Tables live in localStorage so accounts, favorites, orders and reservations survive reloads;
// falls back to memory when storage is unavailable.
import type { Favorite, Order, Reservation, User } from '@/types/account'
import type { ContactMessage } from '@/types/contact'
import type { SellerShop } from '@/types/seller'
import { seedDemoShopBookings } from './demo-bookings'
import { mockShops } from './shops'
import { mockImage } from './utils'

const memory = new Map<string, unknown>()

function readTable<T>(key: string, seed: () => T): T {
  try {
    const raw = localStorage.getItem(key)
    if (raw) return JSON.parse(raw) as T
  } catch {
    // Storage unavailable or corrupted: use memory.
  }
  if (memory.has(key)) return memory.get(key) as T
  const value = seed()
  writeTable(key, value)
  return value
}

function writeTable<T>(key: string, value: T): void {
  memory.set(key, value)
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore: memory copy is enough for the session.
  }
}

/**
 * Mock-only password digest (cyrb53, salted with the email) so plain passwords never sit in storage.
 * Synchronous and available without a secure context. The real API uses bcrypt server-side.
 */
export function hashPassword(email: string, password: string): string {
  const input = `win-nalqah:${email.trim().toLowerCase()}:${password}`
  let h1 = 0xdeadbeef
  let h2 = 0x41c6ce57
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i)
    h1 = Math.imul(h1 ^ ch, 2654435761)
    h2 = Math.imul(h2 ^ ch, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36)
}

export type MockUser = User & { passwordHash: string }

/** Demo accounts, documented on the login page. Never real people or addresses. */
export const DEMO_PASSWORD = 'demo1234'
export const DEMO_ACCOUNTS = { customer: 'amira@demo.example', seller: 'lella@demo.example' } as const

const seedUsers = (): MockUser[] => [
  {
    id: 'user-amira',
    name: 'Amira Ben Ali',
    email: DEMO_ACCOUNTS.customer,
    passwordHash: hashPassword(DEMO_ACCOUNTS.customer, DEMO_PASSWORD),
    role: 'customer',
    phone: '20 000 000',
    city: 'Sousse',
    createdAt: '2026-01-10T09:00:00Z',
  },
  {
    id: 'user-lella',
    name: 'Lella Couture',
    email: DEMO_ACCOUNTS.seller,
    passwordHash: hashPassword(DEMO_ACCOUNTS.seller, DEMO_PASSWORD),
    role: 'seller',
    city: 'Sousse',
    createdAt: '2026-05-27T09:00:00Z',
  },
]

const seedOrders = (): Order[] => [
  {
    id: 'order-seed-1',
    number: 'WN-104382',
    userId: 'user-amira',
    shop: { id: 'shop-dar-fakhar', slug: 'dar-fakhar-nabeul', name: 'Dar Fakhar' },
    items: [
      {
        productId: 'prod-fish-plate',
        variantId: 'prod-fish-plate-v2',
        name: 'Hand-painted fish plate',
        variantLabel: '28 cm',
        image: mockImage('product-nabeul-plate'),
        price: 48,
        quantity: 2,
      },
    ],
    subtotal: 96,
    deliveryFee: 7,
    total: 103,
    fulfilment: 'delivery',
    payment: 'cash_on_delivery',
    status: 'delivered',
    history: [
      { status: 'pending', at: '2026-10-02T10:12:00Z' },
      { status: 'confirmed', at: '2026-10-02T11:40:00Z' },
      { status: 'preparing', at: '2026-10-03T08:05:00Z' },
      { status: 'shipped', at: '2026-10-04T09:30:00Z' },
      { status: 'delivered', at: '2026-10-05T15:20:00Z' },
    ],
    contact: { name: 'Amira Ben Ali', phone: '20 000 000' },
    address: { street: '12 Rue de l’Exemple', city: 'Sousse', governorate: 'Sousse' },
    createdAt: '2026-10-02T10:12:00Z',
  },
]

const seedReservations = (): Reservation[] => [
  {
    id: 'resv-seed-1',
    number: 'WR-310477',
    userId: 'user-amira',
    service: {
      id: 'svc-pottery-class',
      name: 'Pottery painting class',
      image: '/images/hero/nabeul-ceramist.webp',
      durationMinutes: 90,
      price: 45,
    },
    shop: { id: 'shop-dar-fakhar', slug: 'dar-fakhar-nabeul', name: 'Dar Fakhar' },
    slot: { start: '2026-10-18T10:00', end: '2026-10-18T11:30' },
    partySize: 2,
    status: 'completed',
    history: [
      { status: 'pending', at: '2026-10-12T18:20:00Z' },
      { status: 'confirmed', at: '2026-10-12T19:05:00Z' },
      { status: 'completed', at: '2026-10-18T10:30:00Z' },
    ],
    contact: { name: 'Amira Ben Ali', phone: '20 000 000' },
    createdAt: '2026-10-12T18:20:00Z',
  },
  ...seedDemoShopBookings(),
]

/** The demo seller owns Couture Lella (verified); new shops are added by the onboarding wizard. */
const seedSellerShops = (): SellerShop[] => {
  const shop = mockShops.find((item) => item.id === 'shop-couture-lella')
  if (!shop) return []
  const weeklyHours = [1, 2, 3, 4, 5, 6, 0].map((weekday) => ({ weekday, open: weekday !== 0, from: '09:00', to: '18:00' }))
  return [
    {
      ...shop,
      ownerId: 'user-lella',
      openingHours: [
        { days: 'Mon – Sat', hours: '09:00 – 18:00' },
        { days: 'Sunday', hours: null },
      ],
      weeklyHours,
      verification: {
        status: 'verified',
        request: { document: 'rne_extract', registrationNumber: 'B0123456789', submittedAt: '2026-05-27T10:00:00Z' },
        reviewedAt: '2026-05-29T09:00:00Z',
      },
    },
  ]
}

/** Bump a version to reset a table when its shape changes. */
const TABLES = {
  users: 'wn:mock:users:v2',
  session: 'wn:mock:session',
  favorites: 'wn:mock:favorites',
  orders: 'wn:mock:orders',
  reservations: 'wn:mock:reservations:v2',
  sellerShops: 'wn:mock:seller-shops',
  contactMessages: 'wn:mock:contact-messages',
}

export const db = {
  users: {
    all: () => readTable(TABLES.users, seedUsers),
    save: (users: MockUser[]) => writeTable(TABLES.users, users),
  },
  /** Id of the signed-in user, standing in for the auth cookie. */
  session: {
    get: () => readTable<string | null>(TABLES.session, () => null),
    set: (userId: string | null) => writeTable(TABLES.session, userId),
  },
  favorites: {
    all: () => readTable<Record<string, Favorite[]>>(TABLES.favorites, () => ({})),
    save: (value: Record<string, Favorite[]>) => writeTable(TABLES.favorites, value),
  },
  orders: {
    all: () => readTable(TABLES.orders, seedOrders),
    save: (orders: Order[]) => writeTable(TABLES.orders, orders),
  },
  reservations: {
    all: () => readTable(TABLES.reservations, seedReservations),
    save: (reservations: Reservation[]) => writeTable(TABLES.reservations, reservations),
  },
  /** Shops with an owner account (seller workspace); merged into the public catalogue. */
  sellerShops: {
    all: () => readTable(TABLES.sellerShops, seedSellerShops),
    save: (shops: SellerShop[]) => writeTable(TABLES.sellerShops, shops),
  },
  /** Messages sent through the contact form; starts empty (no fake visitors). */
  contactMessages: {
    all: () => readTable<ContactMessage[]>(TABLES.contactMessages, () => []),
    save: (messages: ContactMessage[]) => writeTable(TABLES.contactMessages, messages),
  },
}

/** Mock equivalent of the server reading the session cookie. */
export const currentUserId = () => db.session.get()

export const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`

/** Six-digit public reference, e.g. "WN-482913". */
export const newReference = (prefix: string) => `${prefix}-${String(Math.floor(100000 + Math.random() * 900000))}`
