import type { ShopSummary } from './marketplace'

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
  items: Pick<OrderItem, 'productId' | 'variantId' | 'quantity'>[]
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
