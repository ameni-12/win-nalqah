/** Icon keys stored by the API; mapped to icon components in the UI layer. */
export type CategoryIconKey = 'fashion' | 'food' | 'crafts' | 'home' | 'beauty' | 'services'

export interface Category {
  id: string
  slug: string
  name: string
  description: string
  icon: CategoryIconKey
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
  email?: string
  website?: string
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
}

export type ShopSummary = Pick<Shop, 'id' | 'slug' | 'name'>

export interface Product {
  id: string
  slug: string
  name: string
  description: string
  /** Price in Tunisian dinars (TND). */
  price: number
  imageUrl?: string
  availability: ProductAvailability
  category: CategorySummary
  shop: ShopSummary
}

export type ProductAvailability = 'in_stock' | 'low_stock' | 'out_of_stock' | 'made_to_order'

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

export interface ProductQuery {
  category?: string
  shopId?: string
  sort?: 'popular' | 'newest'
  limit?: number
}
