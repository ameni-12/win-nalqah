import { X } from 'lucide-react'
import { useCategories } from '@/hooks/useCategories'
import type { ShopFilters } from '@/hooks/useShopFilters'
import { useShopCities } from '@/hooks/useShops'
import { isShopSort, SHOP_SORT_OPTIONS } from '@/lib/shop-query'
import { FilterChip } from '@/components/ui/FilterChip'
import { SelectField } from '@/components/ui/SelectField'

interface ShopFiltersPanelProps {
  filters: ShopFilters
  onChange: <K extends keyof ShopFilters>(key: K, value: ShopFilters[K]) => void
  onClear: () => void
  hasActiveFilters: boolean
}

export function ShopFiltersPanel({ filters, onChange, onClear, hasActiveFilters }: ShopFiltersPanelProps) {
  const { data: categories = [] } = useCategories()
  const { data: cities = [] } = useShopCities()

  const cityOptions = [{ value: '', label: 'All cities' }, ...cities.map((city) => ({ value: city, label: city }))]

  return (
    <div className="space-y-5">
      <div role="group" aria-label="Filter by category" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        <FilterChip selected={!filters.category} onClick={() => onChange('category', '')}>
          All categories
        </FilterChip>
        {categories.map((category) => (
          <FilterChip
            key={category.id}
            selected={filters.category === category.slug}
            onClick={() => onChange('category', filters.category === category.slug ? '' : category.slug)}
          >
            {category.name}
          </FilterChip>
        ))}
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <SelectField
          label="City"
          className="min-w-0 flex-1 sm:w-52 sm:flex-none"
          options={cityOptions}
          value={filters.city}
          onChange={(event) => onChange('city', event.target.value)}
        />
        <SelectField
          label="Sort by"
          className="min-w-0 flex-1 sm:w-52 sm:flex-none"
          options={SHOP_SORT_OPTIONS}
          value={filters.sort}
          onChange={(event) => {
            if (isShopSort(event.target.value)) onChange('sort', event.target.value)
          }}
        />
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
