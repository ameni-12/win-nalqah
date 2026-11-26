import type { ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

type FilterChipProps = ButtonHTMLAttributes<HTMLButtonElement> & { selected: boolean }

/** Toggle button used in filter groups. */
export function FilterChip({ selected, className, ...props }: FilterChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        'h-10 shrink-0 rounded-full border px-4 text-sm font-medium whitespace-nowrap transition-colors',
        selected
          ? 'border-navy bg-navy text-white'
          : 'border-line bg-white text-ink hover:border-navy/30 hover:text-navy',
        className,
      )}
      {...props}
    />
  )
}
