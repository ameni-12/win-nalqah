import { Minus, Plus } from 'lucide-react'
import { cn } from '@/lib/cn'

interface QuantityStepperProps {
  value: number
  onChange: (value: number) => void
  max: number
  min?: number
  label: string
  size?: 'sm' | 'md'
}

/** Minus/plus control bounded by `min` and `max`; `label` names the item for screen readers. */
export function QuantityStepper({ value, onChange, max, min = 1, label, size = 'md' }: QuantityStepperProps) {
  const button = cn(
    'flex items-center justify-center rounded-full text-navy transition-colors hover:bg-navy/5 disabled:opacity-30 disabled:hover:bg-transparent',
    size === 'sm' ? 'size-8' : 'size-10',
  )

  return (
    <div
      role="group"
      aria-label={label}
      className={cn('inline-flex items-center rounded-full border border-line bg-white', size === 'sm' ? 'p-0.5' : 'p-1')}
    >
      <button type="button" className={button} onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="Decrease quantity">
        <Minus className="size-4" aria-hidden="true" />
      </button>
      <span className={cn('text-center font-semibold tabular-nums', size === 'sm' ? 'w-7 text-sm' : 'w-9')} aria-live="polite">
        {value}
      </span>
      <button type="button" className={button} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Increase quantity">
        <Plus className="size-4" aria-hidden="true" />
      </button>
    </div>
  )
}
