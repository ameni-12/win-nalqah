import { useCategories } from '@/features/catalog/hooks/useCategories'
import { FilterChip } from '@/components/ui/FilterChip'

interface CategoryChipsProps {
  /** Selected category slug; empty for all. */
  value: string
  onChange: (slug: string) => void
}

/** Single-select category filter; clicking the active chip clears it. */
export function CategoryChips({ value, onChange }: CategoryChipsProps) {
  const { data: categories = [] } = useCategories()

  return (
    <div
      role="group"
      aria-label="Filter by category"
      className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
    >
      <FilterChip selected={!value} onClick={() => onChange('')}>
        All categories
      </FilterChip>
      {categories.map((category) => (
        <FilterChip
          key={category.id}
          selected={value === category.slug}
          onClick={() => onChange(value === category.slug ? '' : category.slug)}
        >
          {category.name}
        </FilterChip>
      ))}
    </div>
  )
}
