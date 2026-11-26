import { useState } from 'react'
import { Heart } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ROUTES } from '@/config/routes'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { ProductCard, ProductCardSkeleton } from '@/components/marketplace/ProductCard'
import { ServiceCard } from '@/components/marketplace/ServiceCard'
import { ShopCard } from '@/components/marketplace/ShopCard'
import { buttonStyles } from '@/components/ui/button-styles'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { FilterChip } from '@/components/ui/FilterChip'
import { useFavoriteItems } from '../hooks/useFavorites'

type Tab = 'products' | 'shops' | 'services'
const TABS: { value: Tab; label: string }[] = [
  { value: 'products', label: 'Products' },
  { value: 'shops', label: 'Shops' },
  { value: 'services', label: 'Services' },
]

export function FavoritesPage() {
  useDocumentTitle('Favorites')
  const { data, isPending, isError, refetch } = useFavoriteItems()
  const [tab, setTab] = useState<Tab>('products')

  if (isError) return <ErrorState onRetry={() => void refetch()} />

  const total = data ? data.products.length + data.shops.length + data.services.length : 0

  return (
    <div>
      <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Favorite type">
        {TABS.map((item) => (
          <FilterChip key={item.value} selected={tab === item.value} onClick={() => setTab(item.value)}>
            {item.label}
            {data && <span className="ml-1.5 opacity-60">{data[item.value].length}</span>}
          </FilterChip>
        ))}
      </div>

      <div className="mt-6">
        {isPending ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4" aria-busy="true">
            {Array.from({ length: 4 }, (_, index) => (
              <ProductCardSkeleton key={index} />
            ))}
          </div>
        ) : !data[tab].length ? (
          <EmptyState
            icon={Heart}
            title={total ? `No favorite ${tab} yet` : 'Nothing saved yet'}
            description="Tap the heart on any product, shop or service to keep it here."
            action={
              <Link
                to={tab === 'shops' ? ROUTES.shops : tab === 'services' ? ROUTES.services : ROUTES.products}
                className={buttonStyles({ variant: 'secondary' })}
              >
                Explore {tab}
              </Link>
            }
          />
        ) : tab === 'products' ? (
          <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {data.products.map((product) => (
              <li key={product.id}>
                <ProductCard product={product} />
              </li>
            ))}
          </ul>
        ) : tab === 'shops' ? (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.shops.map((shop) => (
              <li key={shop.id}>
                <ShopCard shop={shop} />
              </li>
            ))}
          </ul>
        ) : (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.services.map((service) => (
              <li key={service.id}>
                <ServiceCard service={service} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
