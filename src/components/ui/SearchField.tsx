import { useEffect, useRef, useState } from 'react'
import { Search, X } from 'lucide-react'
import { cn } from '@/lib/cn'

interface SearchFieldProps {
  value: string
  onChange: (value: string) => void
  label: string
  placeholder?: string
  debounceMs?: number
  className?: string
}

/** Search input that reports changes after the user pauses typing. */
export function SearchField({ value, onChange, label, placeholder, debounceMs = 300, className }: SearchFieldProps) {
  const [draft, setDraft] = useState(value)
  const [syncedValue, setSyncedValue] = useState(value)
  const timer = useRef<number | undefined>(undefined)

  // Follow external changes, e.g. when filters are cleared.
  if (value !== syncedValue) {
    setSyncedValue(value)
    setDraft(value)
  }

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const update = (next: string, immediate = false) => {
    setDraft(next)
    window.clearTimeout(timer.current)
    if (immediate) onChange(next)
    else timer.current = window.setTimeout(() => onChange(next), debounceMs)
  }

  return (
    <form
      role="search"
      className={cn('relative', className)}
      onSubmit={(event) => {
        event.preventDefault()
        update(draft.trim(), true)
      }}
    >
      <label htmlFor="search-field" className="sr-only">
        {label}
      </label>
      <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted" aria-hidden="true" />
      <input
        id="search-field"
        type="search"
        value={draft}
        placeholder={placeholder}
        autoComplete="off"
        maxLength={100}
        onChange={(event) => update(event.target.value)}
        className="h-13 w-full rounded-full border border-line bg-white pr-12 pl-12 text-base text-ink shadow-sm transition-colors placeholder:text-muted/80 hover:border-navy/30 focus-visible:border-turquoise [&::-webkit-search-cancel-button]:hidden"
      />
      {draft && (
        <button
          type="button"
          onClick={() => update('', true)}
          className="absolute top-1/2 right-3 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-muted hover:bg-navy/5 hover:text-navy"
          aria-label="Clear search"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      )}
    </form>
  )
}
