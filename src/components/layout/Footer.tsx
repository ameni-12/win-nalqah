import { Link } from 'react-router-dom'
import { ROUTES } from '@/config/routes'
import { Container } from '@/components/ui/Container'
import { Logo } from '@/components/ui/Logo'

const FOOTER_SECTIONS = [
  {
    title: 'Discover',
    links: [
      { to: ROUTES.shops, label: 'Local shops' },
      { to: ROUTES.products, label: 'Products' },
      { to: ROUTES.services, label: 'Services' },
      { to: ROUTES.categories, label: 'Categories' },
    ],
  },
  {
    title: 'Help',
    links: [{ to: ROUTES.contact, label: 'Contact us' }],
  },
  {
    title: 'Sellers',
    links: [
      { to: ROUTES.register, label: 'Open your shop' },
      { to: ROUTES.login, label: 'Seller login' },
    ],
  },
] as const

export function Footer() {
  return (
    <footer className="bg-navy text-beige/80">
      <Container className="grid gap-10 py-14 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div className="max-w-sm space-y-4">
          <Logo tone="light" />
          <p className="text-sm leading-relaxed">
            The marketplace for Tunisian artisans, small shops and service providers — from the souks of Tunis to the
            workshops of Nabeul and Sfax.
          </p>
        </div>

        {FOOTER_SECTIONS.map((section) => (
          <nav key={section.title} aria-label={section.title}>
            <h2 className="font-sans text-sm font-semibold tracking-wide text-amber uppercase">{section.title}</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {section.links.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="transition-colors hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </Container>

      <div className="border-t border-white/10">
        <Container className="flex flex-col gap-2 py-6 text-xs text-beige/60 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} Win Nal9ah. All rights reserved.</p>
          <p>Made in Tunisia</p>
        </Container>
      </div>
    </footer>
  )
}
