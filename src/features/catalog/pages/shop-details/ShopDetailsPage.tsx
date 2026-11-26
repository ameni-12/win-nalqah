import { useEffect } from 'react'
import { Store } from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { ROUTES } from '@/config/routes'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useProducts } from '@/features/catalog/hooks/useProducts'
import { useServices } from '@/features/catalog/hooks/useServices'
import { useShop } from '@/features/catalog/hooks/useShops'
import type { Shop } from '@/types/marketplace'
import { buttonStyles } from '@/components/ui/button-styles'
import { Container } from '@/components/ui/Container'
import { ErrorState } from '@/components/ui/ErrorState'
import { ShopAbout } from './ShopAbout'
import { ShopOverview } from './ShopOverview'
import { ShopProducts } from './ShopProducts'
import { ShopProfileHeader } from './ShopProfileHeader'
import { ShopServices } from './ShopServices'
import { ShopSectionNav } from './ShopSectionNav'
import { SimilarShops } from './SimilarShops'

export function ShopDetailsPage() {
  const { shopId = '' } = useParams()
  const { data: shop, isPending, isError, refetch } = useShop(shopId)

  useDocumentTitle(isPending ? undefined : (shop?.name ?? 'Shop not found'))

  if (isPending) return <ShopDetailsSkeleton />

  if (isError) {
    return (
      <Container className="py-16">
        <ErrorState message="We couldn’t load this shop. Please try again." onRetry={() => void refetch()} />
      </Container>
    )
  }

  if (!shop) return <ShopNotFound />

  // Keyed by id so section state resets when navigating between shops (e.g. via similar shops).
  return <ShopProfile key={shop.id} shop={shop} />
}

function ShopProfile({ shop }: { shop: Shop }) {
  const products = useProducts({ shopId: shop.id })
  const services = useServices({ shopId: shop.id })
  const { hash } = useLocation()
  const serviceCount = services.data?.total ?? 0
  // Service-only shops: drop the empty Products section instead of showing "no products".
  const hideProducts = products.data?.total === 0 && serviceCount > 0

  // Honour deep links such as /shops/:id#about once the sections exist.
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' })
    // Only on first render of this shop.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <>
      <ShopProfileHeader shop={shop} />
      <ShopSectionNav
        productCount={products.data?.total}
        serviceCount={services.data?.total}
        hideProducts={hideProducts}
      />
      <Container className="space-y-16 py-12 sm:space-y-20 sm:py-16">
        <ShopOverview shop={shop} productCount={products.data?.total} serviceCount={services.data?.total} />
        {!hideProducts && (
          <ShopProducts
            shopName={shop.name}
            products={products.data?.items}
            isPending={products.isPending}
            isError={products.isError}
            onRetry={() => void products.refetch()}
          />
        )}
        {services.data?.items.length ? <ShopServices shopName={shop.name} services={services.data.items} /> : null}
        <ShopAbout shop={shop} />
      </Container>
      <SimilarShops shop={shop} />
    </>
  )
}

function ShopNotFound() {
  return (
    <Container className="flex flex-col items-center py-28 text-center">
      <span className="flex size-16 items-center justify-center rounded-full bg-beige text-brown">
        <Store className="size-7" aria-hidden="true" />
      </span>
      <h1 className="mt-6 text-3xl font-semibold sm:text-4xl">Shop not found</h1>
      <p className="mt-3 max-w-md text-muted">
        This shop doesn’t exist or is no longer listed on Win Nal9ah. It may have moved or closed.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to={ROUTES.shops} className={buttonStyles({ variant: 'secondary' })}>
          Browse all shops
        </Link>
        <Link to={ROUTES.home} className={buttonStyles({ variant: 'outline' })}>
          Back to home
        </Link>
      </div>
    </Container>
  )
}

function ShopDetailsSkeleton() {
  const block = 'animate-pulse rounded bg-beige-200/60'
  return (
    <Container className="py-6" aria-busy="true" aria-label="Loading shop">
      <div className={`h-4 w-48 ${block}`} />
      <div className={`mt-5 aspect-[16/9] w-full rounded-lg sm:aspect-[21/8] ${block}`} />
      <div className="px-1 sm:px-6">
        <div className={`-mt-10 size-20 rounded-lg sm:-mt-12 sm:size-24 ${block}`} />
        <div className={`mt-6 h-4 w-28 ${block}`} />
        <div className={`mt-3 h-10 w-72 max-w-full ${block}`} />
        <div className={`mt-4 h-4 w-96 max-w-full ${block}`} />
      </div>
    </Container>
  )
}
