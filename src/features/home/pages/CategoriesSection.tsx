import { ROUTES } from '@/config/routes'
import { useCategories } from '@/features/catalog/hooks/useCategories'
import { CategoryCard, CategoryCardSkeleton } from '@/components/marketplace/CategoryCard'
import { AsyncGrid } from '@/components/ui/AsyncGrid'
import { Container } from '@/components/ui/Container'
import { SectionHeader } from '@/components/ui/SectionHeader'

export function CategoriesSection() {
  const { data, isPending, isError, refetch } = useCategories()

  return (
    <section aria-labelledby="categories-title" className="py-16 sm:py-20">
      <Container>
        <SectionHeader
          id="categories-title"
          eyebrow="Categories"
          title="Explore by category"
          description="From hand-felted chechias to fresh tabouna bread — find exactly what you are looking for."
          action={{ to: ROUTES.categories, label: 'All categories' }}
        />
        <AsyncGrid
          className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-6"
          items={data}
          isPending={isPending}
          isError={isError}
          onRetry={() => void refetch()}
          getKey={(category) => category.id}
          renderItem={(category) => <CategoryCard category={category} />}
          skeleton={<CategoryCardSkeleton />}
          skeletonCount={6}
          emptyMessage="No categories available yet."
        />
      </Container>
    </section>
  )
}
