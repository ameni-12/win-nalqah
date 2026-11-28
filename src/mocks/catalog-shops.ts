// TEMPORARY: the public shop catalogue = static mock shops + shops owned by seller accounts.
import type { Shop } from '@/types/marketplace'
import type { SellerShop } from '@/types/seller'
import { db } from './db'
import { mockShops } from './shops'

/** Strips owner-only fields; mirrors the API's public shop serializer. */
export function toPublicShop(record: SellerShop): Shop {
  const shop: Shop & Partial<Pick<SellerShop, 'ownerId' | 'weeklyHours' | 'verification'>> = { ...record }
  delete shop.ownerId
  delete shop.weeklyHours
  delete shop.verification
  return { ...shop, isVerified: record.verification.status === 'verified' }
}

/** Every public shop. Seller-owned records override the static entry with the same id. */
export function catalogShops(): Shop[] {
  const owned = db.sellerShops.all().map(toPublicShop)
  const ownedIds = new Set(owned.map((shop) => shop.id))
  return [...mockShops.filter((shop) => !ownedIds.has(shop.id)), ...owned]
}
