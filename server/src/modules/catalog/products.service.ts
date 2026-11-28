import type { Types } from 'mongoose'
import { z } from 'zod'
import { notFound } from '../../lib/errors.ts'
import { objectIdString, pagination, queryBoolean, type Paginated } from '../../lib/http.ts'
import { searchPattern } from '../../lib/text.ts'
import { toProductDto, type ProductDto } from './catalog.dto.ts'
import { buildLookups, categoryIdForSlug, emptyPage, hiddenShopIds } from './catalog.lookups.ts'
import { Product } from './product.model.ts'

export const productQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  category: z.string().trim().max(60).optional(),
  shopId: objectIdString.optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  /** Hide sold-out products (made-to-order products are kept). */
  inStock: queryBoolean.optional(),
  sort: z.enum(['popular', 'newest', 'price_asc', 'price_desc']).default('popular'),
  ...pagination,
})
export type ProductQuery = z.infer<typeof productQuerySchema>

/** "Popular" ranks by review count, then rating; interaction-based ranking comes with analytics. */
const SORTS = {
  popular: { 'rating.count': -1, 'rating.average': -1, createdAt: -1, _id: 1 },
  newest: { createdAt: -1, _id: 1 },
  price_asc: { price: 1, _id: 1 },
  price_desc: { price: -1, _id: 1 },
} as const

const PUBLIC_PRODUCT = { status: 'active' as const, deletedAt: null }

export async function listProducts(query: ProductQuery): Promise<Paginated<ProductDto>> {
  const hidden = await hiddenShopIds()
  const filter: Record<string, unknown> = { ...PUBLIC_PRODUCT, shopId: { $nin: hidden } }
  if (query.shopId) filter.shopId = { $eq: query.shopId, $nin: hidden }
  if (query.search) filter.searchText = searchPattern(query.search)
  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    filter.price = { ...(query.minPrice !== undefined && { $gte: query.minPrice }), ...(query.maxPrice !== undefined && { $lt: query.maxPrice }) }
  }
  if (query.inStock) filter.$or = [{ madeToOrder: true }, { 'variants.stock': { $gt: 0 } }]
  if (query.category) {
    const categoryId = await categoryIdForSlug(query.category)
    if (!categoryId) return emptyPage(query.page, query.pageSize)
    filter.categoryId = categoryId
  }

  const [products, total] = await Promise.all([
    Product.find(filter).sort(SORTS[query.sort]).skip((query.page - 1) * query.pageSize).limit(query.pageSize).lean(),
    Product.countDocuments(filter),
  ])
  const lookups = await buildLookups([...new Set(products.map((product) => product.shopId))])
  return { items: products.map((product) => toProductDto(product, lookups)), total, page: query.page, pageSize: query.pageSize }
}

export async function getProduct(productId: Types.ObjectId): Promise<ProductDto> {
  const product = await Product.findOne({ _id: productId, ...PUBLIC_PRODUCT, shopId: { $nin: await hiddenShopIds() } }).lean()
  if (!product) throw notFound('Product not found.')
  return toProductDto(product, await buildLookups([product.shopId]))
}
