import { CalendarSearch, Check, Clock, Users, Wallet } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { ROUTES } from '@/config/routes'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { formatDuration, formatServicePrice } from '@/lib/format'
import type { Service } from '@/types/marketplace'
import { ServiceCard } from '@/components/marketplace/ServiceCard'
import { FavoriteButton } from '@/features/favorites/components/FavoriteButton'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { buttonStyles } from '@/components/ui/button-styles'
import { Container } from '@/components/ui/Container'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { useService, useServices } from '../../hooks/useServices'
import { ProductGallery } from '../product-details/ProductGallery'
import { SoldByCard } from '../product-details/SoldByCard'
import { ServiceAvailability } from './ServiceAvailability'

export function ServiceDetailsPage() {
  const { serviceId = '' } = useParams()
  const { data: service, isPending, isError, refetch } = useService(serviceId)

  useDocumentTitle(isPending ? undefined : (service?.name ?? 'Service not found'))

  if (isPending) return <ServiceDetailsSkeleton />

  if (isError) {
    return (
      <Container className="py-16">
        <ErrorState message="We couldn’t load this service. Please try again." onRetry={() => void refetch()} />
      </Container>
    )
  }

  if (!service) {
    return (
      <Container className="py-16">
        <EmptyState
          icon={CalendarSearch}
          title="Service not found"
          description="This service doesn’t exist or is no longer offered on Win Nal9ah."
          action={
            <Link to={ROUTES.services} className={buttonStyles({ variant: 'secondary' })}>
              Browse all services
            </Link>
          }
        />
      </Container>
    )
  }

  // Keyed by id so the selected day and slot reset when navigating between services.
  return <ServiceView key={service.id} service={service} />
}

function ServiceView({ service }: { service: Service }) {
  const categoryLink = `${ROUTES.services}?category=${encodeURIComponent(service.category.slug)}`
  const facts = [
    { icon: Clock, label: 'Duration', value: formatDuration(service.durationMinutes) },
    { icon: Users, label: 'Per slot', value: service.capacity > 1 ? `Up to ${service.capacity} people` : 'Private' },
    { icon: Wallet, label: 'Price', value: formatServicePrice(service.price) },
  ]

  return (
    <>
      <Container className="pt-6 pb-16">
        <Breadcrumbs
          items={[
            { label: 'Home', to: ROUTES.home },
            { label: 'Services', to: ROUTES.services },
            { label: service.category.name, to: categoryLink },
            { label: service.name },
          ]}
        />

        <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_26rem] lg:gap-14">
          <div>
            <Link to={categoryLink} className="text-sm font-semibold tracking-wide text-brown uppercase hover:underline">
              {service.category.name}
            </Link>
            <div className="mt-2 flex items-start justify-between gap-4">
              <h1 className="text-3xl leading-tight font-semibold sm:text-4xl">{service.name}</h1>
              <FavoriteButton kind="service" id={service.id} name={service.name} variant="outline" className="shrink-0" />
            </div>
            <p className="mt-3 max-w-2xl text-lg leading-relaxed text-muted">{service.description}</p>

            <div className="mt-8">
              <ProductGallery images={service.images} name={service.name} aspectClassName="aspect-[16/10]" />
            </div>

            <dl className="mt-8 grid grid-cols-3 gap-3">
              {facts.map((fact) => (
                <div key={fact.label} className="rounded-lg border border-line bg-white p-4">
                  <dt className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-muted uppercase">
                    <fact.icon className="size-4 text-turquoise-700" aria-hidden="true" />
                    {fact.label}
                  </dt>
                  <dd className="mt-1.5 text-sm font-semibold text-navy sm:text-base">{fact.value}</dd>
                </div>
              ))}
            </dl>

            {service.highlights?.length ? (
              <div className="mt-8">
                <h2 className="font-sans text-lg font-semibold text-navy">What’s included</h2>
                <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {service.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-ink">
                      <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-turquoise-50 text-turquoise-700">
                        <Check className="size-3.5" aria-hidden="true" />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            <ServiceAvailability service={service} />
            <SoldByCard shop={service.shop} />
          </aside>
        </div>
      </Container>

      <MoreServices service={service} />
    </>
  )
}

const MAX_MORE = 3

/** Other services in the same category. Hidden while loading and when there are none. */
function MoreServices({ service }: { service: Service }) {
  const { data } = useServices({ category: service.category.slug, pageSize: MAX_MORE + 1 })
  const others = data?.items.filter((item) => item.id !== service.id).slice(0, MAX_MORE)
  if (!others?.length) return null

  return (
    <section aria-labelledby="more-services-title" className="border-t border-line bg-white py-16">
      <Container>
        <SectionHeader
          id="more-services-title"
          eyebrow={service.category.name}
          title="More services like this"
          action={{ to: `${ROUTES.services}?category=${encodeURIComponent(service.category.slug)}`, label: 'See all' }}
        />
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {others.map((item) => (
            <li key={item.id}>
              <ServiceCard service={item} />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}

function ServiceDetailsSkeleton() {
  const block = 'animate-pulse rounded bg-beige-200/60'
  return (
    <Container className="pt-6 pb-16" aria-busy="true" aria-label="Loading service">
      <div className={`h-4 w-64 ${block}`} />
      <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_26rem] lg:gap-14">
        <div className={`aspect-square w-full rounded-lg ${block}`} />
        <div className={`h-96 rounded-lg ${block}`} />
      </div>
    </Container>
  )
}
