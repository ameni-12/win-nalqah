import { SearchX } from 'lucide-react'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { cn } from '@/lib/cn'
import { ProductCard, ProductCardSkeleton } from '@/components/marketplace/ProductCard'
import { AsyncGrid } from '@/components/ui/AsyncGrid'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { EmptyState } from '@/components/ui/EmptyState'
import { SearchField } from '@/components/ui/SearchField'
import { useProductFilters } from '../../hooks/useProductFilters'
import { useInfiniteProducts } from '../../hooks/useProducts'
import { ProductFiltersPanel } from './ProductFiltersPanel'

const PAGE_SIZE = 8

export function ProductsPage() {
  useDocumentTitle('Products')
  const { filters, query, setFilter, clearFilters, hasActiveFilters } = useProductFilters()
  const { data, isPending, isError, refetch, isPlaceholderData, hasNextPage, fetchNextPage, isFetchingNextPage } =
    useInfiniteProducts({ ...query, pageSize: PAGE_SIZE })

  const products = data?.pages.flatMap((page) => page.items)
  const total = data?.pages[0]?.total ?? 0

  return (
    <>
      <section className="bg-beige">
        <Container className="py-12 sm:py-16">
          <p className="text-sm font-semibold tracking-wide text-brown uppercase">Products</p>
          <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Made and sold locally</h1>
          <p className="mt-4 max-w-2xl text-lg text-muted">
            Ceramics, food, fashion and home goods from Tunisian shops and artisans — compare prices and options across
            the marketplace.
          </p>
          <SearchField
            className="mt-8 max-w-2xl"
            label="Search products"
            placeholder="Search products or shops…"
            value={filters.search}
            onChange={(value) => setFilter('search', value)}
          />
        </Container>
      </section>

      <Container className="py-10 sm:py-12">
        <ProductFiltersPanel
          filters={filters}
          onChange={setFilter}
          onClear={clearFilters}
          hasActiveFilters={hasActiveFilters}
        />

        <div className="mt-8 border-t border-line pt-6">
          <p className="text-sm text-muted" role="status" aria-live="polite">
            {isPending ? (
              'Loading products…'
            ) : (
              <>
                <span className="font-semibold text-navy">{total}</span> {total === 1 ? 'product' : 'products'} found
              </>
            )}
          </p>

          <div className={cn('mt-6 transition-opacity', isPlaceholderData && 'opacity-60')}>
            <AsyncGrid
              className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4"
              items={products}
              isPending={isPending}
              isError={isError}
              onRetry={() => void refetch()}
              getKey={(product) => product.id}
              renderItem={(product) => <ProductCard product={product} />}
              skeleton={<ProductCardSkeleton />}
              skeletonCount={PAGE_SIZE}
              emptyMessage="No products match your filters."
              emptyState={
                <EmptyState
                  icon={SearchX}
                  title="No products match your search"
                  description="Try another keyword, widen the price range or include unavailable items."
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
                Showing {products?.length ?? 0} of {total} products
              </p>
              <Button variant="outline" onClick={() => void fetchNextPage()} disabled={isFetchingNextPage}>
                {isFetchingNextPage ? 'Loading…' : 'Load more products'}
              </Button>
            </div>
          )}
        </div>
      </Container>
    </>
  )
}
