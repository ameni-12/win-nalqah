import type { Service } from '@/types/marketplace'
import { ServiceCard } from '@/components/marketplace/ServiceCard'

/** Bookable services of a shop; the parent hides this section when there are none. */
export function ShopServices({ shopName, services }: { shopName: string; services: Service[] }) {
  return (
    <section id="services" aria-labelledby="services-title" className="scroll-mt-36">
      <h2 id="services-title" className="text-2xl font-semibold sm:text-3xl">
        Services
      </h2>
      <p className="mt-2 text-muted">Book time with {shopName} — see the next open slots below.</p>
      <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((service) => (
          <li key={service.id}>
            <ServiceCard service={service} showShop={false} />
          </li>
        ))}
      </ul>
    </section>
  )
}
