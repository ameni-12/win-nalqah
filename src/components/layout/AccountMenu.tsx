import { useEffect, useRef, useState } from 'react'
import { CalendarDays, ChevronDown, Heart, LayoutDashboard, LogOut, ReceiptText, Store } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { ROUTES } from '@/config/routes'
import { cn } from '@/lib/cn'
import { toast } from '@/lib/toast-store'
import type { User } from '@/types/account'
import { UserAvatar } from '@/features/auth/components/UserAvatar'
import { useLogout } from '@/features/auth/hooks/useSession'

const SELLER_ITEM = { to: ROUTES.seller, label: 'Seller workspace', icon: Store }

const ITEMS = [
  { to: ROUTES.account, label: 'My account', icon: LayoutDashboard },
  { to: ROUTES.orders, label: 'My orders', icon: ReceiptText },
  { to: ROUTES.reservations, label: 'My reservations', icon: CalendarDays },
  { to: ROUTES.favorites, label: 'Favorites', icon: Heart },
]

/** Avatar button with a dropdown; closes on outside click, Escape and selection. */
export function AccountMenu({ user }: { user: User }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const logout = useLogout()
  const navigate = useNavigate()

  useEffect(() => {
    if (!open) return
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Account menu for ${user.name}`}
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-1.5 rounded-full p-0.5 pr-2 transition-colors hover:bg-navy/5"
      >
        <UserAvatar name={user.name} />
        <ChevronDown className={cn('size-4 text-muted transition-transform', open && 'rotate-180')} aria-hidden="true" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-64 origin-top-right overflow-hidden rounded-xl border border-line bg-white shadow-2xl motion-safe:animate-[pop-in_140ms_ease-out]"
        >
          <div className="border-b border-line bg-beige-50 px-4 py-3">
            <p className="truncate font-semibold text-navy">{user.name}</p>
            <p className="truncate text-sm text-muted">{user.email}</p>
          </div>
          <div className="p-1.5">
            {(user.role === 'seller' ? [SELLER_ITEM, ...ITEMS] : ITEMS).map((item) => (
              <Link
                key={item.to}
                to={item.to}
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-ink hover:bg-beige-50 hover:text-navy"
              >
                <item.icon className="size-4 text-turquoise-700" aria-hidden="true" />
                {item.label}
              </Link>
            ))}
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                // Leave protected pages first so route guards don't bounce to the login page.
                setOpen(false)
                navigate(ROUTES.home)
                logout.mutate(undefined, {
                  onSuccess: () => toast({ tone: 'info', title: 'You’re logged out', description: 'See you soon!' }),
                })
              }}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-ink hover:bg-red-50 hover:text-red-700"
            >
              <LogOut className="size-4" aria-hidden="true" />
              Log out
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
