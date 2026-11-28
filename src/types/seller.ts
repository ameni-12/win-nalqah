import type { Order, Reservation } from './account'
import type { Shop, ShopSummary } from './marketplace'

/** One row of a shop's weekly schedule. `from`/`to` are "HH:mm", local time. */
export interface WeeklyHoursDay {
  /** 0 = Sunday … 6 = Saturday. */
  weekday: number
  open: boolean
  from: string
  to: string
}

/** Seller verification lifecycle: unverified → pending → verified | rejected (admin review). */
export type VerificationStatus = 'unverified' | 'pending' | 'verified' | 'rejected'

export type VerificationDocument = 'rne_extract' | 'tax_card' | 'artisan_card'

export interface VerificationInput {
  document: VerificationDocument
  /** Number printed on the document (RNE identifier, tax ID or artisan card number). */
  registrationNumber: string
  note?: string
}

export interface VerificationRequest extends VerificationInput {
  /** ISO 8601. */
  submittedAt: string
}

export interface ShopVerification {
  status: VerificationStatus
  request?: VerificationRequest
  /** ISO 8601, set when an admin reviews the request. */
  reviewedAt?: string
  rejectionReason?: string
}

/** The signed-in seller's own shop: the public profile plus owner-only fields. */
export interface SellerShop extends Shop {
  ownerId: string
  weeklyHours: WeeklyHoursDay[]
  verification: ShopVerification
}

/** POST /seller/shop — created by the onboarding wizard. */
export interface ShopInput {
  name: string
  categorySlug: string
  description: string
  location: { city: string; governorate: string }
  contact: { phone: string; whatsapp?: string; email?: string }
  weeklyHours: WeeklyHoursDay[]
}

export interface RevenueDay {
  /** Local date, "YYYY-MM-DD". */
  date: string
  orders: number
  bookings: number
  total: number
}

/** GET /seller/dashboard. Amounts in TND. */
export interface SellerDashboard {
  shop: ShopSummary
  today: { orders: number; bookings: number; revenue: number }
  awaiting: { orders: number; bookings: number }
  /** Oldest first, ending today. */
  revenueByDay: RevenueDay[]
  upcomingBookings: Reservation[]
  recentOrders: Order[]
}
