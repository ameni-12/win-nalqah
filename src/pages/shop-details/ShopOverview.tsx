import type { ReactNode } from 'react'
import { BadgeCheck, CalendarClock, CalendarDays, MapPin, Package, Tag } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { paths } from '@/config/routes'
import { formatLocation, formatMonthYear } from '@/lib/format'
import type { Shop } from '@/types/marketplace'

interface Fact {
  icon: LucideIcon
  label: string
  value: ReactNode
}

interface ShopOverviewProps {
  shop: Shop
  productCount?: number
  serviceCount?: number
}

export function ShopOverview({ shop, productCount, serviceCount }: ShopOverviewProps) {
  const isServiceOnly = productCount === 0 && Boolean(serviceCount)

  const facts: Fact[] = [
    {
      icon: Tag,
      label: 'Category',
      value: (
        <Link to={paths.shopsByCategory(shop.category.slug)} className="hover:text-turquoise-700 hover:underline">
          {shop.category.name}
        </Link>
      ),
    },
    { icon: MapPin, label: 'Location', value: formatLocation(shop.location) },
    { icon: CalendarDays, label: 'On Win Nal9ah since', value: formatMonthYear(shop.createdAt) },
    isServiceOnly
      ? { icon: CalendarClock, label: 'Services offered', value: serviceCount }
      : { icon: Package, label: 'Products listed', value: productCount === undefined ? '—' : productCount },
  ]

  if (shop.isVerified) facts.push({ icon: BadgeCheck, label: 'Status', value: 'Verified shop' })

  return (
    <section id="overview" aria-labelledby="overview-title" className="scroll-mt-36">
      <h2 id="overview-title" className="text-2xl font-semibold sm:text-3xl">
        Overview
      </h2>
      <dl className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        {facts.map((fact) => (
          <div key={fact.label} className="rounded-lg border border-line bg-white p-5">
            <dt className="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted uppercase">
              <fact.icon className="size-4 text-turquoise-700" aria-hidden="true" />
              {fact.label}
            </dt>
            <dd className="mt-2 font-semibold text-navy">{fact.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
