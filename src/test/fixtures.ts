// Small, explicit fixtures for unit tests (independent of the mock catalogue).
import type { CartItem, Reservation } from '@/types/account'
import type { Product, Service } from '@/types/marketplace'

const shop = { id: 'shop-test', slug: 'shop-test', name: 'Test Shop' }
const category = { id: 'cat-test', slug: 'test', name: 'Test' }

/** Mon–Sat 09:00–12:00, 60 min, 2 seats per slot. */
export function makeService(overrides: Partial<Service> = {}): Service {
  return {
    id: 'svc-test',
    slug: 'svc-test',
    name: 'Test service',
    description: '',
    images: [],
    price: 20,
    durationMinutes: 60,
    capacity: 2,
    availability: [1, 2, 3, 4, 5, 6].map((weekday) => ({ weekday, start: '09:00', end: '12:00' })),
    category,
    shop,
    createdAt: '2026-01-01T00:00:00Z',
    ...overrides,
  }
}

export function makeProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: 'prod-test',
    slug: 'prod-test',
    name: 'Test plate',
    description: '',
    images: [],
    price: 30,
    variants: [
      { id: 'prod-test-v1', sku: 'T-1', label: 'Small', attributes: { Size: 'Small' }, price: 30, stock: 5 },
      { id: 'prod-test-v2', sku: 'T-2', label: 'Large', attributes: { Size: 'Large' }, price: 50, stock: 0 },
    ],
    madeToOrder: false,
    category,
    shop,
    createdAt: '2026-01-01T00:00:00Z',
    ...overrides,
  }
}

export function makeCartItem(overrides: Partial<CartItem> = {}): CartItem {
  return {
    productId: 'prod-test',
    variantId: 'prod-test-v1',
    name: 'Test plate',
    variantLabel: 'Small',
    price: 30,
    quantity: 1,
    maxQuantity: 5,
    shop,
    ...overrides,
  }
}

export function makeReservation(overrides: Partial<Reservation> = {}): Reservation {
  return {
    id: 'resv-test',
    number: 'WR-100000',
    userId: 'user-test',
    service: { id: 'svc-test', name: 'Test service', durationMinutes: 60, price: 20 },
    shop,
    slot: { start: '2026-12-01T09:00', end: '2026-12-01T10:00' },
    partySize: 1,
    status: 'confirmed',
    history: [{ status: 'pending', at: '2026-11-30T10:00:00Z' }],
    contact: { name: 'Test User', phone: '20 123 456' },
    createdAt: '2026-11-30T10:00:00Z',
    ...overrides,
  }
}

/** Monday 30 Nov 2026, 08:00 local time. */
export const MONDAY_8AM = new Date(2026, 10, 30, 8, 0)
