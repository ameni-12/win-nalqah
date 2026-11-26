import { ROUTES } from '@/config/routes'
import { useShops } from '@/features/catalog/hooks/useShops'
import { ShopCard, ShopCardSkeleton } from '@/components/marketplace/ShopCard'
import { AsyncGrid } from '@/components/ui/AsyncGrid'
import { Container } from '@/components/ui/Container'
import { SectionHeader } from '@/components/ui/SectionHeader'

export function FeaturedShopsSection() {
  const { data, isPending, isError, refetch } = useShops({ featured: true, pageSize: 4 })

  return (
    <section aria-labelledby="shops-title" className="border-y border-line bg-white py-16 sm:py-20">
      <Container>
        <SectionHeader
          id="shops-title"
          eyebrow="Featured shops"
          title="Discover local shops"
          description="Family workshops, bakeries and boutiques run by the people who know their craft best."
          action={{ to: ROUTES.shops, label: 'View all shops' }}
        />
        <AsyncGrid
          className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
          items={data?.items}
          isPending={isPending}
          isError={isError}
          onRetry={() => void refetch()}
          getKey={(shop) => shop.id}
          renderItem={(shop) => <ShopCard shop={shop} />}
          skeleton={<ShopCardSkeleton />}
          emptyMessage="No featured shops yet."
        />
      </Container>
    </section>
  )
}
