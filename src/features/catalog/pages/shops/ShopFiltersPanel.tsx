import { X } from 'lucide-react'
import { CategoryChips } from '@/components/marketplace/CategoryChips'
import type { ShopFilters } from '@/features/catalog/hooks/useShopFilters'
import { useShopCities } from '@/features/catalog/hooks/useShops'
import { isShopSort, SHOP_SORT_OPTIONS } from '@/features/catalog/lib/shop-query'
import { SelectField } from '@/components/ui/SelectField'

interface ShopFiltersPanelProps {
  filters: ShopFilters
  onChange: <K extends keyof ShopFilters>(key: K, value: ShopFilters[K]) => void
  onClear: () => void
  hasActiveFilters: boolean
}

export function ShopFiltersPanel({ filters, onChange, onClear, hasActiveFilters }: ShopFiltersPanelProps) {
  const { data: cities = [] } = useShopCities()

  const cityOptions = [{ value: '', label: 'All cities' }, ...cities.map((city) => ({ value: city, label: city }))]

  return (
    <div className="space-y-5">
      <CategoryChips value={filters.category} onChange={(slug) => onChange('category', slug)} />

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
