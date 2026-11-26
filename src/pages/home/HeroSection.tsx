import { ArrowRight, MapPin, Search } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ROUTES } from '@/config/routes'
import { buttonStyles } from '@/components/ui/button-styles'
import { Container } from '@/components/ui/Container'
import { SHORTCUT_LABEL, useCommandPalette } from '@/features/search/lib/command-palette-context'

const captionClass =
  'absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-md bg-navy/85 px-2.5 py-1.5 text-xs font-medium text-beige backdrop-blur-sm'

function HeroVisual() {
  return (
    <div className="relative">
      <div aria-hidden="true" className="absolute -right-4 -bottom-4 hidden h-3/4 w-3/5 rounded-lg bg-amber/35 sm:block" />
      <div className="relative grid aspect-[5/4] grid-cols-5 grid-rows-2 gap-3 sm:gap-4">
        <figure className="relative col-span-3 row-span-2 overflow-hidden rounded-lg">
          <img
            src="/images/hero/medina-store.webp"
            alt="A grocer standing in his shop in the old medina of Tunis"
            fetchPriority="high"
            className="size-full object-cover"
          />
          <figcaption className={captionClass}>
            <MapPin className="size-3.5 text-amber" aria-hidden="true" />
            Medina of Tunis
          </figcaption>
        </figure>
        <figure className="col-span-2 overflow-hidden rounded-lg bg-white">
          <img
            src="/images/hero/nabeul-plate.webp"
            alt="Hand-painted ceramic plate with a fish motif"
            className="size-full object-cover"
          />
        </figure>
        <figure className="relative col-span-2 overflow-hidden rounded-lg">
          <img
            src="/images/hero/nabeul-ceramist.webp"
            alt="A ceramist painting a plate in his Nabeul workshop"
            className="size-full object-cover"
          />
          <figcaption className={captionClass}>Made in Nabeul</figcaption>
        </figure>
      </div>
    </div>
  )
}

export function HeroSection() {
  const palette = useCommandPalette()

  return (
    <section className="overflow-hidden bg-beige">
      <Container className="grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:py-24">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-1 text-sm font-medium text-brown">
            <MapPin className="size-4" aria-hidden="true" />
            Tunis · Sfax · Sousse · Nabeul · Djerba
          </p>
          <h1 className="mt-6 text-4xl leading-[1.1] font-semibold sm:text-5xl xl:text-6xl">
            The best of your neighbourhood, <span className="text-turquoise-700">one click away.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted">
            Find local artisans, small shops and trusted service providers near you — and support the people who make
            Tunisia unique.
          </p>
          <button
            type="button"
            onClick={() => palette.open()}
            className="group mt-8 flex h-14 w-full max-w-xl items-center gap-3 rounded-full border border-line bg-white pr-2 pl-5 text-left text-muted shadow-card transition-all hover:-translate-y-0.5 hover:border-navy/30"
          >
            <Search className="size-5 text-turquoise-700" aria-hidden="true" />
            <span className="flex-1 truncate">Search pottery, henna, tailors…</span>
            <kbd className="hidden rounded-full bg-beige-50 px-2.5 py-1 font-sans text-xs font-semibold ring-1 ring-line sm:inline">
              {SHORTCUT_LABEL}
            </kbd>
            <span className="flex size-10 items-center justify-center rounded-full bg-navy text-white transition-colors group-hover:bg-turquoise group-hover:text-navy">
              <ArrowRight className="size-4.5" aria-hidden="true" />
            </span>
          </button>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to={ROUTES.shops} className={buttonStyles({ size: 'lg' })}>
              Explore shops
              <ArrowRight className="size-4.5" aria-hidden="true" />
            </Link>
            <Link to={ROUTES.register} className={buttonStyles({ variant: 'outline', size: 'lg' })}>
              Become a seller
            </Link>
          </div>
        </div>
        <HeroVisual />
      </Container>
    </section>
  )
}
