import { ROUTES } from '@/config/routes'
import { useProducts } from '@/features/catalog/hooks/useProducts'
import { ProductCard, ProductCardSkeleton } from '@/components/marketplace/ProductCard'
import { AsyncGrid } from '@/components/ui/AsyncGrid'
import { Container } from '@/components/ui/Container'
import { SectionHeader } from '@/components/ui/SectionHeader'

export function PopularProductsSection() {
  const { data, isPending, isError, refetch } = useProducts({ sort: 'popular', pageSize: 8 })

  return (
    <section aria-labelledby="products-title" className="py-16 sm:py-20">
      <Container>
        <SectionHeader
          id="products-title"
          eyebrow="Products"
          title="Popular finds"
          description="Handmade pieces and local flavours that customers keep coming back for."
          action={{ to: ROUTES.products, label: 'View all products' }}
        />
        <AsyncGrid
          className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4"
          items={data?.items}
          isPending={isPending}
          isError={isError}
          onRetry={() => void refetch()}
          getKey={(product) => product.id}
          renderItem={(product) => <ProductCard product={product} />}
          skeleton={<ProductCardSkeleton />}
          skeletonCount={8}
          emptyMessage="No products to show yet."
        />
      </Container>
    </section>
  )
}
