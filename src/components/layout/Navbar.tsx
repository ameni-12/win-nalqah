import { useState } from 'react'
import { Menu, Search, X } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { ROUTES } from '@/config/routes'
import { cn } from '@/lib/cn'
import { buttonStyles } from '@/components/ui/button-styles'
import { Container } from '@/components/ui/Container'
import { Logo } from '@/components/ui/Logo'

const NAV_LINKS = [
  { to: ROUTES.shops, label: 'Shops' },
  { to: ROUTES.products, label: 'Products' },
  { to: ROUTES.categories, label: 'Categories' },
] as const

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'rounded-full px-4 py-2 text-sm font-medium transition-colors',
    isActive ? 'bg-navy text-white' : 'text-ink/80 hover:bg-navy/5 hover:text-navy',
  )

export function Navbar() {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-beige-50/90 backdrop-blur">
      <Container className="flex h-18 items-center justify-between gap-4">
        <Logo />

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {NAV_LINKS.map((link) => (
              <li key={link.to}>
                <NavLink to={link.to} className={navLinkClass}>
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <Link to={ROUTES.shops} className={buttonStyles({ variant: 'ghost', size: 'icon' })} aria-label="Search shops">
            <Search className="size-4.5" aria-hidden="true" />
          </Link>
          <Link to={ROUTES.login} className={buttonStyles({ variant: 'ghost', size: 'sm' })}>
            Log in
          </Link>
          <Link to={ROUTES.register} className={buttonStyles({ variant: 'secondary', size: 'sm' })}>
            Open your shop
          </Link>
        </div>

        <button
          type="button"
          className={buttonStyles({ variant: 'ghost', size: 'icon' }, 'md:hidden')}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
        </button>
      </Container>

      {open && (
        <div id="mobile-menu" className="border-t border-line bg-beige-50 md:hidden">
          <Container className="flex flex-col gap-1 py-4">
            <nav aria-label="Mobile">
              <ul className="flex flex-col gap-1">
                {NAV_LINKS.map((link) => (
                  <li key={link.to}>
                    <NavLink to={link.to} className={navLinkClass} onClick={close}>
                      {link.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Link to={ROUTES.login} className={buttonStyles({ variant: 'outline' })} onClick={close}>
                Log in
              </Link>
              <Link to={ROUTES.register} className={buttonStyles({ variant: 'secondary' })} onClick={close}>
                Open your shop
              </Link>
            </div>
          </Container>
        </div>
      )}
    </header>
  )
}
