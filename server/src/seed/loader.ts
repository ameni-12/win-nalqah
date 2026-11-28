// Loads server/seed/data into MongoDB through the Mongoose models (so every document is
// validated and cast: string ids → ObjectId, ISO strings → Date) and builds all indexes.
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import bcrypt from 'bcryptjs'
import type { Model } from 'mongoose'
import { buildSearchText } from '../lib/text.ts'
import { Category } from '../modules/categories/category.model.ts'
import { Product } from '../modules/catalog/product.model.ts'
import { Order } from '../modules/orders/order.model.ts'
import { Reservation } from '../modules/reservations/reservation.model.ts'
import { Review } from '../modules/reviews/review.model.ts'
import { Service } from '../modules/services/service.model.ts'
import { Shop } from '../modules/shops/shop.model.ts'
import { Favorite } from '../modules/social/favorite.model.ts'
import { User } from '../modules/users/user.model.ts'

export const SEED_DIR = join(import.meta.dirname, '..', '..', 'seed', 'data')

/** Insert order respects references (owners before shops, catalogue before orders). */
const COLLECTIONS = [
  ['categories', Category],
  ['users', User],
  ['shops', Shop],
  ['products', Product],
  ['services', Service],
  ['orders', Order],
  ['reservations', Reservation],
  ['reviews', Review],
  ['favorites', Favorite],
] as const

type Doc = Record<string, unknown>
const WEEK_MS = 7 * 24 * 60 * 60_000
const ISO_INSTANT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/
const LOCAL_SLOT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/

/**
 * Moves every date by the same number of whole weeks, so weekdays (and therefore service
 * availability) are preserved: instants are shifted directly, local slot strings by calendar days.
 */
export function shiftDates<T>(value: T, weeks: number): T {
  if (!weeks) return value
  const ms = weeks * WEEK_MS
  const visit = (node: unknown): unknown => {
    if (Array.isArray(node)) return node.map(visit)
    if (node && typeof node === 'object') return Object.fromEntries(Object.entries(node).map(([key, child]) => [key, visit(child)]))
    if (typeof node === 'string' && ISO_INSTANT.test(node)) return new Date(Date.parse(node) + ms).toISOString()
    if (typeof node === 'string' && LOCAL_SLOT.test(node)) return new Date(Date.parse(`${node}:00Z`) + ms).toISOString().slice(0, 16)
    return node
  }
  return visit(value) as T
}

const readJson = async <T>(name: string): Promise<T> => JSON.parse(await readFile(join(SEED_DIR, `${name}.json`), 'utf8')) as T

export interface LoadSeedOptions {
  /** Shared password for every account (hashed with bcrypt). */
  password: string
  /**
   * Dates are shifted by whole weeks so the data set's anchor lands near `now` and the demo always
   * has recent orders and upcoming bookings. Pass the manifest anchor to load dates unchanged.
   */
  now?: Date
}

export async function loadSeedData({ password, now = new Date() }: LoadSeedOptions): Promise<Record<string, number>> {
  const manifest = await readJson<{ anchor: string }>('manifest')
  const weeks = Math.round((now.getTime() - Date.parse(manifest.anchor)) / WEEK_MS)
  const data = Object.fromEntries(
    await Promise.all(COLLECTIONS.map(async ([name]) => [name, shiftDates(await readJson<Doc[]>(name), weeks)] as const)),
  ) as Record<(typeof COLLECTIONS)[number][0], Doc[]>

  // Derived fields the seed files don't carry.
  const passwordHash = await bcrypt.hash(password, 10)
  for (const user of data.users) user.passwordHash = passwordHash
  const shopNames = new Map(data.shops.map((shop) => [shop._id, shop.name as string]))
  for (const shop of data.shops) shop.searchText = buildSearchText(shop.name as string, shop.description as string)
  for (const item of [...data.products, ...data.services]) {
    item.searchText = buildSearchText(item.name as string, item.description as string, shopNames.get(item.shopId))
  }

  const counts: Record<string, number> = {}
  for (const [name, model] of COLLECTIONS) {
    const typed = model as unknown as Model<Doc>
    await typed.deleteMany({})
    await typed.createIndexes()
    // Validate and cast through the schema, then bulk insert as-is (keeps seeded timestamps).
    const documents = await Promise.all(
      data[name].map(async (raw) => {
        const document = new typed(raw)
        await document.validate()
        return document.toObject({ depopulate: true })
      }),
    )
    await typed.collection.insertMany(documents as Doc[])
    counts[name] = documents.length
  }
  return counts
}
