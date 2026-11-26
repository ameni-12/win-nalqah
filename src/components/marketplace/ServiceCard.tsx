import { useMemo } from 'react'
import { CalendarClock, Clock, Users, Wrench } from 'lucide-react'
import { Link } from 'react-router-dom'
import { paths } from '@/config/routes'
import { useNow } from '@/hooks/useNow'
import { formatDuration, formatRelativeSlot, formatServicePrice } from '@/lib/format'
import type { Service } from '@/types/marketplace'
import { getNextSlot } from '@/features/catalog/lib/service-slots'
import { FavoriteButton } from '@/features/favorites/components/FavoriteButton'
import { MediaImage } from '@/components/ui/MediaImage'

interface ServiceCardProps {
  service: Service
  /** Hide the "by <shop>" line, e.g. on the shop's own page. */
  showShop?: boolean
}

export function ServiceCard({ service, showShop = true }: ServiceCardProps) {
  const now = useNow()
  const nextSlot = useMemo(() => getNextSlot(service, now), [service, now])

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-lg border border-line bg-white transition-shadow hover:shadow-card">
      <div className="relative overflow-hidden">
        <MediaImage
          src={service.images[0]}
          alt=""
          fallbackIcon={Wrench}
          className="aspect-[4/3] w-full transition-transform duration-500 group-hover:scale-[1.04]"
        />
        <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-md bg-white/95 px-2 py-1 text-xs font-semibold text-ink shadow-sm backdrop-blur">
          {nextSlot ? (
            <>
              <span className="relative flex size-2" aria-hidden="true">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-turquoise opacity-60 motion-reduce:hidden" />
                <span className="relative inline-flex size-2 rounded-full bg-turquoise" />
              </span>
              Next: {formatRelativeSlot(nextSlot.start, now)}
            </>
          ) : (
            <>
              <span className="size-2 rounded-full bg-muted" aria-hidden="true" />
              Fully booked
            </>
          )}
        </span>
        <FavoriteButton kind="service" id={service.id} name={service.name} className="absolute top-3 right-3" />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold tracking-wide text-brown uppercase">{service.category.name}</p>
        <h3 className="mt-1.5 font-sans text-base leading-snug font-semibold text-navy">
          <Link to={paths.service(service.id)} className="after:absolute after:inset-0 group-hover:underline">
            {service.name}
          </Link>
        </h3>
        {showShop && (
          <p className="mt-1 text-sm text-muted">
            by{' '}
            <Link to={paths.shop(service.shop.id)} className="relative z-10 font-medium text-ink hover:text-turquoise-700">
              {service.shop.name}
            </Link>
          </p>
        )}
        <ul className="mt-3 flex flex-wrap gap-2 text-xs font-medium text-muted">
          <li className="inline-flex items-center gap-1 rounded-full bg-beige-50 px-2.5 py-1 ring-1 ring-line">
            <Clock className="size-3.5" aria-hidden="true" />
            {formatDuration(service.durationMinutes)}
          </li>
          {service.capacity > 1 && (
            <li className="inline-flex items-center gap-1 rounded-full bg-beige-50 px-2.5 py-1 ring-1 ring-line">
              <Users className="size-3.5" aria-hidden="true" />
              Up to {service.capacity}
            </li>
          )}
        </ul>
        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <p className="text-lg font-semibold text-navy">
            {service.price !== null && <span className="text-sm font-medium text-muted">From </span>}
            {formatServicePrice(service.price)}
          </p>
          <CalendarClock
            className="size-5 text-turquoise-700 transition-transform group-hover:-rotate-6"
            aria-hidden="true"
          />
        </div>
      </div>
    </article>
  )
}

export function ServiceCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-lg border border-line bg-white">
      <div className="aspect-[4/3] animate-pulse bg-beige-200/60" />
      <div className="space-y-2.5 p-5">
        <div className="h-3 w-1/3 animate-pulse rounded bg-beige-200/60" />
        <div className="h-4 w-3/4 animate-pulse rounded bg-beige-200/60" />
        <div className="h-6 w-1/2 animate-pulse rounded bg-beige-200/60" />
        <div className="h-5 w-1/4 animate-pulse rounded bg-beige-200/60" />
      </div>
    </div>
  )
}
