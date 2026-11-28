// Public API shapes for the catalogue. They match the frontend types in src/types/marketplace.ts,
// so switching VITE_USE_MOCKS off needs no frontend changes.
import type { Types } from 'mongoose'
import { groupOpeningHours, type WeeklyHoursDay } from '../../lib/time.ts'
import type { CategoryDoc } from '../categories/category.model.ts'
import type { ProductDoc } from './product.model.ts'
import type { ServiceDoc } from '../services/service.model.ts'
import type { ShopDoc } from '../shops/shop.model.ts'

type Lean<T> = T & { _id: Types.ObjectId }
export type LeanCategory = Lean<CategoryDoc>
export type LeanShop = Lean<ShopDoc>
export type LeanProduct = Lean<ProductDoc>
export type LeanService = Lean<ServiceDoc>

export interface CatalogLookups {
  categories: Map<string, LeanCategory>
  shops: Map<string, Pick<LeanShop, '_id' | 'slug' | 'name'>>
}

const iso = (date: Date | string | null | undefined) => (date ? new Date(date).toISOString() : undefined)

/** Ratings are only exposed once a target has reviews (the frontend treats `rating` as optional). */
const ratingOf = (rating: { average?: number | null; count?: number | null } | null | undefined) =>
  rating?.count ? { average: rating.average ?? 0, count: rating.count } : undefined

function categorySummary(lookups: CatalogLookups, categoryId: Types.ObjectId) {
  const category = lookups.categories.get(String(categoryId))
  return category ? { id: String(category._id), slug: category.slug, name: category.name } : { id: String(categoryId), slug: '', name: '' }
}

function shopSummary(lookups: CatalogLookups, shopId: Types.ObjectId) {
  const shop = lookups.shops.get(String(shopId))
  return { id: String(shopId), slug: shop?.slug ?? '', name: shop?.name ?? '' }
}

export const toCategoryDto = (category: LeanCategory) => ({
  id: String(category._id),
  slug: category.slug,
  name: category.name,
  description: category.description,
  icon: category.icon,
  imageUrl: category.imageUrl ?? undefined,
})

export function toShopDto(shop: LeanShop, lookups: CatalogLookups) {
  const contact = shop.contact ?? {}
  return {
    id: String(shop._id),
    slug: shop.slug,
    name: shop.name,
    description: shop.description,
    about: shop.about ?? undefined,
    imageUrl: shop.imageUrl ?? undefined,
    logoUrl: shop.logoUrl ?? undefined,
    category: categorySummary(lookups, shop.categoryId),
    location: { city: shop.location?.city ?? '', governorate: shop.location?.governorate ?? '' },
    isFeatured: shop.isFeatured,
    isVerified: shop.verification?.status === 'verified',
    createdAt: iso(shop.createdAt),
    openingHours: groupOpeningHours(shop.openingHours as WeeklyHoursDay[]),
    contact: {
      phone: contact.phone ?? undefined,
      whatsapp: contact.whatsapp ?? undefined,
      email: contact.email ?? undefined,
      website: contact.website ?? undefined,
    },
    socialLinks: shop.socialLinks?.map(({ label, url }) => ({ label, url })) ?? [],
    rating: ratingOf(shop.rating),
  }
}

export function toProductDto(product: LeanProduct, lookups: CatalogLookups) {
  return {
    id: String(product._id),
    slug: product.slug,
    name: product.name,
    description: product.description,
    images: product.images,
    price: product.price,
    variants: product.variants.map((variant) => ({
      id: String(variant._id),
      sku: variant.sku,
      label: variant.label,
      attributes: (variant.attributes ?? {}) as Record<string, string>,
      price: variant.price,
      stock: variant.stock,
    })),
    madeToOrder: product.madeToOrder,
    category: categorySummary(lookups, product.categoryId),
    shop: shopSummary(lookups, product.shopId),
    createdAt: iso(product.createdAt),
    rating: ratingOf(product.rating),
  }
}

export function toServiceDto(service: LeanService, lookups: CatalogLookups) {
  return {
    id: String(service._id),
    slug: service.slug,
    name: service.name,
    description: service.description,
    images: service.images,
    price: service.price ?? null,
    durationMinutes: service.durationMinutes,
    capacity: service.capacity,
    availability: service.availability.map(({ weekday, start, end }) => ({ weekday, start, end })),
    category: categorySummary(lookups, service.categoryId),
    shop: shopSummary(lookups, service.shopId),
    createdAt: iso(service.createdAt),
    highlights: service.highlights,
    rating: ratingOf(service.rating),
  }
}

export type ShopDto = ReturnType<typeof toShopDto>
export type ProductDto = ReturnType<typeof toProductDto>
export type ServiceDto = ReturnType<typeof toServiceDto>
