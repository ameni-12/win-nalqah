import { ArrowRight, BadgeCheck, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import { paths } from '@/config/routes'
import { useShop } from '@/features/catalog/hooks/useShops'
import { formatLocation } from '@/lib/format'
import type { ShopSummary } from '@/types/marketplace'
import { ShopAvatar } from '@/components/marketplace/ShopAvatar'

/** Seller summary; product data only carries a shop summary, so the full shop is fetched (cached). */
export function SoldByCard({ shop: summary }: { shop: ShopSummary }) {
  const { data: shop } = useShop(summary.id)

  return (
    <div className="flex items-center gap-4 rounded-lg border border-line bg-white p-5">
      <ShopAvatar name={summary.name} logoUrl={shop?.logoUrl} />
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold tracking-wide text-muted uppercase">Sold by</p>
        <p className="mt-0.5 flex items-center gap-1.5 font-semibold text-navy">
          {summary.name}
          {shop?.isVerified && <BadgeCheck className="size-4 text-turquoise-700" aria-label="Verified shop" role="img" />}
        </p>
        {shop && (
          <p className="mt-0.5 flex items-center gap-1 text-sm text-muted">
            <MapPin className="size-3.5" aria-hidden="true" />
            {formatLocation(shop.location)}
          </p>
        )}
      </div>
      <Link
        to={paths.shop(summary.id)}
        className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-turquoise-700 hover:text-navy"
      >
        View shop
        <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </div>
  )
}
