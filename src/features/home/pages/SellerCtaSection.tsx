import { BadgeCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ROUTES } from '@/config/routes'
import { buttonStyles } from '@/components/ui/button-styles'
import { Container } from '@/components/ui/Container'

const BENEFITS = [
  'A shop page with your story, photos and location',
  'Showcase your products and services with clear prices',
  'Reach customers in your city and across Tunisia',
] as const

export function SellerCtaSection() {
  return (
    <section aria-labelledby="seller-cta-title" className="py-16 sm:py-20">
      <Container>
        <div className="grid gap-10 rounded-lg bg-navy px-6 py-12 sm:px-12 lg:grid-cols-2 lg:items-center lg:gap-16 lg:py-16">
          <div>
            <p className="text-sm font-semibold tracking-wide text-amber uppercase">For sellers</p>
            <h2 id="seller-cta-title" className="mt-3 text-3xl font-semibold text-white sm:text-4xl">
              Your craft deserves to be found.
            </h2>
            <p className="mt-4 max-w-md text-beige/80">
              Whether you run a pottery workshop in Nabeul or a bakery in Sousse, Win Nal9ah helps nearby customers
              discover what you make.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to={`${ROUTES.register}?role=seller`} className={buttonStyles({ size: 'lg' })}>
                Open your shop
              </Link>
              <Link
                to={`${ROUTES.login}?redirect=${encodeURIComponent(ROUTES.seller)}`}
                className={buttonStyles({ variant: 'inverse', size: 'lg' })}
              >
                Seller login
              </Link>
            </div>
          </div>
          <ul className="space-y-5 border-white/10 lg:border-l lg:pl-16">
            {BENEFITS.map((benefit) => (
              <li key={benefit} className="flex gap-3 text-beige">
                <BadgeCheck className="mt-0.5 size-5 shrink-0 text-turquoise" aria-hidden="true" />
                <span>{benefit}</span>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  )
}
