import { paths } from '@/config/routes'
import { useShops } from '@/features/catalog/hooks/useShops'
import type { Shop } from '@/types/marketplace'
import { ShopCard, ShopCardSkeleton } from '@/components/marketplace/ShopCard'
import { AsyncGrid } from '@/components/ui/AsyncGrid'
import { Container } from '@/components/ui/Container'
import { SectionHeader } from '@/components/ui/SectionHeader'

const MAX_SIMILAR = 3

/** Other shops in the same category. Hidden when there are none. */
export function SimilarShops({ shop }: { shop: Shop }) {
  // Fetch one extra in case the current shop is part of the results.
  const { data, isPending, isError, refetch } = useShops({ category: shop.category.slug, pageSize: MAX_SIMILAR + 1 })
  const similar = data?.items.filter((item) => item.id !== shop.id).slice(0, MAX_SIMILAR)

  // Stay hidden until we know there is something to show, so the section never pops in and out.
  if (isPending || (!isError && !similar?.length)) return null

  return (
    <section aria-labelledby="similar-title" className="border-t border-line bg-white py-16">
      <Container>
        <SectionHeader
          id="similar-title"
          eyebrow={shop.category.name}
          title="Similar shops"
          action={{ to: paths.shopsByCategory(shop.category.slug), label: `More ${shop.category.name.toLowerCase()} shops` }}
        />
        <AsyncGrid
          className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          items={similar}
          isPending={isPending}
          isError={isError}
          onRetry={() => void refetch()}
          getKey={(item) => item.id}
          renderItem={(item) => <ShopCard shop={item} />}
          skeleton={<ShopCardSkeleton />}
          skeletonCount={MAX_SIMILAR}
          emptyMessage="No similar shops yet."
        />
      </Container>
    </section>
  )
}
