import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight, CalendarDays, Heart, Loader2, ReceiptText, Store, Truck, type LucideIcon } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { paths, ROUTES } from '@/config/routes'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { getErrorMessage } from '@/lib/api-error'
import { toast } from '@/lib/toast-store'
import type { User } from '@/types/account'
import { useSession, useUpdateProfile } from '@/features/auth/hooks/useSession'
import { profileSchema, type ProfileValues } from '@/features/auth/lib/auth-schemas'
import { useFavorites } from '@/features/favorites/hooks/useFavorites'
import { OrderStatusBadge } from '@/features/orders/components/OrderStatusBadge'
import { useMyOrders } from '@/features/orders/hooks/useOrders'
import { useMyReservations } from '@/features/reservations/hooks/useReservations'
import { isActiveReservation } from '@/features/reservations/lib/reservation-rules'
import { isActiveOrder } from '@/features/orders/lib/order-status'
import { Button } from '@/components/ui/Button'
import { buttonStyles } from '@/components/ui/button-styles'
import { TextField } from '@/components/ui/TextField'

export function AccountOverviewPage() {
  useDocumentTitle('My account')
  const { user } = useSession()
  const { data: orders } = useMyOrders()
  const { data: reservations } = useMyReservations()
  const favorites = useFavorites()
  if (!user) return null

  const activeOrders = orders?.filter(isActiveOrder) ?? []
  const stats: { label: string; value: string | number; icon: LucideIcon; to: string }[] = [
    { label: 'Orders', value: orders?.length ?? '—', icon: ReceiptText, to: ROUTES.orders },
    { label: 'In progress', value: orders ? activeOrders.length : '—', icon: Truck, to: ROUTES.orders },
    {
      label: 'Bookings',
      value: reservations ? reservations.filter(isActiveReservation).length : '—',
      icon: CalendarDays,
      to: ROUTES.reservations,
    },
    { label: 'Favorites', value: favorites.length, icon: Heart, to: ROUTES.favorites },
  ]

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_24rem]">
      <div className="space-y-8">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Account summary">
          {stats.map((stat) => (
            <li key={stat.label}>
              <Link
                to={stat.to}
                className="group block h-full rounded-xl border border-line bg-white p-4 transition-all hover:-translate-y-0.5 hover:shadow-card sm:p-5"
              >
                <span className="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted uppercase">
                  <stat.icon className="size-4 text-turquoise-700" aria-hidden="true" />
                  {stat.label}
                </span>
                <span className="mt-2 block font-display text-3xl font-semibold text-navy">{stat.value}</span>
              </Link>
            </li>
          ))}
        </ul>

        {user.role === 'seller' && (
          <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-amber/30 to-beige p-6">
            <Store className="absolute -right-4 -bottom-4 size-32 text-brown/10" aria-hidden="true" />
            <p className="font-display text-2xl font-semibold text-navy">Your seller workspace</p>
            <p className="mt-2 max-w-lg text-ink/80">
              See today’s orders and bookings, your revenue and your verification status. New here? Open your shop in
              four short steps.
            </p>
            <Link to={ROUTES.seller} className={buttonStyles({ variant: 'secondary', size: 'sm' }, 'mt-4')}>
              Open seller workspace
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        )}

        <section aria-labelledby="active-orders-title">
          <div className="flex items-end justify-between">
            <h2 id="active-orders-title" className="text-2xl font-semibold">
              Active orders
            </h2>
            <Link to={ROUTES.orders} className="text-sm font-semibold text-turquoise-700 hover:underline">
              All orders
            </Link>
          </div>
          {activeOrders.length ? (
            <ul className="mt-4 space-y-3">
              {activeOrders.slice(0, 3).map((order) => (
                <li key={order.id}>
                  <Link
                    to={paths.order(order.id)}
                    className="group flex items-center gap-4 rounded-xl border border-line bg-white p-4 transition-shadow hover:shadow-card"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-navy">{order.shop.name}</p>
                      <p className="text-sm text-muted">{order.number}</p>
                    </div>
                    <OrderStatusBadge status={order.status} />
                    <ArrowRight className="size-4 text-muted transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 rounded-xl border border-dashed border-line bg-white p-6 text-muted">
              Nothing on its way right now.{' '}
              <Link to={ROUTES.products} className="font-semibold text-turquoise-700 hover:underline">
                Find something you’ll love
              </Link>
              .
            </p>
          )}
        </section>
      </div>

      <ProfileForm user={user} />
    </div>
  )
}

function ProfileForm({ user }: { user: User }) {
  const update = useUpdateProfile()
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user.name, phone: user.phone ?? '', city: user.city ?? '' },
  })

  const onSubmit = handleSubmit((values) =>
    update.mutate(values, {
      onSuccess: (saved) => {
        reset({ name: saved.name, phone: saved.phone ?? '', city: saved.city ?? '' })
        toast({ title: 'Profile updated' })
      },
    }),
  )

  return (
    <section aria-labelledby="profile-title" className="self-start rounded-xl border border-line bg-white p-5 sm:p-6">
      <h2 id="profile-title" className="font-sans text-lg font-semibold text-navy">
        Profile
      </h2>
      <p className="mt-1 text-sm text-muted">Used to pre-fill checkout. Shops only see it for your orders.</p>
      <form onSubmit={onSubmit} noValidate className="mt-5 space-y-4">
        <TextField label="Full name" autoComplete="name" error={errors.name?.message} {...register('name')} />
        <TextField label="Email" value={user.email} readOnly disabled hint="Contact support to change your email." />
        <TextField
          label="Phone"
          type="tel"
          autoComplete="tel"
          placeholder="20 123 456"
          error={errors.phone?.message}
          {...register('phone')}
        />
        <TextField label="City" autoComplete="address-level2" error={errors.city?.message} {...register('city')} />
        {update.isError && <p className="text-sm font-medium text-red-700">{getErrorMessage(update.error)}</p>}
        <Button type="submit" className="w-full" disabled={!isDirty || update.isPending}>
          {update.isPending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          Save changes
        </Button>
      </form>
    </section>
  )
}
