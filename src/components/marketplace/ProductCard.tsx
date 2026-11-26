import { Package } from 'lucide-react'
import { Link } from 'react-router-dom'
import { paths } from '@/config/routes'
import { cn } from '@/lib/cn'
import { formatPrice } from '@/lib/format'
import type { Product } from '@/types/marketplace'
import { getProductAvailability } from '@/features/catalog/lib/product-availability'
import { FavoriteButton } from '@/features/favorites/components/FavoriteButton'
import { MediaImage } from '@/components/ui/MediaImage'
import { availabilityStyles } from './availability'

interface ProductCardProps {
  product: Product
  /** Hide the "by <shop>" line, e.g. on the shop's own page. */
  showShop?: boolean
  showDescription?: boolean
}

export function ProductCard({ product, showShop = true, showDescription = false }: ProductCardProps) {
  const status = getProductAvailability(product)
  const availability = availabilityStyles[status]
  const isUnavailable = status === 'out_of_stock'

  return (
    <article className="group relative flex h-full flex-col">
      <div className="relative overflow-hidden rounded-lg bg-beige-200">
        <MediaImage
          src={product.images[0]}
          alt={product.name}
          fallbackIcon={Package}
          className={cn(
            'aspect-square w-full transition-transform duration-500 group-hover:scale-[1.04]',
            isUnavailable && 'opacity-60 grayscale-[40%]',
          )}
        />
        <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-md bg-white px-2 py-1 text-xs font-semibold text-ink shadow-sm">
          <span className={cn('size-2 rounded-full', availability.dotClassName)} aria-hidden="true" />
          {availability.label}
        </span>
        <FavoriteButton kind="product" id={product.id} name={product.name} className="absolute top-3 right-3" />
      </div>
      <div className="flex flex-1 flex-col pt-4">
        <p className="text-xs font-semibold tracking-wide text-brown uppercase">{product.category.name}</p>
        <h3 className="mt-1.5 font-sans text-base leading-snug font-semibold text-navy">
          <Link to={paths.product(product.id)} className="after:absolute after:inset-0 group-hover:underline">
            {product.name}
          </Link>
        </h3>
        {showShop && (
          <p className="mt-1 text-sm text-muted">
            by{' '}
            <Link
              to={paths.shop(product.shop.id)}
              className="relative z-10 font-medium text-ink hover:text-turquoise-700"
            >
              {product.shop.name}
            </Link>
          </p>
        )}
        {showDescription && <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">{product.description}</p>}
        <p className="mt-auto pt-3 text-lg font-semibold text-navy">
          {product.variants.length > 1 && <span className="text-sm font-medium text-muted">From </span>}
          {formatPrice(product.price)}
        </p>
      </div>
    </article>
  )
}

export function ProductCardSkeleton() {
  return (
    <div>
      <div className="aspect-square animate-pulse rounded-lg bg-beige-200/60" />
      <div className="mt-4 space-y-2.5">
        <div className="h-3 w-1/3 animate-pulse rounded bg-beige-200/60" />
        <div className="h-4 w-3/4 animate-pulse rounded bg-beige-200/60" />
        <div className="h-5 w-1/4 animate-pulse rounded bg-beige-200/60" />
      </div>
    </div>
  )
}
