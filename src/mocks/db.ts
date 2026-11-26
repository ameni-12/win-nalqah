// TEMPORARY mock persistence — stands in for the backend database until Phase 6.
// Tables live in localStorage so accounts, favorites and orders survive reloads; falls back to memory.
import type { Favorite, Order, User } from '@/types/account'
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

export type MockUser = User & { password: string }

/** Demo accounts, documented on the login page. Never real people or addresses. */
export const DEMO_PASSWORD = 'demo1234'
export const DEMO_ACCOUNTS = { customer: 'amira@demo.example', seller: 'lella@demo.example' } as const

const seedUsers = (): MockUser[] => [
  {
    id: 'user-amira',
    name: 'Amira Ben Ali',
    email: DEMO_ACCOUNTS.customer,
    password: DEMO_PASSWORD,
    role: 'customer',
    phone: '20 000 000',
    city: 'Sousse',
    createdAt: '2026-01-10T09:00:00Z',
  },
  {
    id: 'user-lella',
    name: 'Lella Couture',
    email: DEMO_ACCOUNTS.seller,
    password: DEMO_PASSWORD,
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

const TABLES = { users: 'wn:mock:users', session: 'wn:mock:session', favorites: 'wn:mock:favorites', orders: 'wn:mock:orders' }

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
}

/** Mock equivalent of the server reading the session cookie. */
export const currentUserId = () => db.session.get()

export const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`
