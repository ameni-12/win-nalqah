import { PackageSearch } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { paths, ROUTES } from '@/config/routes'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import type { Product } from '@/types/marketplace'
import { FavoriteButton } from '@/features/favorites/components/FavoriteButton'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { buttonStyles } from '@/components/ui/button-styles'
import { Container } from '@/components/ui/Container'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { useProduct } from '../../hooks/useProducts'
import { ProductGallery } from './ProductGallery'
import { ProductPurchasePanel } from './ProductPurchasePanel'
import { SimilarProducts } from './SimilarProducts'
import { SoldByCard } from './SoldByCard'

export function ProductDetailsPage() {
  const { productId = '' } = useParams()
  const { data: product, isPending, isError, refetch } = useProduct(productId)

  useDocumentTitle(isPending ? undefined : (product?.name ?? 'Product not found'))

  if (isPending) return <ProductDetailsSkeleton />

  if (isError) {
    return (
      <Container className="py-16">
        <ErrorState message="We couldn’t load this product. Please try again." onRetry={() => void refetch()} />
      </Container>
    )
  }

  if (!product) {
    return (
      <Container className="py-16">
        <EmptyState
          icon={PackageSearch}
          title="Product not found"
          description="This product doesn’t exist or is no longer listed on Win Nal9ah."
          action={
            <Link to={ROUTES.products} className={buttonStyles({ variant: 'secondary' })}>
              Browse all products
            </Link>
          }
        />
      </Container>
    )
  }

  // Keyed by id so the selected variant and gallery reset when navigating between products.
  return <ProductView key={product.id} product={product} />
}

function ProductView({ product }: { product: Product }) {
  const categoryLink = `${ROUTES.products}?category=${encodeURIComponent(product.category.slug)}`

  return (
    <>
      <Container className="pt-6 pb-16">
        <Breadcrumbs
          items={[
            { label: 'Home', to: ROUTES.home },
            { label: 'Products', to: ROUTES.products },
            { label: product.category.name, to: categoryLink },
            { label: product.name },
          ]}
        />

        <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:gap-14">
          <ProductGallery images={product.images} name={product.name} />

          <div>
            <Link
              to={categoryLink}
              className="text-sm font-semibold tracking-wide text-brown uppercase hover:underline"
            >
              {product.category.name}
            </Link>
            <div className="mt-2 flex items-start justify-between gap-4">
              <h1 className="text-3xl leading-tight font-semibold sm:text-4xl">{product.name}</h1>
              <FavoriteButton kind="product" id={product.id} name={product.name} variant="outline" className="shrink-0" />
            </div>
            <p className="mt-4 text-lg leading-relaxed text-muted">{product.description}</p>

            <div className="mt-8">
              <ProductPurchasePanel product={product} />
            </div>

            <div className="mt-6">
              <SoldByCard shop={product.shop} />
            </div>

            <p className="mt-6 text-sm text-muted">
              Questions about this product?{' '}
              <Link to={`${paths.shop(product.shop.id)}#about`} className="font-semibold text-turquoise-700 hover:underline">
                See the shop’s contact details and opening hours
              </Link>
              .
            </p>
          </div>
        </div>
      </Container>

      <SimilarProducts product={product} />
    </>
  )
}

function ProductDetailsSkeleton() {
  const block = 'animate-pulse rounded bg-beige-200/60'
  return (
    <Container className="pt-6 pb-16" aria-busy="true" aria-label="Loading product">
      <div className={`h-4 w-64 ${block}`} />
      <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:gap-14">
        <div className={`aspect-square w-full rounded-lg ${block}`} />
        <div className="space-y-4">
          <div className={`h-4 w-32 ${block}`} />
          <div className={`h-10 w-3/4 ${block}`} />
          <div className={`h-4 w-full ${block}`} />
          <div className={`h-8 w-40 ${block}`} />
        </div>
      </div>
    </Container>
  )
}
