import { ArrowLeft, BadgeCheck, MapPin, Store } from 'lucide-react'
import { Link } from 'react-router-dom'
import { paths, ROUTES } from '@/config/routes'
import { formatLocation } from '@/lib/format'
import type { Shop } from '@/types/marketplace'
import { ShopAvatar } from '@/components/marketplace/ShopAvatar'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { Container } from '@/components/ui/Container'
import { FavoriteButton } from '@/features/favorites/components/FavoriteButton'
import { MediaImage } from '@/components/ui/MediaImage'
import { ShopContactActions } from './ShopContactLinks'

export function ShopProfileHeader({ shop }: { shop: Shop }) {
  return (
    <header className="bg-beige-50">
      <Container className="flex flex-col-reverse gap-3 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <Breadcrumbs items={[{ label: 'Home', to: ROUTES.home }, { label: 'Shops', to: ROUTES.shops }, { label: shop.name }]} />
        <Link
          to={ROUTES.shops}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy hover:text-turquoise-700"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to shops
        </Link>
      </Container>

      <Container className="mt-5">
        <div className="relative overflow-hidden rounded-lg">
          <FavoriteButton kind="shop" id={shop.id} name={shop.name} className="absolute top-4 right-4 size-11" />
          <MediaImage
            src={shop.imageUrl}
            alt={`${shop.name} — shop photo`}
            fallbackIcon={Store}
            priority
            className="aspect-[16/9] w-full sm:aspect-[21/8]"
          />
        </div>
      </Container>

      <Container>
        <div className="grid gap-6 px-1 pb-8 sm:px-6 lg:grid-cols-[1fr_auto] lg:items-end lg:gap-10">
          <div>
            <ShopAvatar name={shop.name} logoUrl={shop.logoUrl} size="lg" className="-mt-10 sm:-mt-12" />
            <Link
              to={paths.shopsByCategory(shop.category.slug)}
              className="mt-5 inline-block text-sm font-semibold tracking-wide text-brown uppercase hover:underline"
            >
              {shop.category.name}
            </Link>
            <h1 className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 text-4xl font-semibold sm:text-5xl">
              {shop.name}
              {shop.isVerified && (
                <span className="inline-flex items-center gap-1 rounded-full bg-turquoise-50 px-3 py-1 font-sans text-sm font-semibold tracking-normal text-turquoise-700">
                  <BadgeCheck className="size-4" aria-hidden="true" />
                  Verified
                </span>
              )}
            </h1>
            <p className="mt-3 flex items-center gap-1.5 font-medium text-ink">
              <MapPin className="size-4 text-turquoise-700" aria-hidden="true" />
              {formatLocation(shop.location)}
            </p>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{shop.description}</p>
          </div>
          <ShopContactActions shop={shop} />
        </div>
      </Container>
    </header>
  )
}
