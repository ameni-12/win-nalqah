import { normalizeText } from '@/lib/text'
import type { Product, ProductQuery, ProductSort } from '@/types/marketplace'
import { getProductAvailability, isPurchasable } from './product-availability'

export const PRODUCT_SORT_OPTIONS: ReadonlyArray<{ value: ProductSort; label: string }> = [
  { value: 'popular', label: 'Most popular' },
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
]

export const DEFAULT_PRODUCT_SORT: ProductSort = 'popular'

export const isProductSort = (value: string | null): value is ProductSort =>
  PRODUCT_SORT_OPTIONS.some((option) => option.value === value)

/** Price presets for filters; `value` is the URL representation "min-max" (max may be empty). */
export const PRICE_RANGE_OPTIONS = [
  { value: '', label: 'Any price' },
  { value: '0-20', label: 'Under 20 DT' },
  { value: '20-100', label: '20 – 100 DT' },
  { value: '100-500', label: '100 – 500 DT' },
  { value: '500-', label: 'Over 500 DT' },
] as const

/** Turns a price-range option such as "50-100" into min/max bounds; an unknown or empty value means no filter. */
export function parsePriceRange(value: string): Pick<ProductQuery, 'minPrice' | 'maxPrice'> {
  if (!PRICE_RANGE_OPTIONS.some((option) => option.value === value) || !value) return {}
  const [min, max] = value.split('-')
  return { minPrice: Number(min), maxPrice: max ? Number(max) : undefined }
}

const comparators: Record<ProductSort, ((a: Product, b: Product) => number) | null> = {
  popular: null, // keep source order (ranked by the API)
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  price_asc: (a, b) => a.price - b.price,
  price_desc: (a, b) => b.price - a.price,
}

/** Filters and sorts products; all criteria are combined. Mirrors the API's expected behaviour. */
export function applyProductQuery(products: Product[], query: ProductQuery): Product[] {
  const search = normalizeText(query.search ?? '')

  const filtered = products.filter(
    (product) =>
      (!search || normalizeText(`${product.name} ${product.description} ${product.shop.name}`).includes(search)) &&
      (!query.category || product.category.slug === query.category) &&
      (!query.shopId || product.shop.id === query.shopId) &&
      (query.minPrice === undefined || product.price >= query.minPrice) &&
      (query.maxPrice === undefined || product.price < query.maxPrice) &&
      (!query.inStock || isPurchasable(getProductAvailability(product))),
  )

  const compare = comparators[query.sort ?? DEFAULT_PRODUCT_SORT]
  return compare ? [...filtered].sort(compare) : filtered
}
