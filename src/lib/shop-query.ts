import type { Shop, ShopQuery, ShopSort } from '@/types/marketplace'

export const SHOP_SORT_OPTIONS: ReadonlyArray<{ value: ShopSort; label: string }> = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest' },
  { value: 'name', label: 'Name (A–Z)' },
]

export const DEFAULT_SHOP_SORT: ShopSort = 'featured'

export function isShopSort(value: string | null): value is ShopSort {
  return SHOP_SORT_OPTIONS.some((option) => option.value === value)
}

/** Lowercases and strips accents so "medenine" matches "Médenine". */
export function normalizeText(value: string): string {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()
}

const byNewest = (a: Shop, b: Shop) => b.createdAt.localeCompare(a.createdAt)
const byName = (a: Shop, b: Shop) => a.name.localeCompare(b.name, 'fr')

const comparators: Record<ShopSort, (a: Shop, b: Shop) => number> = {
  featured: (a, b) => Number(b.isFeatured) - Number(a.isFeatured) || byNewest(a, b),
  newest: byNewest,
  name: byName,
}

/** Filters and sorts shops; all criteria are combined. Mirrors the API's expected behaviour. */
export function applyShopQuery(shops: Shop[], query: ShopQuery): Shop[] {
  const search = normalizeText(query.search ?? '')

  return shops
    .filter(
      (shop) =>
        (!search || normalizeText(`${shop.name} ${shop.description}`).includes(search)) &&
        (!query.category || shop.category.slug === query.category) &&
        (!query.city || shop.location.city === query.city) &&
        (query.featured === undefined || shop.isFeatured === query.featured),
    )
    .sort(comparators[query.sort ?? DEFAULT_SHOP_SORT])
}
