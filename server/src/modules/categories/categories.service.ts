import type { Model } from 'mongoose'
import { toCategoryDto } from '../catalog/catalog.dto.ts'
import { hiddenShopIds } from '../catalog/catalog.lookups.ts'
import { Product } from '../catalog/product.model.ts'
import { Service } from '../services/service.model.ts'
import { PUBLIC_SHOP_FILTER, Shop } from '../shops/shop.model.ts'
import { Category } from './category.model.ts'

export async function listCategories() {
  const categories = await Category.find().sort({ sortOrder: 1, name: 1 }).lean()
  return categories.map(toCategoryDto)
}

/** Documents per category id, for one collection. */
async function countByCategory(model: Model<never>, match: Record<string, unknown>) {
  const rows = await model.aggregate<{ _id: unknown; count: number }>([
    { $match: match },
    { $group: { _id: '$categoryId', count: { $sum: 1 } } },
  ])
  return new Map(rows.map((row) => [String(row._id), row.count]))
}

/** Categories with public shop, product and service counts. */
export async function getCategoryOverview() {
  const hidden = await hiddenShopIds()
  const [categories, shops, products, services] = await Promise.all([
    listCategories(),
    countByCategory(Shop as unknown as Model<never>, PUBLIC_SHOP_FILTER),
    countByCategory(Product as unknown as Model<never>, { status: 'active', deletedAt: null, shopId: { $nin: hidden } }),
    countByCategory(Service as unknown as Model<never>, { status: 'active', deletedAt: null, shopId: { $nin: hidden } }),
  ])
  return categories.map((category) => ({
    ...category,
    counts: { shops: shops.get(category.id) ?? 0, products: products.get(category.id) ?? 0, services: services.get(category.id) ?? 0 },
  }))
}
