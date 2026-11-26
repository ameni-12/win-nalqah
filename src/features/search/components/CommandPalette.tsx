import { useDeferredValue, useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import {
  ArrowRight,
  CalendarClock,
  CornerDownLeft,
  History,
  LayoutGrid,
  Loader2,
  Package,
  Search,
  SearchX,
  ShoppingBag,
  Store,
  X,
  type LucideIcon,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { paths, ROUTES } from '@/config/routes'
import { cn } from '@/lib/cn'
import { formatLocation, formatPrice, formatServicePrice } from '@/lib/format'
import { MediaImage } from '@/components/ui/MediaImage'
import { MIN_SEARCH_LENGTH, useSearch } from '../hooks/useSearch'
import { CommandPaletteContext, POPULAR_SEARCHES, type CommandPaletteApi } from '../lib/command-palette-context'
import { addRecentSearch, clearRecentSearches, getRecentSearches } from '../lib/recent-searches'
import { Highlight } from './Highlight'

const RESULTS_PER_GROUP = 4

type PaletteAction = { type: 'navigate'; to: string } | { type: 'query'; value: string }

interface PaletteItem {
  id: string
  label: string
  description?: string
  meta?: string
  image?: string
  icon: LucideIcon
  action: PaletteAction
  /** Highlight the query inside the label. */
  highlight?: boolean
}

interface PaletteSection {
  title: string
  items: PaletteItem[]
  /** Show a "Clear" button (recent searches). */
  clearable?: boolean
}

const QUICK_LINKS: PaletteItem[] = [
  { id: 'nav-shops', label: 'Browse shops', icon: Store, action: { type: 'navigate', to: ROUTES.shops } },
  { id: 'nav-products', label: 'Browse products', icon: ShoppingBag, action: { type: 'navigate', to: ROUTES.products } },
  { id: 'nav-services', label: 'Book a service', icon: CalendarClock, action: { type: 'navigate', to: ROUTES.services } },
  { id: 'nav-categories', label: 'All categories', icon: LayoutGrid, action: { type: 'navigate', to: ROUTES.categories } },
]

const isTypingTarget = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))

/** Provides `useCommandPalette()` and the global shortcuts: ⌘K / Ctrl+K anywhere, "/" outside text fields. */
export function CommandPaletteProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState({ open: false, initialQuery: '', session: 0 })

  const api = useMemo<CommandPaletteApi>(
    () => ({ open: (initialQuery = '') => setState((s) => ({ open: true, initialQuery, session: s.session + 1 })) }),
    [],
  )

  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      const isShortcut = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k'
      const isSlash = event.key === '/' && !event.metaKey && !event.ctrlKey && !isTypingTarget(event.target)
      if (!isShortcut && !isSlash) return
      event.preventDefault()
      setState((s) => (s.open ? { ...s, open: false } : { open: true, initialQuery: '', session: s.session + 1 }))
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <CommandPaletteContext.Provider value={api}>
      {children}
      {state.open && (
        <CommandPalette
          key={state.session}
          initialQuery={state.initialQuery}
          onClose={() => setState((s) => ({ ...s, open: false }))}
        />
      )}
    </CommandPaletteContext.Provider>
  )
}

function CommandPalette({ initialQuery, onClose }: { initialQuery: string; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()

  const [query, setQuery] = useState(initialQuery)
  const [activeIndex, setActiveIndex] = useState(0)
  const [recent, setRecent] = useState(getRecentSearches)
  const deferredQuery = useDeferredValue(query)
  const trimmed = deferredQuery.trim()
  const hasQuery = trimmed.length >= MIN_SEARCH_LENGTH
  const { data, isFetching } = useSearch(deferredQuery, RESULTS_PER_GROUP)

  // Native modal dialog: focus trap, Escape and top-layer rendering for free.
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    dialog.showModal()
    const root = document.documentElement
    const previousOverflow = root.style.overflow
    root.style.overflow = 'hidden'
    return () => {
      root.style.overflow = previousOverflow
      if (dialog.open) dialog.close()
    }
  }, [])

  const sections = useMemo<PaletteSection[]>(() => {
    if (!hasQuery) {
      const recentItems = recent.map<PaletteItem>((value) => ({
        id: `recent-${value}`,
        label: value,
        icon: History,
        action: { type: 'query', value },
      }))
      return [
        ...(recentItems.length ? [{ title: 'Recent searches', items: recentItems, clearable: true }] : []),
        { title: 'Jump to', items: QUICK_LINKS },
      ]
    }
    if (!data) return []

    const result: PaletteSection[] = []
    if (data.shops.items.length) {
      result.push({
        title: `Shops · ${data.shops.total}`,
        items: data.shops.items.map((shop) => ({
          id: `shop-${shop.id}`,
          label: shop.name,
          description: shop.category.name,
          meta: formatLocation(shop.location),
          image: shop.imageUrl,
          icon: Store,
          highlight: true,
          action: { type: 'navigate', to: paths.shop(shop.id) },
        })),
      })
    }
    if (data.products.items.length) {
      result.push({
        title: `Products · ${data.products.total}`,
        items: data.products.items.map((product) => ({
          id: `product-${product.id}`,
          label: product.name,
          description: product.shop.name,
          meta: formatPrice(product.price),
          image: product.images[0],
          icon: Package,
          highlight: true,
          action: { type: 'navigate', to: paths.product(product.id) },
        })),
      })
    }
    if (data.services.items.length) {
      result.push({
        title: `Services · ${data.services.total}`,
        items: data.services.items.map((service) => ({
          id: `service-${service.id}`,
          label: service.name,
          description: service.shop.name,
          meta: formatServicePrice(service.price),
          image: service.images[0],
          icon: CalendarClock,
          highlight: true,
          action: { type: 'navigate', to: paths.service(service.id) },
        })),
      })
    }
    if (result.length) {
      result.push({
        title: 'More',
        items: [
          {
            id: 'see-all',
            label: `See all results for “${trimmed}”`,
            icon: ArrowRight,
            action: { type: 'navigate', to: paths.search(trimmed) },
          },
        ],
      })
    }
    return result
  }, [hasQuery, data, recent, trimmed])

  const items = useMemo(() => sections.flatMap((section) => section.items), [sections])
  const active = Math.min(activeIndex, Math.max(items.length - 1, 0))
  const optionId = (index: number) => `palette-option-${index}`

  useEffect(() => {
    listRef.current?.querySelector(`#${optionId(active)}`)?.scrollIntoView({ block: 'nearest' })
  }, [active])

  const changeQuery = (value: string) => {
    setQuery(value)
    setActiveIndex(0)
  }

  const run = (item: PaletteItem | undefined) => {
    if (!item) {
      if (hasQuery) {
        addRecentSearch(trimmed)
        onClose()
        navigate(paths.search(trimmed))
      }
      return
    }
    if (item.action.type === 'query') {
      changeQuery(item.action.value)
      return
    }
    if (hasQuery) addRecentSearch(trimmed)
    onClose()
    navigate(item.action.to)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!items.length) return
      const delta = event.key === 'ArrowDown' ? 1 : -1
      setActiveIndex((active + delta + items.length) % items.length)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      run(items[active])
    }
  }

  const isEmpty = hasQuery && data && !isFetching && !sections.length
  let flatIndex = -1

  return (
    <dialog
      ref={dialogRef}
      aria-label="Search Win Nal9ah"
      // Escape fires `cancel`; handling it here (not `close`) keeps programmatic close() in effect cleanup silent.
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose()
      }}
      className={cn(
        'm-0 mx-auto mt-[8vh] w-[calc(100%-2rem)] max-w-2xl overflow-hidden rounded-2xl border border-line bg-white p-0 text-ink shadow-2xl',
        'backdrop:bg-navy/45 backdrop:backdrop-blur-sm motion-safe:animate-[pop-in_180ms_ease-out]',
      )}
    >
      <div className="flex items-center gap-3 border-b border-line px-4 sm:px-5">
        <Search className="size-5 shrink-0 text-muted" aria-hidden="true" />
        <input
          autoFocus
          type="text"
          role="combobox"
          aria-expanded={items.length > 0}
          aria-controls="palette-listbox"
          aria-activedescendant={items.length ? optionId(active) : undefined}
          aria-autocomplete="list"
          aria-label="Search shops, products and services"
          placeholder="Search shops, products, services…"
          value={query}
          maxLength={100}
          onChange={(event) => changeQuery(event.target.value)}
          onKeyDown={onKeyDown}
          className="h-16 min-w-0 flex-1 bg-transparent text-lg text-ink outline-none placeholder:text-muted/70 focus-visible:outline-none"
        />
        {isFetching && hasQuery && <Loader2 className="size-5 shrink-0 animate-spin text-turquoise-700" aria-hidden="true" />}
        {query && (
          <button
            type="button"
            onClick={() => changeQuery('')}
            className="flex size-8 shrink-0 items-center justify-center rounded-full text-muted hover:bg-navy/5 hover:text-navy"
            aria-label="Clear search"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        )}
        <kbd className="hidden rounded-md border border-line bg-beige-50 px-2 py-1 text-xs font-semibold text-muted sm:block">
          Esc
        </kbd>
      </div>

      <div ref={listRef} id="palette-listbox" role="listbox" className="max-h-[min(60vh,28rem)] overflow-y-auto p-2">
        {query.trim().length > 0 && !hasQuery && (
          <p className="px-3 py-2 text-sm text-muted">Keep typing… at least {MIN_SEARCH_LENGTH} characters.</p>
        )}

        {sections.map((section) => (
          <div key={section.title} role="group" aria-label={section.title} className="py-1">
            <div className="flex items-center justify-between px-3 pt-2 pb-1.5">
              <p className="text-xs font-semibold tracking-wide text-muted uppercase">{section.title}</p>
              {section.clearable && (
                <button
                  type="button"
                  className="text-xs font-semibold text-brown hover:underline"
                  onClick={() => {
                    clearRecentSearches()
                    setRecent([])
                  }}
                >
                  Clear
                </button>
              )}
            </div>
            {section.items.map((item) => {
              flatIndex += 1
              const index = flatIndex
              const isActive = index === active
              return (
                <div
                  key={item.id}
                  id={optionId(index)}
                  role="option"
                  aria-selected={isActive}
                  onMouseMove={() => {
                    if (!isActive) setActiveIndex(index)
                  }}
                  onClick={() => run(item)}
                  className={cn(
                    'flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 transition-colors',
                    isActive ? 'bg-navy text-white' : 'text-ink',
                  )}
                >
                  {item.image ? (
                    <MediaImage src={item.image} alt="" className="size-10 shrink-0 rounded-md" />
                  ) : (
                    <span
                      className={cn(
                        'flex size-10 shrink-0 items-center justify-center rounded-md',
                        isActive ? 'bg-white/10 text-amber' : 'bg-turquoise-50 text-turquoise-700',
                      )}
                    >
                      <item.icon className="size-4.5" aria-hidden="true" />
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">
                      {item.highlight ? <Highlight text={item.label} query={trimmed} /> : item.label}
                    </span>
                    {item.description && (
                      <span className={cn('block truncate text-sm', isActive ? 'text-white/70' : 'text-muted')}>
                        {item.description}
                      </span>
                    )}
                  </span>
                  {item.meta && (
                    <span className={cn('shrink-0 text-sm font-semibold', isActive ? 'text-amber' : 'text-navy')}>
                      {item.meta}
                    </span>
                  )}
                  {isActive && <CornerDownLeft className="size-4 shrink-0 text-white/70" aria-hidden="true" />}
                </div>
              )
            })}
          </div>
        ))}

        {isEmpty && (
          <div className="flex flex-col items-center px-6 py-10 text-center">
            <SearchX className="size-8 text-brown/70" aria-hidden="true" />
            <p className="mt-3 font-semibold text-navy">No results for “{trimmed}”</p>
            <p className="mt-1 text-sm text-muted">Try one of these instead:</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {POPULAR_SEARCHES.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => changeQuery(term)}
                  className="rounded-full border border-line px-3 py-1.5 text-sm font-medium hover:border-navy/30 hover:text-navy"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        )}

        {!hasQuery && !query.trim() && (
          <div className="px-3 pt-3 pb-2">
            <p className="text-xs font-semibold tracking-wide text-muted uppercase">Popular</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {POPULAR_SEARCHES.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => changeQuery(term)}
                  className="rounded-full bg-beige-50 px-3 py-1.5 text-sm font-medium text-ink ring-1 ring-line hover:bg-beige hover:text-navy"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="hidden items-center gap-4 border-t border-line bg-beige-50 px-5 py-2.5 text-xs text-muted sm:flex">
        <span className="flex items-center gap-1.5">
          <Kbd>↑</Kbd>
          <Kbd>↓</Kbd> navigate
        </span>
        <span className="flex items-center gap-1.5">
          <Kbd>↵</Kbd> open
        </span>
        <span className="flex items-center gap-1.5">
          <Kbd>esc</Kbd> close
        </span>
      </div>
    </dialog>
  )
}

function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex min-w-5 items-center justify-center rounded border border-line bg-white px-1 font-sans text-[0.7rem] font-semibold text-ink">
      {children}
    </kbd>
  )
}
