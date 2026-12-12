import { CalendarDays, Heart, LayoutDashboard, LogOut, ReceiptText, Store } from 'lucide-react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { ROUTES } from '@/config/routes'
import { cn } from '@/lib/cn'
import { formatMonthYear } from '@/lib/format'
import { toast } from '@/lib/toast-store'
import { RequireAuth } from '@/features/auth/components/RequireAuth'
import { UserAvatar } from '@/features/auth/components/UserAvatar'
import { useLogout, useSession } from '@/features/auth/hooks/useSession'
import { Container } from '@/components/ui/Container'

const TABS = [
  { to: ROUTES.account, label: 'Overview', icon: LayoutDashboard, end: true },
  { to: ROUTES.orders, label: 'Orders', icon: ReceiptText, end: false },
  { to: ROUTES.reservations, label: 'Reservations', icon: CalendarDays, end: false },
  { to: ROUTES.favorites, label: 'Favorites', icon: Heart, end: false },
]

/** Account area entry: requires a login, then renders the member header and tabs around the nested page. */
export function AccountLayout() {
  return (
    <RequireAuth>
      <AccountShell />
    </RequireAuth>
  )
}

function AccountShell() {
  const { user } = useSession()
  const logout = useLogout()
  const navigate = useNavigate()
  if (!user) return null

  return (
    <>
      <section className="relative overflow-hidden bg-navy">
        <div aria-hidden="true" className="absolute -top-20 right-0 size-80 rounded-full bg-turquoise/20 blur-3xl" />
        <Container className="relative flex flex-wrap items-center gap-5 py-10">
          <UserAvatar name={user.name} size="lg" className="ring-4 ring-white/10" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-2xl font-semibold text-white sm:text-3xl">{user.name}</h1>
              <span
                className={cn(
                  'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold',
                  user.role === 'seller' ? 'bg-amber text-navy' : 'bg-white/10 text-beige',
                )}
              >
                {user.role === 'seller' && <Store className="size-3.5" aria-hidden="true" />}
                {user.role === 'seller' ? 'Seller' : 'Customer'}
              </span>
            </div>
            <p className="mt-1 text-sm text-beige/70">
              {user.email} · Member since {formatMonthYear(user.createdAt)}
            </p>
          </div>
          <button
            type="button"
            disabled={logout.isPending}
            onClick={() => {
              // Leave protected pages first so route guards don't bounce to the login page.
              navigate(ROUTES.home)
              logout.mutate(undefined, {
                onSuccess: () => toast({ tone: 'info', title: 'You’re logged out', description: 'See you soon!' }),
              })
            }}
            className="inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold text-beige ring-1 ring-white/20 transition-colors hover:bg-white/10"
          >
            <LogOut className="size-4" aria-hidden="true" />
            Log out
          </button>
        </Container>
        <Container className="relative">
          <nav aria-label="Account">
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
