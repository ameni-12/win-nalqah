import { ArrowUpRight, CalendarClock, ShoppingBag, Store } from 'lucide-react'
import { Link } from 'react-router-dom'
import { paths, ROUTES } from '@/config/routes'
import { useCategoryOverview } from '@/features/catalog/hooks/useCategories'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { cn } from '@/lib/cn'
import type { CategoryOverview } from '@/types/marketplace'
import { categoryIcons } from '@/components/marketplace/category-icons'
import { Container } from '@/components/ui/Container'
import { ErrorState } from '@/components/ui/ErrorState'

/** Bento layout: the first tiles are larger on wide screens. */
const TILE_LAYOUT = ['lg:col-span-2 lg:row-span-2', 'lg:col-span-2', '', '', 'lg:col-span-2', 'lg:col-span-2']

export function CategoriesPage() {
  useDocumentTitle('Categories')
  const { data: categories, isPending, isError, refetch } = useCategoryOverview()

  const totals = categories?.reduce(
    (sum, category) => ({
      shops: sum.shops + category.counts.shops,
      products: sum.products + category.counts.products,
      services: sum.services + category.counts.services,
    }),
    { shops: 0, products: 0, services: 0 },
  )

  return (
    <>
      <section className="bg-beige">
        <Container className="py-12 sm:py-16">
          <p className="text-sm font-semibold tracking-wide text-brown uppercase">Categories</p>
          <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Explore by craft and need</h1>
          <p className="mt-4 max-w-2xl text-lg text-muted">
            From Nabeul ceramics to Gabès henna — pick a category to see the shops, products and services behind it.
          </p>
          {totals && (
            <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
              {[
                { label: 'Shops', value: totals.shops },
                { label: 'Products', value: totals.products },
                { label: 'Services', value: totals.services },
              ].map((stat) => (
                <div key={stat.label}>
                  <dt className="text-xs font-semibold tracking-wide text-muted uppercase">{stat.label}</dt>
                  <dd className="font-display text-3xl font-semibold text-navy">{stat.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </Container>
      </section>

      <Container className="py-12 sm:py-16">
        {isError ? (
          <ErrorState onRetry={() => void refetch()} />
        ) : (
          <ul className="grid auto-rows-[15rem] gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-busy={isPending}>
            {isPending
              ? TILE_LAYOUT.map((layout, index) => (
                  <li key={index} className={cn('animate-pulse rounded-2xl bg-beige-200/60', layout)} />
                ))
              : categories.map((category, index) => (
                  <li key={category.id} className={cn(TILE_LAYOUT[index % TILE_LAYOUT.length])}>
                    <CategoryTile category={category} large={index === 0} />
                  </li>
                ))}
          </ul>
        )}
      </Container>
    </>
  )
}

function CategoryTile({ category, large }: { category: CategoryOverview; large: boolean }) {
  const Icon = categoryIcons[category.icon]
  const slug = encodeURIComponent(category.slug)
  const links = [
    { to: paths.shopsByCategory(category.slug), label: 'Shops', singular: 'shop', count: category.counts.shops, icon: Store },
    { to: `${ROUTES.products}?category=${slug}`, label: 'Products', singular: 'product', count: category.counts.products, icon: ShoppingBag },
    { to: `${ROUTES.services}?category=${slug}`, label: 'Services', singular: 'service', count: category.counts.services, icon: CalendarClock },
  ].filter((link) => link.count > 0)

  return (
    <article className="group relative isolate flex h-full flex-col justify-end overflow-hidden rounded-2xl bg-navy p-5 text-white sm:p-6">
      {category.imageUrl && (
        <img
          src={category.imageUrl}
          alt=""
          loading="lazy"
          className="absolute inset-0 -z-10 size-full object-cover opacity-70 transition-transform duration-700 group-hover:scale-105"
        />
      )}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-navy via-navy/60 to-navy/5" />

      <span className="absolute top-5 left-5 flex size-11 items-center justify-center rounded-xl bg-white/15 text-amber ring-1 ring-white/20 backdrop-blur-md sm:top-6 sm:left-6">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <ArrowUpRight
        className="absolute top-6 right-6 size-5 text-white/70 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
        aria-hidden="true"
      />

      <h2 className={cn('font-semibold text-white', large ? 'text-3xl sm:text-4xl' : 'text-2xl')}>
        <Link to={paths.shopsByCategory(category.slug)} className="after:absolute after:inset-0">
          {category.name}
        </Link>
      </h2>
      <p className={cn('mt-1 text-white/80', large ? 'max-w-md text-base' : 'text-sm')}>{category.description}</p>

      {links.length > 0 && (
        <ul className="relative z-10 mt-4 flex flex-wrap gap-2">
          {links.map((link) => (
            <li key={link.label}>
              <Link
                to={link.to}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-white/20 backdrop-blur-md transition-colors hover:bg-white hover:text-navy"
              >
                <link.icon className="size-3.5" aria-hidden="true" />
                {link.count} {link.count === 1 ? link.singular : link.label.toLowerCase()}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </article>
  )
}
