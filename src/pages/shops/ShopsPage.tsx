import { SearchX } from 'lucide-react'
import { useShopFilters } from '@/hooks/useShopFilters'
import { useInfiniteShops } from '@/hooks/useShops'
import { cn } from '@/lib/cn'
import { ShopCard, ShopCardSkeleton } from '@/components/marketplace/ShopCard'
import { AsyncGrid } from '@/components/ui/AsyncGrid'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { SearchField } from '@/components/ui/SearchField'
import { ShopFiltersPanel } from './ShopFiltersPanel'

const PAGE_SIZE = 6

export function ShopsPage() {
  const { filters, setFilter, clearFilters, hasActiveFilters } = useShopFilters()
  const { data, isPending, isError, refetch, isPlaceholderData, hasNextPage, fetchNextPage, isFetchingNextPage } =
    useInfiniteShops({ ...filters, pageSize: PAGE_SIZE })

  const shops = data?.pages.flatMap((page) => page.items)
  const total = data?.pages[0]?.total ?? 0

  return (
    <>
      <section className="bg-beige">
        <Container className="py-12 sm:py-16">
          <p className="text-sm font-semibold tracking-wide text-brown uppercase">Shops</p>
          <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Discover local shops</h1>
          <p className="mt-4 max-w-2xl text-lg text-muted">
            Browse artisans, family businesses and service providers across Tunisia — filter by what you need and where
            you are.
          </p>
          <SearchField
            className="mt-8 max-w-2xl"
            label="Search shops"
            placeholder="Search by shop name or what they offer…"
            value={filters.search}
            onChange={(value) => setFilter('search', value)}
          />
        </Container>
      </section>

      <Container className="py-10 sm:py-12">
        <ShopFiltersPanel
          filters={filters}
          onChange={setFilter}
          onClear={clearFilters}
          hasActiveFilters={hasActiveFilters}
        />

        <div className="mt-8 border-t border-line pt-6">
          <p className="text-sm text-muted" role="status" aria-live="polite">
            {isPending ? (
              'Loading shops…'
            ) : (
              <>
                <span className="font-semibold text-navy">{total}</span> {total === 1 ? 'shop' : 'shops'} found
              </>
            )}
          </p>

          <div className={cn('mt-6 transition-opacity', isPlaceholderData && 'opacity-60')}>
            <AsyncGrid
              className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
              items={shops}
              isPending={isPending}
              isError={isError}
              onRetry={() => void refetch()}
              getKey={(shop) => shop.id}
              renderItem={(shop) => <ShopCard shop={shop} />}
              skeleton={<ShopCardSkeleton />}
              skeletonCount={PAGE_SIZE}
              emptyMessage="No shops match your filters."
              emptyState={<NoResults onClear={clearFilters} canClear={hasActiveFilters} />}
            />
          </div>

          {hasNextPage && (
            <div className="mt-12 flex flex-col items-center gap-3">
              <p className="text-sm text-muted">
                Showing {shops?.length ?? 0} of {total} shops
              </p>
              <Button variant="outline" onClick={() => void fetchNextPage()} disabled={isFetchingNextPage}>
                {isFetchingNextPage ? 'Loading…' : 'Load more shops'}
              </Button>
            </div>
          )}
        </div>
      </Container>
    </>
  )
}

function NoResults({ onClear, canClear }: { onClear: () => void; canClear: boolean }) {
  return (
    <div className="flex flex-col items-center rounded-lg border border-dashed border-line bg-white px-6 py-16 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-beige text-brown">
        <SearchX className="size-6" aria-hidden="true" />
      </span>
      <h2 className="mt-5 text-2xl font-semibold">No shops match your search</h2>
      <p className="mt-2 max-w-md text-muted">
        Try a different keyword, choose another city or browse all categories.
      </p>
      {canClear && (
        <Button variant="secondary" className="mt-6" onClick={onClear}>
          Clear all filters
        </Button>
      )}
    </div>
  )
}
