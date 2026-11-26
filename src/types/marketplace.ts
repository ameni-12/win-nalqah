/** Icon keys stored by the API; mapped to icon components in the UI layer. */
export type CategoryIconKey = 'fashion' | 'food' | 'crafts' | 'home' | 'beauty' | 'services'

export interface Category {
  id: string
  slug: string
  name: string
  description: string
  icon: CategoryIconKey
  /** Cover image for category landing tiles. */
  imageUrl?: string
}

/** Category with marketplace counts, for the categories overview. */
export interface CategoryOverview extends Category {
  counts: { shops: number; products: number; services: number }
}

export type CategorySummary = Pick<Category, 'id' | 'slug' | 'name'>

export interface ShopLocation {
  city: string
  governorate: string
}

export interface OpeningHoursEntry {
  /** Day or day range, e.g. "Mon – Fri". */
  days: string
  /** e.g. "09:00 – 18:00"; null when closed. */
  hours: string | null
}

export interface ShopContact {
  phone?: string
  /** International format without "+", e.g. "216XXXXXXXX"; used for wa.me links. */
  whatsapp?: string
  email?: string
  website?: string
}

export interface RatingSummary {
  average: number
  count: number
}

export interface SocialLink {
  label: string
  url: string
}

export interface Shop {
  id: string
  slug: string
  name: string
  /** Short summary shown on cards and in the profile header. */
  description: string
  /** Full story shown on the profile page; paragraphs separated by blank lines. */
  about?: string
  /** Cover image. */
  imageUrl?: string
  logoUrl?: string
  category: CategorySummary
  location: ShopLocation
  isFeatured: boolean
  isVerified: boolean
  /** ISO 8601 date the shop joined the platform. */
  createdAt: string
  openingHours?: OpeningHoursEntry[]
  contact?: ShopContact
  socialLinks?: SocialLink[]
  /** Populated once reviews exist (phase 3). */
  rating?: RatingSummary
}

export type ShopSummary = Pick<Shop, 'id' | 'slug' | 'name'>

export interface ProductVariant {
  id: string
  sku: string
  /** Display label, e.g. "28 cm" or "Large · Blue". */
  label: string
  /** Structured options, e.g. { Size: "28 cm" }. */
  attributes: Record<string, string>
  /** Price in Tunisian dinars (TND). */
  price: number
  stock: number
}

export interface Product {
  id: string
  slug: string
  name: string
  description: string
  /** First image is the cover. */
  images: string[]
  /** Lowest variant price, in TND (denormalised for listing and sorting). */
  price: number
  /** Always at least one variant; single-option products use one "Standard" variant. */
  variants: ProductVariant[]
  /** Produced after ordering; stock does not limit availability. */
  madeToOrder: boolean
  category: CategorySummary
  shop: ShopSummary
  /** ISO 8601 creation date. */
  createdAt: string
  rating?: RatingSummary
}

/** Derived from variant stock and `madeToOrder`; never stored. */
export type ProductAvailability = 'in_stock' | 'low_stock' | 'out_of_stock' | 'made_to_order'

export interface ServiceAvailabilityRule {
  /** 0 = Sunday … 6 = Saturday. */
  weekday: number
  /** "HH:mm", local time. */
  start: string
  end: string
}

/** Bookable service (catalogue in phase 1.4, booking in phase 3). */
export interface Service {
  id: string
  slug: string
  name: string
  description: string
  images: string[]
  /** Price in TND; null when quoted on request. */
  price: number | null
  durationMinutes: number
  /** Parallel bookings allowed per slot. */
  capacity: number
  availability: ServiceAvailabilityRule[]
  category: CategorySummary
  shop: ShopSummary
  createdAt: string
  /** What is included, shown as a checklist on the details page. */
  highlights?: string[]
  rating?: RatingSummary
}

/** A bookable time window computed from availability rules (read-only preview until phase 3). */
export interface ServiceSlot {
  /** ISO 8601 start, local time. */
  start: string
  end: string
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}

export type ShopSort = 'featured' | 'newest' | 'name'

export interface ShopQuery {
  search?: string
  category?: string
  city?: string
  featured?: boolean
  sort?: ShopSort
  page?: number
  pageSize?: number
}

export type ProductSort = 'popular' | 'newest' | 'price_asc' | 'price_desc'

export interface ProductQuery {
  search?: string
  category?: string
  shopId?: string
  minPrice?: number
  maxPrice?: number
  /** Exclude out-of-stock products (made-to-order products are kept). */
  inStock?: boolean
  sort?: ProductSort
  page?: number
  pageSize?: number
}

export type ServiceSort = 'popular' | 'newest' | 'price_asc' | 'price_desc' | 'duration'

export interface ServiceQuery {
  search?: string
  category?: string
  shopId?: string
  sort?: ServiceSort
  page?: number
  pageSize?: number
}

/** Global search across the marketplace; each group is capped at `limit` items. */
export interface SearchResults {
  query: string
  shops: { items: Shop[]; total: number }
  products: { items: Product[]; total: number }
  services: { items: Service[]; total: number }
}
