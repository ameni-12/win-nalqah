import { ExternalLink, LayoutDashboard, Loader2, ShieldCheck, Store } from 'lucide-react'
import { Link, Navigate, NavLink, Outlet, useLocation } from 'react-router-dom'
import { paths, ROUTES } from '@/config/routes'
import { cn } from '@/lib/cn'
import { RequireRole } from '@/features/auth/components/RequireRole'
import { Container } from '@/components/ui/Container'
import { ErrorState } from '@/components/ui/ErrorState'
import { useMyShop } from '../hooks/useSeller'
import { VerificationBadge } from './VerificationBadge'

const TABS = [
  { to: ROUTES.seller, label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: ROUTES.sellerVerification, label: 'Verification', icon: ShieldCheck, end: false },
]

/** Seller area entry: restricts it to the seller role and renders the workspace shell. */
export function SellerLayout() {
  return (
    <RequireRole role="seller">
      <SellerShell />
    </RequireRole>
  )
}

/**
 * Sends sellers without a shop to onboarding, and sellers who already have one away from it.
 * The workspace header and tabs appear once the shop exists.
 */
function SellerShell() {
  const { pathname } = useLocation()
  const { data: shop, isPending, isError, refetch } = useMyShop()
  const onOnboarding = pathname === ROUTES.sellerOnboarding

  if (isPending) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center" aria-busy="true" aria-label="Loading your shop">
        <Loader2 className="size-8 animate-spin text-turquoise-700" aria-hidden="true" />
      </div>
    )
  }
  if (isError) {
    return (
      <Container className="py-16">
        <ErrorState onRetry={() => void refetch()} />
      </Container>
    )
  }
  if (!shop && !onOnboarding) return <Navigate to={ROUTES.sellerOnboarding} replace />
  // Also the post-creation redirect: creating a shop fills this query, so the wizard never navigates itself.
  if (shop && onOnboarding) {
    return shop.verification.status === 'unverified' ? (
      <Navigate to={ROUTES.sellerVerification} replace state={{ fromOnboarding: true }} />
    ) : (
      <Navigate to={ROUTES.seller} replace />
    )
  }
  if (!shop) return <Outlet />

  return (
    <>
      <section className="relative overflow-hidden bg-navy">
        <div aria-hidden="true" className="absolute -top-20 right-0 size-80 rounded-full bg-turquoise/20 blur-3xl" />
        <Container className="relative flex flex-wrap items-center gap-5 py-10">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-amber text-navy ring-4 ring-white/10">
            <Store className="size-6" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold tracking-wide text-amber uppercase">Seller workspace</p>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <h1 className="font-display text-2xl font-semibold text-white sm:text-3xl">{shop.name}</h1>
              <VerificationBadge status={shop.verification.status} />
            </div>
            <p className="mt-1 text-sm text-beige/70">
              {shop.category.name} · {shop.location.city}
            </p>
          </div>
          <Link
            to={paths.shop(shop.id)}
            className="inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold text-beige ring-1 ring-white/20 transition-colors hover:bg-white/10"
          >
            View public page
            <ExternalLink className="size-4" aria-hidden="true" />
          </Link>
        </Container>
        <Container className="relative">
          <nav aria-label="Seller workspace">
            <ul className="flex gap-1 overflow-x-auto">
              {TABS.map((tab) => (
                <li key={tab.to}>
                  <NavLink
                    to={tab.to}
                    end={tab.end}
                    className={({ isActive }) =>
                      cn(
                        'inline-flex h-12 items-center gap-2 rounded-t-lg px-4 text-sm font-semibold whitespace-nowrap transition-colors',
                        isActive ? 'bg-beige-50 text-navy' : 'text-beige/75 hover:bg-white/5 hover:text-white',
                      )
                    }
                  >
                    <tab.icon className="size-4" aria-hidden="true" />
                    {tab.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </Container>
      </section>
      <Container className="py-8 sm:py-10">
        <Outlet />
      </Container>
    </>
  )
}
