import { X } from 'lucide-react'
import { CategoryChips } from '@/components/marketplace/CategoryChips'
import { FilterChip } from '@/components/ui/FilterChip'
import { SelectField } from '@/components/ui/SelectField'
import type { ProductFilters } from '../../hooks/useProductFilters'
import { isProductSort, PRICE_RANGE_OPTIONS, PRODUCT_SORT_OPTIONS } from '../../lib/product-query'

interface ProductFiltersPanelProps {
  filters: ProductFilters
  onChange: <K extends keyof ProductFilters>(key: K, value: ProductFilters[K]) => void
  onClear: () => void
  hasActiveFilters: boolean
}

export function ProductFiltersPanel({ filters, onChange, onClear, hasActiveFilters }: ProductFiltersPanelProps) {
  return (
    <div className="space-y-5">
      <CategoryChips value={filters.category} onChange={(slug) => onChange('category', slug)} />

      <div className="flex flex-wrap items-end gap-3">
        <SelectField
          label="Price"
          className="min-w-0 flex-1 sm:w-48 sm:flex-none"
          options={PRICE_RANGE_OPTIONS}
          value={filters.price}
          onChange={(event) => onChange('price', event.target.value)}
        />
        <SelectField
          label="Sort by"
          className="min-w-0 flex-1 sm:w-52 sm:flex-none"
          options={PRODUCT_SORT_OPTIONS}
          value={filters.sort}
          onChange={(event) => {
            if (isProductSort(event.target.value)) onChange('sort', event.target.value)
          }}
        />
        <FilterChip
          selected={filters.inStock === '1'}
          onClick={() => onChange('inStock', filters.inStock === '1' ? '' : '1')}
          className="h-11"
        >
          Available now
        </FilterChip>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex h-11 items-center gap-1.5 rounded-md px-3 text-sm font-semibold text-brown hover:bg-brown/5"
          >
            <X className="size-4" aria-hidden="true" />
            Clear filters
          </button>
        )}
      </div>
    </div>
  )
}
