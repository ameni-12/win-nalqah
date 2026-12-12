import { useState } from 'react'
import { Heart, Menu, Search, ShoppingBag, X } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { ROUTES } from '@/config/routes'
import { cn } from '@/lib/cn'
import { useSession } from '@/features/auth/hooks/useSession'
import { cartActions, cartCount, useCartState } from '@/features/cart/lib/cart-store'
import { useFavorites } from '@/features/favorites/hooks/useFavorites'
import { SHORTCUT_LABEL, useCommandPalette } from '@/features/search/lib/command-palette-context'
import { buttonStyles } from '@/components/ui/button-styles'
import { Container } from '@/components/ui/Container'
import { Logo } from '@/components/ui/Logo'
import { AccountMenu } from './AccountMenu'

const NAV_LINKS = [
  { to: ROUTES.shops, label: 'Shops' },
  { to: ROUTES.products, label: 'Products' },
  { to: ROUTES.services, label: 'Services' },
  { to: ROUTES.categories, label: 'Categories' },
  // `wideOnly`: shown in the desktop bar from 1280px up (it stays readable); always in the mobile menu.
  { to: ROUTES.contact, label: 'Contact', wideOnly: true },
] as const

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'rounded-full px-4 py-2 text-sm font-medium transition-colors',
    isActive ? 'bg-navy text-white' : 'text-ink/80 hover:bg-navy/5 hover:text-navy',
  )

const iconButton = buttonStyles({ variant: 'ghost', size: 'icon' }, 'relative')

function CountBadge({ count, pulseKey }: { count: number; pulseKey?: number }) {
  if (!count) return null
  return (
    <span
      key={pulseKey}
      className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-turquoise px-1 text-[0.7rem] font-bold text-navy ring-2 ring-beige-50 motion-safe:animate-[heart-pop_350ms_ease-out]"
    >
      {count > 99 ? '99+' : count}
    </span>
  )
}

/** Top bar: main links, quick search (Ctrl/⌘ K), favorites, cart, account menu and the mobile menu. */
export function Navbar() {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  const palette = useCommandPalette()
  const { user, isPending } = useSession()
  const { items } = useCartState()
  const favorites = useFavorites()
  const itemCount = cartCount(items)

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-beige-50/90 backdrop-blur">
      <Container className="flex h-18 items-center justify-between gap-3">
        <Logo />

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV_LINKS.map((link) => (
              <li key={link.to} className={'wideOnly' in link ? 'hidden xl:block' : undefined}>
                <NavLink to={link.to} className={navLinkClass}>
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1 sm:gap-1.5">
          <button
            type="button"
            onClick={() => {
              close()
              palette.open()
            }}
            aria-label="Search the marketplace"
            aria-keyshortcuts="Control+K Meta+K"
            className="group inline-flex size-10 items-center justify-center gap-2 rounded-full text-navy transition-colors hover:bg-navy/5 md:w-auto md:border md:border-line md:bg-white md:pr-1.5 md:pl-3.5 md:text-muted md:shadow-sm md:hover:border-navy/30 md:hover:bg-white md:hover:text-navy xl:w-52"
          >
            <Search className="size-5 md:size-4" aria-hidden="true" />
            <span className="hidden flex-1 text-left text-sm xl:inline">Search…</span>
            <kbd className="hidden rounded-full bg-beige-50 px-2 py-0.5 font-sans text-xs font-semibold text-muted ring-1 ring-line group-hover:text-navy md:inline">
              {SHORTCUT_LABEL}
            </kbd>
          </button>

          {user && (
            <Link to={ROUTES.favorites} className={cn(iconButton, 'hidden sm:inline-flex')} aria-label={`Favorites (${favorites.length})`}>
              <Heart className="size-5" aria-hidden="true" />
              <CountBadge count={favorites.length} />
            </Link>
          )}

          <button type="button" onClick={cartActions.open} className={iconButton} aria-label={`Cart (${itemCount} items)`}>
            <ShoppingBag className="size-5" aria-hidden="true" />
            <CountBadge count={itemCount} pulseKey={itemCount} />
          </button>

          {user ? (
            <div className="ml-1">
              <AccountMenu user={user} />
            </div>
          ) : (
            !isPending && (
              <div className="hidden items-center gap-1.5 md:flex">
                <Link to={ROUTES.login} className={buttonStyles({ variant: 'ghost', size: 'sm' })}>
                  Log in
                </Link>
                <Link to={`${ROUTES.register}?role=seller`} className={buttonStyles({ variant: 'secondary', size: 'sm' })}>
                  Open your shop
                </Link>
              </div>
            )
          )}

          <button
            type="button"
            className={cn(iconButton, 'lg:hidden')}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
          </button>
        </div>
      </Container>

      {open && (
        <div id="mobile-menu" className="border-t border-line bg-beige-50 lg:hidden">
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
                {user && (
                  <li>
                    <NavLink to={ROUTES.favorites} className={navLinkClass} onClick={close}>
                      Favorites
                    </NavLink>
                  </li>
                )}
              </ul>
            </nav>
            {!user && (
              <div className="mt-3 grid grid-cols-2 gap-2 md:hidden">
                <Link to={ROUTES.login} className={buttonStyles({ variant: 'outline' })} onClick={close}>
                  Log in
                </Link>
                <Link to={`${ROUTES.register}?role=seller`} className={buttonStyles({ variant: 'secondary' })} onClick={close}>
                  Open your shop
                </Link>
              </div>
            )}
          </Container>
        </div>
      )}
    </header>
  )
}
