import type { ReactNode } from 'react'
import { ArrowRight, Search, SearchX } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ROUTES } from '@/config/routes'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useSearchParamsState } from '@/hooks/useSearchParamsState'
import { cn } from '@/lib/cn'
import { ProductCard, ProductCardSkeleton } from '@/components/marketplace/ProductCard'
import { ServiceCard } from '@/components/marketplace/ServiceCard'
import { ShopCard } from '@/components/marketplace/ShopCard'
import { Container } from '@/components/ui/Container'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { SearchField } from '@/components/ui/SearchField'
import { MIN_SEARCH_LENGTH, useSearch } from '../hooks/useSearch'
import { POPULAR_SEARCHES } from '../lib/command-palette-context'
import { addRecentSearch } from '../lib/recent-searches'

const TABS = [
  { value: '', label: 'All' },
  { value: 'shops', label: 'Shops' },
  { value: 'products', label: 'Products' },
  { value: 'services', label: 'Services' },
] as const

type TabValue = (typeof TABS)[number]['value']

const PARAM_NAMES = { query: 'q', tab: 'type' } as const
/** Results per group: a preview on "All", the full set on a single tab. */
const LIMIT = 24
const PREVIEW = 4

const isTab = (value: string): value is TabValue => TABS.some((tab) => tab.value === value)

export function SearchPage() {
  const { values, setValue } = useSearchParamsState(PARAM_NAMES)
  const query = values.query.trim()
  const tab: TabValue = isTab(values.tab) ? values.tab : ''
  const { data, isPending, isError, refetch, isPlaceholderData } = useSearch(query, LIMIT)
  const hasQuery = query.length >= MIN_SEARCH_LENGTH

  useDocumentTitle(hasQuery ? `Search: ${query}` : 'Search')

  const counts = {
    '': (data?.shops.total ?? 0) + (data?.products.total ?? 0) + (data?.services.total ?? 0),
    shops: data?.shops.total ?? 0,
    products: data?.products.total ?? 0,
    services: data?.services.total ?? 0,
  }

  const search = (value: string) => {
    addRecentSearch(value)
    setValue('query', value)
  }

  const show = (group: Exclude<TabValue, ''>) => (tab === '' || tab === group) && counts[group] > 0
  const limitFor = tab === '' ? PREVIEW : LIMIT
  const catalogueLink = (path: string) => `${path}?q=${encodeURIComponent(query)}`

  return (
    <>
      <section className="bg-beige">
        <Container className="py-12 sm:py-14">
          <p className="text-sm font-semibold tracking-wide text-brown uppercase">Search</p>
          <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">
            {hasQuery ? (
              <>
                Results for <span className="text-turquoise-700">“{query}”</span>
              </>
            ) : (
              'What are you looking for?'
            )}
          </h1>
          <SearchField
            className="mt-8 max-w-2xl"
            label="Search the marketplace"
            placeholder="Search shops, products and services…"
            value={values.query}
            onChange={search}
          />
          {!hasQuery && (
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="text-sm text-muted">Popular:</span>
              {POPULAR_SEARCHES.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => search(term)}
                  className="rounded-full bg-white px-3 py-1.5 text-sm font-medium text-ink ring-1 ring-line hover:text-navy hover:ring-navy/30"
                >
                  {term}
                </button>
              ))}
            </div>
          )}
        </Container>
      </section>

      {hasQuery && (
        <div className="sticky top-18 z-30 border-b border-line bg-beige-50/95 backdrop-blur">
          <Container>
            <div role="tablist" aria-label="Result type" className="flex gap-1 overflow-x-auto">
              {TABS.map((item) => {
                const isActive = tab === item.value
                return (
                  <button
                    key={item.value}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setValue('tab', item.value)}
                    className={cn(
                      'inline-flex h-13 items-center gap-2 border-b-2 px-3 text-sm font-semibold whitespace-nowrap transition-colors sm:px-4',
                      isActive ? 'border-turquoise text-navy' : 'border-transparent text-muted hover:text-navy',
                    )}
                  >
                    {item.label}
                    {data && <span className="rounded-full bg-navy/5 px-2 py-0.5 text-xs text-muted">{counts[item.value]}</span>}
                  </button>
                )
              })}
            </div>
          </Container>
        </div>
      )}

      <Container className={cn('py-10 transition-opacity sm:py-12', isPlaceholderData && 'opacity-60')}>
        {!hasQuery ? (
          <EmptyState
            icon={Search}
            title="Search the whole marketplace"
            description="Shops, products and bookable services in one place. Tip: press / anywhere to search."
          />
        ) : isError ? (
          <ErrorState onRetry={() => void refetch()} />
        ) : isPending ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4" aria-busy="true" aria-label="Loading">
            {Array.from({ length: 8 }, (_, index) => (
              <ProductCardSkeleton key={index} />
            ))}
          </div>
        ) : counts[''] === 0 ? (
          <EmptyState
            icon={SearchX}
            title={`No results for “${query}”`}
            description="Check the spelling or try a broader word — for example a craft, a city or a shop name."
            action={
              <Link to={ROUTES.categories} className="font-semibold text-turquoise-700 hover:underline">
                Browse categories instead
              </Link>
            }
          />
        ) : (
          <div className="space-y-16">
            {show('shops') && data && (
              <ResultGroup
                title="Shops"
                total={counts.shops}
                more={tab === '' && counts.shops > PREVIEW ? catalogueLink(ROUTES.shops) : undefined}
              >
                <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {data.shops.items.slice(0, limitFor).map((shop) => (
                    <li key={shop.id}>
                      <ShopCard shop={shop} />
                    </li>
                  ))}
                </ul>
              </ResultGroup>
            )}
            {show('products') && data && (
              <ResultGroup
                title="Products"
                total={counts.products}
                more={tab === '' && counts.products > PREVIEW ? catalogueLink(ROUTES.products) : undefined}
              >
                <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
                  {data.products.items.slice(0, limitFor).map((product) => (
                    <li key={product.id}>
                      <ProductCard product={product} />
                    </li>
                  ))}
                </ul>
              </ResultGroup>
            )}
            {show('services') && data && (
              <ResultGroup
                title="Services"
                total={counts.services}
                more={tab === '' && counts.services > PREVIEW ? catalogueLink(ROUTES.services) : undefined}
              >
                <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {data.services.items.slice(0, limitFor).map((service) => (
                    <li key={service.id}>
                      <ServiceCard service={service} />
                    </li>
                  ))}
                </ul>
              </ResultGroup>
            )}
            {tab !== '' && counts[tab] === 0 && (
              <EmptyState icon={SearchX} title={`No ${tab} match “${query}”`} description="Try the All tab to see other results." />
            )}
          </div>
        )}
      </Container>
    </>
  )
}

function ResultGroup({ title, total, more, children }: { title: string; total: number; more?: string; children: ReactNode }) {
  return (
    <section aria-label={title}>
      <div className="mb-6 flex items-end justify-between gap-4">
        <h2 className="text-2xl font-semibold sm:text-3xl">
          {title} <span className="font-sans text-base font-medium text-muted">({total})</span>
        </h2>
        {more && (
          <Link
            to={more}
            className="group inline-flex items-center gap-1.5 text-sm font-semibold text-turquoise-700 hover:text-navy"
          >
            See all {total}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        )}
      </div>
      {children}
    </section>
  )
}
