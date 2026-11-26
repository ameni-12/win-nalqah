import { normalizeText } from '@/lib/shop-query'
import type { Service, ServiceQuery, ServiceSort } from '@/types/marketplace'

export const SERVICE_SORT_OPTIONS: ReadonlyArray<{ value: ServiceSort; label: string }> = [
  { value: 'popular', label: 'Most popular' },
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
  { value: 'duration', label: 'Shortest first' },
]

export const DEFAULT_SERVICE_SORT: ServiceSort = 'popular'

export const isServiceSort = (value: string | null): value is ServiceSort =>
  SERVICE_SORT_OPTIONS.some((option) => option.value === value)

/** Quoted services (no price) sort after priced ones in both price orders. */
const priceOf = (service: Service, missing: number) => service.price ?? missing

const comparators: Record<ServiceSort, ((a: Service, b: Service) => number) | null> = {
  popular: null, // keep source order (ranked by the API)
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  price_asc: (a, b) => priceOf(a, Infinity) - priceOf(b, Infinity),
  price_desc: (a, b) => priceOf(b, -Infinity) - priceOf(a, -Infinity),
  duration: (a, b) => a.durationMinutes - b.durationMinutes,
}

/** Filters and sorts services; all criteria are combined. Mirrors the API's expected behaviour. */
export function applyServiceQuery(services: Service[], query: ServiceQuery): Service[] {
  const search = normalizeText(query.search ?? '')

  const filtered = services.filter(
    (service) =>
      (!search || normalizeText(`${service.name} ${service.description} ${service.shop.name}`).includes(search)) &&
      (!query.category || service.category.slug === query.category) &&
      (!query.shopId || service.shop.id === query.shopId),
  )

  const compare = comparators[query.sort ?? DEFAULT_SERVICE_SORT]
  return compare ? [...filtered].sort(compare) : filtered
}
