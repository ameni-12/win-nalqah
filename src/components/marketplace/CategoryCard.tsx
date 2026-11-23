import { Link } from 'react-router-dom'
import { paths } from '@/config/routes'
import type { Category } from '@/types/marketplace'
import { categoryIcons } from './category-icons'

export function CategoryCard({ category }: { category: Category }) {
  const Icon = categoryIcons[category.icon]

  return (
    <Link
      to={paths.shopsByCategory(category.slug)}
      className="group flex h-full flex-col gap-4 rounded-lg border border-line bg-white p-5 transition-colors hover:border-navy/30"
    >
      <span className="flex size-11 items-center justify-center rounded-md bg-turquoise-50 text-turquoise-700 transition-colors group-hover:bg-navy group-hover:text-amber">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <span>
        <span className="block font-semibold text-navy">{category.name}</span>
        <span className="mt-1 block text-sm leading-snug text-muted">{category.description}</span>
      </span>
    </Link>
  )
}

export function CategoryCardSkeleton() {
  return <div className="h-40 animate-pulse rounded-lg bg-beige-200/60" />
}
