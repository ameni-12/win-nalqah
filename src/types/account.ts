import type { ServiceSlot, ShopSummary } from './marketplace'

export type UserRole = 'customer' | 'seller'

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  phone?: string
  city?: string
  /** ISO 8601. */
  createdAt: string
}

export interface LoginInput {
  email: string
  password: string
}

export interface RegisterInput {
  name: string
  email: string
  password: string
  role: UserRole
}

export type ProfileInput = Pick<User, 'name' | 'phone' | 'city'>

export type FavoriteKind = 'product' | 'shop' | 'service'

export interface Favorite {
  kind: FavoriteKind
  id: string
  /** ISO 8601. */
  addedAt: string
}

/** Cart line; product details are snapshotted when added and re-checked at checkout. */
export interface CartItem {
  productId: string
  variantId: string
  name: string
  variantLabel: string
  image?: string
  /** Unit price in TND. */
  price: number
  quantity: number
  /** Upper bound for the quantity stepper; null for made-to-order items. */
  maxQuantity: number | null
  shop: ShopSummary
}

export type FulfilmentMethod = 'delivery' | 'pickup'
export type PaymentMethod = 'cash_on_delivery' | 'pay_on_pickup'

export type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'ready' | 'shipped' | 'delivered' | 'cancelled'

export interface OrderItem {
  productId: string
  variantId: string
  name: string
  variantLabel: string
  image?: string
  price: number
  quantity: number
}

export interface DeliveryAddress {
  street: string
  city: string
  governorate: string
}

export interface OrderInput {
  shopId: string
  /** Lines with the unit price the customer saw; the server rejects the order if prices changed. */
  items: Pick<OrderItem, 'productId' | 'variantId' | 'quantity' | 'price'>[]
  fulfilment: FulfilmentMethod
  contact: { name: string; phone: string }
  address?: DeliveryAddress
  note?: string
}

export interface Order {
  id: string
  /** Human-friendly reference, e.g. "WN-482913". */
  number: string
  userId: string
  shop: ShopSummary
  items: OrderItem[]
  subtotal: number
  deliveryFee: number
  total: number
  fulfilment: FulfilmentMethod
  payment: PaymentMethod
  status: OrderStatus
  history: { status: OrderStatus; at: string }[]
  contact: { name: string; phone: string }
  address?: DeliveryAddress
  note?: string
  createdAt: string
}

export type ReservationStatus = 'pending' | 'confirmed' | 'proposed' | 'declined' | 'cancelled' | 'completed'

export interface ReservationInput {
  serviceId: string
  /** Local start time of the chosen slot, "YYYY-MM-DDTHH:mm". */
  slotStart: string
  /** Seats taken in the slot (group workshops); 1 for private services. */
  partySize: number
  contact: { name: string; phone: string }
  note?: string
}

export interface Reservation {
  id: string
  /** Human-friendly reference, e.g. "WR-204913". */
  number: string
  userId: string
  /** Snapshot at booking time. */
  service: { id: string; name: string; image?: string; durationMinutes: number; price: number | null }
  shop: ShopSummary
  slot: ServiceSlot
  /** Set when the shop suggests another time (status "proposed"). */
  proposedSlot?: ServiceSlot
  partySize: number
  status: ReservationStatus
  history: { status: ReservationStatus; at: string; note?: string }[]
  contact: { name: string; phone: string }
  note?: string
  createdAt: string
}

/** Seats already taken per slot start, for the availability picker. */
export type SlotOccupancy = Record<string, number>
