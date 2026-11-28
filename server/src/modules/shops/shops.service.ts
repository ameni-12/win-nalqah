import { z } from 'zod'
import { notFound } from '../../lib/errors.ts'
import { pagination, type Paginated } from '../../lib/http.ts'
import { searchPattern } from '../../lib/text.ts'
import { queryBoolean } from '../../lib/http.ts'
import type { Types } from 'mongoose'
import { toShopDto, type ShopDto } from '../catalog/catalog.dto.ts'
import { buildLookups, categoryIdForSlug, emptyPage } from '../catalog/catalog.lookups.ts'
import { PUBLIC_SHOP_FILTER, Shop } from './shop.model.ts'

export const shopQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  category: z.string().trim().max(60).optional(),
  city: z.string().trim().max(60).optional(),
  featured: queryBoolean.optional(),
  sort: z.enum(['featured', 'newest', 'name']).default('featured'),
  ...pagination,
})
export type ShopQuery = z.infer<typeof shopQuerySchema>

const SORTS = {
  featured: { isFeatured: -1, createdAt: -1, _id: 1 },
  newest: { createdAt: -1, _id: 1 },
  name: { name: 1, _id: 1 },
} as const

export async function listShops(query: ShopQuery): Promise<Paginated<ShopDto>> {
  const filter: Record<string, unknown> = { ...PUBLIC_SHOP_FILTER }
  if (query.search) filter.searchText = searchPattern(query.search)
  if (query.city) filter['location.city'] = query.city
  if (query.featured !== undefined) filter.isFeatured = query.featured
  if (query.category) {
    const categoryId = await categoryIdForSlug(query.category)
    if (!categoryId) return emptyPage(query.page, query.pageSize)
    filter.categoryId = categoryId
  }

  const [shops, total, lookups] = await Promise.all([
    Shop.find(filter)
      .collation({ locale: 'fr' })
      .sort(SORTS[query.sort])
      .skip((query.page - 1) * query.pageSize)
      .limit(query.pageSize)
      .lean(),
    Shop.countDocuments(filter),
    buildLookups(),
  ])
  return { items: shops.map((shop) => toShopDto(shop, lookups)), total, page: query.page, pageSize: query.pageSize }
}

export async function getShop(shopId: Types.ObjectId): Promise<ShopDto> {
  const shop = await Shop.findOne({ _id: shopId, ...PUBLIC_SHOP_FILTER }).lean()
  if (!shop) throw notFound('Shop not found.')
  return toShopDto(shop, await buildLookups())
}

/** Cities with at least one public shop, sorted with French collation. */
export async function listShopCities(): Promise<string[]> {
  const cities: string[] = await Shop.distinct('location.city', PUBLIC_SHOP_FILTER)
  return cities.sort((a, b) => a.localeCompare(b, 'fr'))
}
