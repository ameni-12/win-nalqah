import { useCallback, useMemo } from 'react'
import { useSearchParamsState } from '@/hooks/useSearchParamsState'
import type { ServiceQuery, ServiceSort } from '@/types/marketplace'
import { DEFAULT_SERVICE_SORT, isServiceSort } from '../lib/service-query'

export interface ServiceFilters {
  search: string
  category: string
  sort: ServiceSort
}

const PARAM_NAMES = { search: 'q', category: 'category', sort: 'sort' } as const
const DEFAULTS = { sort: DEFAULT_SERVICE_SORT } as const

/** Service listing filters stored in the URL. */
export function useServiceFilters() {
  const { values, setValue, clear } = useSearchParamsState(PARAM_NAMES, DEFAULTS)

  const filters = useMemo<ServiceFilters>(
    () => ({ ...values, sort: isServiceSort(values.sort) ? values.sort : DEFAULT_SERVICE_SORT }),
    [values],
  )

  const query = useMemo<Omit<ServiceQuery, 'page' | 'pageSize'>>(
    () => ({ search: filters.search || undefined, category: filters.category || undefined, sort: filters.sort }),
    [filters],
  )

  const setFilter = useCallback(
    <K extends keyof ServiceFilters>(key: K, value: ServiceFilters[K]) => setValue(key, value),
    [setValue],
  )

  const clearFilters = useCallback(() => clear(['sort']), [clear])
  const hasActiveFilters = Boolean(filters.search || filters.category)

  return { filters, query, setFilter, clearFilters, hasActiveFilters }
}
