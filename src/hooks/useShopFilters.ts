import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { DEFAULT_SHOP_SORT, isShopSort } from '@/lib/shop-query'
import type { ShopSort } from '@/types/marketplace'

export interface ShopFilters {
  search: string
  category: string
  city: string
  sort: ShopSort
}

const PARAM_NAMES: Record<keyof ShopFilters, string> = { search: 'q', category: 'category', city: 'city', sort: 'sort' }

/** Shop listing filters stored in the URL so results can be shared and survive navigation. */
export function useShopFilters() {
  const [params, setParams] = useSearchParams()

  const filters = useMemo<ShopFilters>(() => {
    const sort = params.get(PARAM_NAMES.sort)
    return {
      search: params.get(PARAM_NAMES.search) ?? '',
      category: params.get(PARAM_NAMES.category) ?? '',
      city: params.get(PARAM_NAMES.city) ?? '',
      sort: isShopSort(sort) ? sort : DEFAULT_SHOP_SORT,
    }
  }, [params])

  const setFilter = useCallback(
    <K extends keyof ShopFilters>(key: K, value: ShopFilters[K]) => {
      setParams(
        (current) => {
          const next = new URLSearchParams(current)
          const isDefault = !value || (key === 'sort' && value === DEFAULT_SHOP_SORT)
          if (isDefault) next.delete(PARAM_NAMES[key])
          else next.set(PARAM_NAMES[key], value)
          return next
        },
        { replace: true },
      )
    },
    [setParams],
  )

  /** Clears search, category and city; keeps the chosen sort order. */
  const clearFilters = useCallback(() => {
    setParams(
      (current) => {
        const next = new URLSearchParams()
        const sort = current.get(PARAM_NAMES.sort)
        if (sort) next.set(PARAM_NAMES.sort, sort)
        return next
      },
      { replace: true },
    )
  }, [setParams])

  const hasActiveFilters = Boolean(filters.search || filters.category || filters.city)

  return { filters, setFilter, clearFilters, hasActiveFilters }
}
