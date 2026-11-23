import { MessageCircle, Search, Store } from 'lucide-react'
import { Container } from '@/components/ui/Container'
import { SectionHeader } from '@/components/ui/SectionHeader'

const STEPS = [
  {
    icon: Search,
    title: 'Explore',
    description: 'Browse shops by category or city and discover artisans and services near you.',
  },
  {
    icon: Store,
    title: 'Compare',
    description: 'Visit shop pages to see their story, products, prices and location in one place.',
  },
  {
    icon: MessageCircle,
    title: 'Connect',
    description: 'Contact the seller directly or drop by the shop — and support local business.',
  },
] as const

export function HowItWorksSection() {
  return (
    <section aria-labelledby="how-title" className="bg-beige py-16 sm:py-20">
      <Container>
        <SectionHeader id="how-title" eyebrow="How it works" title="Shopping local, made simple" />
        <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          {STEPS.map((step, index) => (
            <li key={step.title} className="border-t-2 border-navy/15 pt-6">
              <div className="flex items-center justify-between">
                <span className="font-display text-4xl font-semibold text-brown">0{index + 1}</span>
                <step.icon className="size-6 text-turquoise-700" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-2xl font-semibold">{step.title}</h3>
              <p className="mt-2 max-w-sm leading-relaxed text-muted">{step.description}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  )
}
