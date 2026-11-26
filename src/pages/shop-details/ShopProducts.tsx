import { PackageOpen } from 'lucide-react'
import type { Product } from '@/types/marketplace'
import { ProductCard, ProductCardSkeleton } from '@/components/marketplace/ProductCard'
import { AsyncGrid } from '@/components/ui/AsyncGrid'

interface ShopProductsProps {
  shopName: string
  products: Product[] | undefined
  isPending: boolean
  isError: boolean
  onRetry: () => void
}

export function ShopProducts({ shopName, products, isPending, isError, onRetry }: ShopProductsProps) {
  return (
    <section id="products" aria-labelledby="products-title" className="scroll-mt-36">
      <h2 id="products-title" className="text-2xl font-semibold sm:text-3xl">
        Products
      </h2>
      <p className="mt-2 text-muted">Everything {shopName} currently offers on Win Nal9ah.</p>
      <AsyncGrid
        className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4"
        items={products}
        isPending={isPending}
        isError={isError}
        onRetry={onRetry}
        getKey={(product) => product.id}
        renderItem={(product) => <ProductCard product={product} showShop={false} showDescription />}
        skeleton={<ProductCardSkeleton />}
        emptyMessage="This shop hasn’t listed any products yet."
        emptyState={
          <div className="mt-8 flex flex-col items-center rounded-lg border border-dashed border-line bg-white px-6 py-12 text-center">
            <PackageOpen className="size-8 text-brown/70" aria-hidden="true" />
            <p className="mt-3 font-semibold text-navy">No products listed yet</p>
            <p className="mt-1 max-w-sm text-sm text-muted">
              {shopName} hasn’t added products to their shop page. Check back soon.
            </p>
          </div>
        }
      />
    </section>
  )
}
