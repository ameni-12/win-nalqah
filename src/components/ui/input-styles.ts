import { cn } from '@/lib/cn'

/** Shared styles for text inputs, selects and textareas. */
export const inputClassName = (invalid: boolean) =>
  cn(
    'h-12 w-full rounded-lg border bg-white px-4 text-base text-ink shadow-xs transition-colors placeholder:text-muted/70',
    'hover:border-navy/30 focus-visible:border-turquoise focus-visible:outline-turquoise',
    invalid ? 'border-red-500' : 'border-line',
  )
