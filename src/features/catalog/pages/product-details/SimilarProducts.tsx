import type { Product } from '@/types/marketplace'
import { ProductCard, ProductCardSkeleton } from '@/components/marketplace/ProductCard'
import { AsyncGrid } from '@/components/ui/AsyncGrid'
import { Container } from '@/components/ui/Container'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { useProducts } from '../../hooks/useProducts'

const MAX_SIMILAR = 4

/** Other products in the same category. Hidden while loading and when there are none. */
export function SimilarProducts({ product }: { product: Product }) {
  // Fetch one extra in case the current product is part of the results.
  const { data, isPending, isError, refetch } = useProducts({ category: product.category.slug, pageSize: MAX_SIMILAR + 1 })
  const similar = data?.items.filter((item) => item.id !== product.id).slice(0, MAX_SIMILAR)

  if (isPending || (!isError && !similar?.length)) return null

  return (
    <section aria-labelledby="similar-products-title" className="border-t border-line bg-white py-16">
      <Container>
        <SectionHeader
          id="similar-products-title"
          eyebrow={product.category.name}
          title="You may also like"
          action={{ to: `/products?category=${encodeURIComponent(product.category.slug)}`, label: `More in ${product.category.name}` }}
        />
        <AsyncGrid
          className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4"
          items={similar}
          isPending={false}
          isError={isError}
          onRetry={() => void refetch()}
          getKey={(item) => item.id}
          renderItem={(item) => <ProductCard product={item} />}
          skeleton={<ProductCardSkeleton />}
          emptyMessage="No similar products yet."
        />
      </Container>
    </section>
  )
}
