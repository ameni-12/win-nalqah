import { useCallback, useMemo } from 'react'
import { useSearchParamsState } from '@/hooks/useSearchParamsState'
import type { ProductQuery, ProductSort } from '@/types/marketplace'
import { DEFAULT_PRODUCT_SORT, isProductSort, parsePriceRange, PRICE_RANGE_OPTIONS } from '../lib/product-query'

export interface ProductFilters {
  search: string
  category: string
  /** Price preset value, e.g. "20-100". */
  price: string
  /** "1" when only available products are shown. */
  inStock: string
  sort: ProductSort
}

const PARAM_NAMES = { search: 'q', category: 'category', price: 'price', inStock: 'available', sort: 'sort' } as const
const DEFAULTS = { sort: DEFAULT_PRODUCT_SORT } as const

/** Product listing filters stored in the URL. */
export function useProductFilters() {
  const { values, setValue, clear } = useSearchParamsState(PARAM_NAMES, DEFAULTS)

  const filters = useMemo<ProductFilters>(
    () => ({
      ...values,
      price: PRICE_RANGE_OPTIONS.some((option) => option.value === values.price) ? values.price : '',
      inStock: values.inStock === '1' ? '1' : '',
      sort: isProductSort(values.sort) ? values.sort : DEFAULT_PRODUCT_SORT,
    }),
    [values],
  )

  const query = useMemo<Omit<ProductQuery, 'page' | 'pageSize'>>(
    () => ({
      search: filters.search || undefined,
      category: filters.category || undefined,
      ...parsePriceRange(filters.price),
      inStock: filters.inStock === '1' || undefined,
      sort: filters.sort,
    }),
    [filters],
  )

  const setFilter = useCallback(
    <K extends keyof ProductFilters>(key: K, value: ProductFilters[K]) => setValue(key, value),
    [setValue],
  )

  const clearFilters = useCallback(() => clear(['sort']), [clear])

  const hasActiveFilters = Boolean(filters.search || filters.category || filters.price || filters.inStock)

  return { filters, query, setFilter, clearFilters, hasActiveFilters }
}
