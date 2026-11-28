import type { Types } from 'mongoose'
import { Category } from '../categories/category.model.ts'
import { PUBLIC_SHOP_FILTER, Shop } from '../shops/shop.model.ts'
import type { CatalogLookups } from './catalog.dto.ts'

/** Category id for a slug; null when unknown (the caller returns an empty result). */
export async function categoryIdForSlug(slug: string): Promise<Types.ObjectId | null> {
  const category = await Category.findOne({ slug }, { _id: 1 }).lean()
  return category?._id ?? null
}

/** Shops hidden from the public (deleted or suspended); their products and services are hidden too. */
export async function hiddenShopIds(): Promise<Types.ObjectId[]> {
  const hidden = await Shop.find({ $nor: [PUBLIC_SHOP_FILTER] }, { _id: 1 }).lean()
  return hidden.map((shop) => shop._id)
}

/** Category and shop summaries needed to serialise a page of results (two small queries). */
export async function buildLookups(shopIds: Types.ObjectId[] = []): Promise<CatalogLookups> {
  const [categories, shops] = await Promise.all([
    Category.find().lean(),
    shopIds.length ? Shop.find({ _id: { $in: shopIds } }, { slug: 1, name: 1 }).lean() : Promise.resolve([]),
  ])
  return {
    categories: new Map(categories.map((category) => [String(category._id), category])),
    shops: new Map(shops.map((shop) => [String(shop._id), shop])),
  }
}

export const emptyPage = <T>(page: number, pageSize: number) => ({ items: [] as T[], total: 0, page, pageSize })
