import { useCallback, useMemo } from 'react'
import { DEFAULT_SHOP_SORT, isShopSort } from '@/features/catalog/lib/shop-query'
import type { ShopSort } from '@/types/marketplace'
import { useSearchParamsState } from '@/hooks/useSearchParamsState'

export interface ShopFilters {
  search: string
  category: string
  city: string
  sort: ShopSort
}

const PARAM_NAMES = { search: 'q', category: 'category', city: 'city', sort: 'sort' } as const
const DEFAULTS = { sort: DEFAULT_SHOP_SORT } as const

/** Shop listing filters stored in the URL so results can be shared and survive navigation. */
export function useShopFilters() {
  const { values, setValue, clear } = useSearchParamsState(PARAM_NAMES, DEFAULTS)

  const filters = useMemo<ShopFilters>(
    () => ({ ...values, sort: isShopSort(values.sort) ? values.sort : DEFAULT_SHOP_SORT }),
    [values],
  )

  const setFilter = useCallback(
    <K extends keyof ShopFilters>(key: K, value: ShopFilters[K]) => setValue(key, value),
    [setValue],
  )

  /** Clears search, category and city; keeps the chosen sort order. */
  const clearFilters = useCallback(() => clear(['sort']), [clear])

  const hasActiveFilters = Boolean(filters.search || filters.category || filters.city)

  return { filters, setFilter, clearFilters, hasActiveFilters }
}
