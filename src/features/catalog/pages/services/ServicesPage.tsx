import { SearchX, X } from 'lucide-react'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { cn } from '@/lib/cn'
import { CategoryChips } from '@/components/marketplace/CategoryChips'
import { ServiceCard, ServiceCardSkeleton } from '@/components/marketplace/ServiceCard'
import { AsyncGrid } from '@/components/ui/AsyncGrid'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { EmptyState } from '@/components/ui/EmptyState'
import { SearchField } from '@/components/ui/SearchField'
import { SelectField } from '@/components/ui/SelectField'
import { useServiceFilters } from '../../hooks/useServiceFilters'
import { useInfiniteServices } from '../../hooks/useServices'
import { isServiceSort, SERVICE_SORT_OPTIONS } from '../../lib/service-query'

const PAGE_SIZE = 6

export function ServicesPage() {
  useDocumentTitle('Services')
  const { filters, query, setFilter, clearFilters, hasActiveFilters } = useServiceFilters()
  const { data, isPending, isError, refetch, isPlaceholderData, hasNextPage, fetchNextPage, isFetchingNextPage } =
    useInfiniteServices({ ...query, pageSize: PAGE_SIZE })

  const services = data?.pages.flatMap((page) => page.items)
  const total = data?.pages[0]?.total ?? 0

  return (
    <>
      <section className="relative overflow-hidden bg-navy text-beige">
        <div
          aria-hidden="true"
          className="absolute -top-24 -right-24 size-96 rounded-full bg-turquoise/20 blur-3xl motion-safe:animate-pulse"
        />
        <div aria-hidden="true" className="absolute -bottom-32 left-1/3 size-80 rounded-full bg-amber/15 blur-3xl" />
        <Container className="relative py-12 sm:py-16">
          <p className="text-sm font-semibold tracking-wide text-amber uppercase">Services</p>
          <h1 className="mt-2 text-4xl font-semibold text-white sm:text-5xl">Book local know-how</h1>
          <p className="mt-4 max-w-2xl text-lg text-beige/80">
            Tailors, henna artists, workshops and repairs near you — see real opening slots and reserve in a few taps.
          </p>
          <SearchField
            className="mt-8 max-w-2xl"
            label="Search services"
            placeholder="Search alterations, henna, workshops…"
            value={filters.search}
            onChange={(value) => setFilter('search', value)}
          />
        </Container>
      </section>

      <Container className="py-10 sm:py-12">
        <div className="space-y-5">
          <CategoryChips value={filters.category} onChange={(slug) => setFilter('category', slug)} />
          <div className="flex flex-wrap items-end gap-3">
            <SelectField
              label="Sort by"
              className="min-w-0 flex-1 sm:w-52 sm:flex-none"
              options={SERVICE_SORT_OPTIONS}
              value={filters.sort}
              onChange={(event) => {
                if (isServiceSort(event.target.value)) setFilter('sort', event.target.value)
              }}
            />
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex h-11 items-center gap-1.5 rounded-md px-3 text-sm font-semibold text-brown hover:bg-brown/5"
              >
                <X className="size-4" aria-hidden="true" />
                Clear filters
              </button>
            )}
          </div>
        </div>

        <div className="mt-8 border-t border-line pt-6">
          <p className="text-sm text-muted" role="status" aria-live="polite">
            {isPending ? (
              'Loading services…'
            ) : (
              <>
                <span className="font-semibold text-navy">{total}</span> {total === 1 ? 'service' : 'services'} found
              </>
            )}
          </p>

          <div className={cn('mt-6 transition-opacity', isPlaceholderData && 'opacity-60')}>
            <AsyncGrid
              className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
              items={services}
              isPending={isPending}
              isError={isError}
              onRetry={() => void refetch()}
              getKey={(service) => service.id}
              renderItem={(service) => <ServiceCard service={service} />}
              skeleton={<ServiceCardSkeleton />}
              skeletonCount={PAGE_SIZE}
              emptyMessage="No services match your filters."
              emptyState={
                <EmptyState
                  icon={SearchX}
                  title="No services match your search"
                  description="Try another keyword or browse all categories."
                  action={
                    hasActiveFilters && (
                      <Button variant="secondary" onClick={clearFilters}>
                        Clear all filters
                      </Button>
                    )
                  }
                />
              }
            />
          </div>

          {hasNextPage && (
            <div className="mt-12 flex flex-col items-center gap-3">
              <p className="text-sm text-muted">
                Showing {services?.length ?? 0} of {total} services
              </p>
              <Button variant="outline" onClick={() => void fetchNextPage()} disabled={isFetchingNextPage}>
                {isFetchingNextPage ? 'Loading…' : 'Load more services'}
              </Button>
            </div>
          )}
        </div>
      </Container>
    </>
  )
}
