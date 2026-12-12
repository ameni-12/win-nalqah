import { ArrowRight, BadgeCheck, MapPin, Store } from 'lucide-react'
import { Link } from 'react-router-dom'
import { paths } from '@/config/routes'
import { formatLocation } from '@/lib/format'
import type { Shop } from '@/types/marketplace'
import { FavoriteButton } from '@/features/favorites/components/FavoriteButton'
import { MediaImage } from '@/components/ui/MediaImage'
import { ShopAvatar } from './ShopAvatar'

interface ShopCardProps {
  shop: Shop
  /** Heading level of the shop name; use `h2` on pages whose cards directly follow the page h1. */
  headingLevel?: 'h2' | 'h3'
}

export function ShopCard({ shop, headingLevel: Heading = 'h3' }: ShopCardProps) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-lg border border-line bg-white card-lift hover:shadow-card">
      <div className="relative">
        <div className="overflow-hidden">
          <MediaImage
            src={shop.imageUrl}
            alt=""
            fallbackIcon={Store}
            className="aspect-[16/10] w-full transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </div>
        <ShopAvatar name={shop.name} logoUrl={shop.logoUrl} className="absolute -bottom-6 left-5" />
        <FavoriteButton kind="shop" id={shop.id} name={shop.name} className="absolute top-3 right-3" />
      </div>

      <div className="flex flex-1 flex-col px-5 pt-9 pb-5">
        <p className="text-xs font-semibold tracking-wide text-brown uppercase">{shop.category.name}</p>
        <Heading className="mt-1.5 flex items-center gap-1.5 text-xl font-semibold">
          {shop.name}
          {shop.isVerified && (
            <BadgeCheck className="size-5 shrink-0 text-turquoise-700" aria-label="Verified shop" role="img" />
          )}
        </Heading>
        <p className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-ink">
          <MapPin className="size-4 text-turquoise-700" aria-hidden="true" />
          {formatLocation(shop.location)}
        </p>
        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted">{shop.description}</p>

        <Link
          to={paths.shop(shop.id)}
          aria-label={`View shop: ${shop.name}`}
          className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold text-navy after:absolute after:inset-0 group-hover:text-turquoise-700"
        >
          View shop
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  )
}

export function ShopCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-lg border border-line bg-white">
      <div className="aspect-[16/10] animate-pulse bg-beige-200/60" />
      <div className="space-y-3 px-5 pt-9 pb-5">
        <div className="h-3 w-1/3 animate-pulse rounded bg-beige-200/60" />
        <div className="h-5 w-2/3 animate-pulse rounded bg-beige-200/60" />
        <div className="h-3 w-full animate-pulse rounded bg-beige-200/60" />
        <div className="h-3 w-1/4 animate-pulse rounded bg-beige-200/60" />
      </div>
    </div>
  )
}
