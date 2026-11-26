import type { KeyboardEvent } from 'react'
import { cn } from '@/lib/cn'
import type { Product, ProductVariant } from '@/types/marketplace'
import { getVariantAvailability } from '../../lib/product-availability'

interface VariantSelectorProps {
  product: Product
  selected: ProductVariant
  onSelect: (variant: ProductVariant) => void
}

/** Radio group of variants; hidden for single-variant products. */
export function VariantSelector({ product, selected, onSelect }: VariantSelectorProps) {
  if (product.variants.length < 2) return null

  const attribute = Object.keys(product.variants[0].attributes)[0] ?? 'Option'
  const labelId = `${product.id}-variant-label`

  // Arrow-key navigation, as expected for a radio group.
  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const step = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 0
    if (!step) return
    event.preventDefault()
    const next = product.variants[(index + step + product.variants.length) % product.variants.length]
    onSelect(next)
    document.getElementById(`variant-${next.id}`)?.focus()
  }

  return (
    <div>
      <p id={labelId} className="text-sm font-semibold text-ink">
        {attribute}: <span className="font-normal text-muted">{selected.label}</span>
      </p>
      <div role="radiogroup" aria-labelledby={labelId} className="mt-3 flex flex-wrap gap-2">
        {product.variants.map((variant, index) => {
          const isSelected = variant.id === selected.id
          const isOut = getVariantAvailability(product, variant) === 'out_of_stock'
          return (
            <button
              key={variant.id}
              id={`variant-${variant.id}`}
              type="button"
              role="radio"
              aria-checked={isSelected}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => onSelect(variant)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={cn(
                'h-11 min-w-16 rounded-md border px-4 text-sm font-medium transition-colors',
                isSelected ? 'border-navy bg-navy text-white' : 'border-line bg-white text-ink hover:border-navy/30',
                isOut && !isSelected && 'text-muted line-through',
              )}
            >
              {variant.label}
              {isOut && <span className="sr-only"> (out of stock)</span>}
            </button>
          )
        })}
      </div>
    </div>
  )
}
