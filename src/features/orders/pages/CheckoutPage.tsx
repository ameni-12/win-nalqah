import type { ReactNode } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Banknote, Check, Loader2, Lock, Package, ShoppingBag, Store, Truck } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { deliveryFeeFor, FREE_DELIVERY_THRESHOLD, TUNISIAN_GOVERNORATES } from '@/config/commerce'
import { paths, ROUTES } from '@/config/routes'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { getErrorMessage } from '@/lib/api-error'
import { cn } from '@/lib/cn'
import { formatPrice } from '@/lib/format'
import { toast } from '@/lib/toast-store'
import type { FulfilmentMethod, User } from '@/types/account'
import { useSession } from '@/features/auth/hooks/useSession'
import { cartActions, groupByShop, useCartState, type CartGroup } from '@/features/cart/lib/cart-store'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { Button } from '@/components/ui/Button'
import { buttonStyles } from '@/components/ui/button-styles'
import { Container } from '@/components/ui/Container'
import { EmptyState } from '@/components/ui/EmptyState'
import { MediaImage } from '@/components/ui/MediaImage'
import { inputClassName } from '@/components/ui/input-styles'
import { TextField } from '@/components/ui/TextField'
import { QuoteChangesNotice } from '../components/QuoteChangesNotice'
import { useCartQuote } from '../hooks/useCartQuote'
import { usePlaceOrder } from '../hooks/useOrders'
import { checkoutSchema, type CheckoutValues } from '../lib/checkout-schema'

const FULFILMENT_OPTIONS: { value: FulfilmentMethod; title: string; description: string; icon: typeof Truck }[] = [
  { value: 'delivery', title: 'Home delivery', description: 'Pay cash when it arrives', icon: Truck },
  { value: 'pickup', title: 'Pick up in store', description: 'Free · pay at the shop', icon: Store },
]

export function CheckoutPage() {
  const { shopId = '' } = useParams()
  const { items } = useCartState()
  const { user } = useSession()
  const group = groupByShop(items).find((item) => item.shop.id === shopId)
  useDocumentTitle('Checkout')

  if (!group || !user) {
    return (
      <Container className="py-16">
        <EmptyState
          icon={ShoppingBag}
          title="Nothing to check out"
          description="Your cart has no items from this shop. Add something you love and come back."
          action={
            <Link to={ROUTES.products} className={buttonStyles({ variant: 'secondary' })}>
              Browse products
            </Link>
          }
        />
      </Container>
    )
  }

  return <CheckoutForm group={group} user={user} />
}

function CheckoutForm({ group, user }: { group: CartGroup; user: User }) {
  const navigate = useNavigate()
  const placeOrder = usePlaceOrder()
  const quote = useCartQuote(group.shop.id, group.items)
  const hasQuoteChanges = Boolean(quote.data?.hasChanges)
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      name: user.name,
      phone: user.phone ?? '',
      fulfilment: 'delivery',
      street: '',
      city: user.city ?? '',
      governorate: '',
      note: '',
    },
  })
  const fulfilment = useWatch({ control, name: 'fulfilment' })
  const deliveryFee = deliveryFeeFor(group.subtotal, fulfilment)
  const total = group.subtotal + deliveryFee

  const onSubmit = handleSubmit((values) =>
    placeOrder.mutate(
      {
        shopId: group.shop.id,
        items: group.items.map(({ productId, variantId, quantity, price }) => ({ productId, variantId, quantity, price })),
        fulfilment: values.fulfilment,
        contact: { name: values.name, phone: values.phone },
        address:
          values.fulfilment === 'delivery'
            ? { street: values.street, city: values.city, governorate: values.governorate }
            : undefined,
        note: values.note,
      },
      {
        onSuccess: (order) => {
          cartActions.clearShop(group.shop.id)
          toast({ title: `Order ${order.number} placed!`, description: `${group.shop.name} will confirm it shortly.` })
          navigate(`${paths.order(order.id)}?placed=1`, { replace: true })
        },
        // Something changed server-side since the last quote: refresh it so the notice explains what.
        onError: () => void quote.refetch(),
      },
    ),
  )

  return (
    <Container className="pt-6 pb-16">
      <Breadcrumbs items={[{ label: 'Home', to: ROUTES.home }, { label: 'Cart' }, { label: 'Checkout' }]} />
      <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">Checkout</h1>
      <p className="mt-2 text-muted">
        Ordering from{' '}
        <Link to={paths.shop(group.shop.id)} className="font-semibold text-navy hover:underline">
          {group.shop.name}
        </Link>
      </p>

      <form onSubmit={onSubmit} noValidate className="mt-8 grid gap-8 lg:grid-cols-[1fr_24rem] lg:gap-12">
        <div className="space-y-6">
          {quote.data && hasQuoteChanges && (
            <QuoteChangesNotice
              quote={quote.data}
              items={group.items}
              isUpdating={quote.isFetching}
              onAccept={() => {
                cartActions.applyQuote(quote.data)
                placeOrder.reset()
                toast({ tone: 'info', title: 'Cart updated', description: 'Review the new total before placing your order.' })
              }}
            />
          )}
          <Step number={1} title="Contact details">
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField label="Full name" autoComplete="name" error={errors.name?.message} {...register('name')} />
              <TextField
                label="Phone"
                type="tel"
                autoComplete="tel"
                placeholder="20 123 456"
                hint="The shop calls this number to confirm."
                error={errors.phone?.message}
                {...register('phone')}
              />
            </div>
          </Step>

          <Step number={2} title="How do you want to receive it?">
            <div role="radiogroup" aria-label="Delivery method" className="grid gap-3 sm:grid-cols-2">
              {FULFILMENT_OPTIONS.map((option) => {
                const isSelected = fulfilment === option.value
                const fee = deliveryFeeFor(group.subtotal, option.value)
                return (
                  <label
                    key={option.value}
                    className={cn(
                      'relative flex cursor-pointer items-start gap-3 rounded-xl border-2 bg-white p-4 transition-all',
                      'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-turquoise',
                      isSelected ? 'border-navy shadow-card' : 'border-line hover:border-navy/30',
                    )}
                  >
                    <input
                      type="radio"
                      className="sr-only"
                      checked={isSelected}
                      onChange={() => setValue('fulfilment', option.value, { shouldValidate: false })}
                    />
                    <span
                      className={cn(
                        'flex size-10 shrink-0 items-center justify-center rounded-lg transition-colors',
                        isSelected ? 'bg-navy text-amber' : 'bg-beige text-brown',
                      )}
                    >
                      <option.icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="flex-1">
                      <span className="block font-semibold text-navy">{option.title}</span>
                      <span className="block text-sm text-muted">{option.description}</span>
                      <span className="mt-1 block text-sm font-semibold text-turquoise-700">
                        {fee === 0 ? 'Free' : formatPrice(fee)}
                      </span>
                    </span>
                    {isSelected && (
                      <span className="flex size-5 items-center justify-center rounded-full bg-turquoise text-navy">
                        <Check className="size-3.5" aria-hidden="true" />
                      </span>
                    )}
                  </label>
                )
              })}
            </div>
          </Step>

          {fulfilment === 'delivery' ? (
            <Step number={3} title="Delivery address">
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField
                  className="sm:col-span-2"
                  label="Street address"
                  autoComplete="street-address"
                  placeholder="Building, street, neighbourhood"
                  error={errors.street?.message}
                  {...register('street')}
                />
                <TextField label="City" autoComplete="address-level2" error={errors.city?.message} {...register('city')} />
                <div>
                  <label htmlFor="governorate" className="mb-1.5 block text-sm font-semibold text-ink">
                    Governorate
                  </label>
                  <select
                    id="governorate"
                    aria-invalid={Boolean(errors.governorate)}
                    className={inputClassName(Boolean(errors.governorate))}
                    {...register('governorate')}
                  >
                    <option value="">Choose…</option>
                    {TUNISIAN_GOVERNORATES.map((name) => (
                      <option key={name}>{name}</option>
                    ))}
                  </select>
                  {errors.governorate && (
                    <p className="mt-1.5 text-sm font-medium text-red-700">{errors.governorate.message}</p>
                  )}
                </div>
              </div>
            </Step>
          ) : (
            <Step number={3} title="Pickup">
              <p className="flex items-start gap-3 text-ink">
                <Store className="mt-0.5 size-5 shrink-0 text-turquoise-700" aria-hidden="true" />
                <span>
                  Collect your order from <strong>{group.shop.name}</strong> once it’s marked “Ready”.{' '}
                  <Link to={`${paths.shop(group.shop.id)}#about`} className="font-semibold text-turquoise-700 hover:underline">
                    See address and opening hours
                  </Link>
                </span>
              </p>
            </Step>
          )}

          <Step number={4} title="Note for the shop (optional)">
            <textarea
              rows={3}
              placeholder="Gift wrapping, preferred delivery time…"
              aria-label="Note for the shop"
              className={cn(inputClassName(Boolean(errors.note)), 'h-auto py-3')}
              {...register('note')}
            />
            {errors.note && <p className="mt-1.5 text-sm font-medium text-red-700">{errors.note.message}</p>}
          </Step>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-xl border border-line bg-white">
            <h2 className="border-b border-line px-5 py-4 font-sans text-lg font-semibold text-navy">Order summary</h2>
            <ul className="max-h-72 divide-y divide-line overflow-y-auto px-5">
              {group.items.map((item) => (
                <li key={item.variantId} className="flex items-center gap-3 py-3">
                  <span className="relative shrink-0">
                    <MediaImage src={item.image} alt="" fallbackIcon={Package} className="size-14 rounded-lg" />
                    <span className="absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full bg-navy text-[0.7rem] font-bold text-white">
                      {item.quantity}
                    </span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-navy">{item.name}</span>
                    <span className="block text-xs text-muted">{item.variantLabel}</span>
                  </span>
                  <span className="text-sm font-semibold tabular-nums">{formatPrice(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <dl className="space-y-2 border-t border-line px-5 py-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">Subtotal</dt>
                <dd className="font-medium tabular-nums">{formatPrice(group.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">{fulfilment === 'delivery' ? 'Delivery' : 'Pickup'}</dt>
                <dd className="font-medium tabular-nums">{deliveryFee === 0 ? 'Free' : formatPrice(deliveryFee)}</dd>
              </div>
              {fulfilment === 'delivery' && deliveryFee > 0 && (
                <p className="text-xs text-muted">Free delivery from {formatPrice(FREE_DELIVERY_THRESHOLD)}.</p>
              )}
              <div className="flex justify-between border-t border-line pt-3 text-base">
                <dt className="font-semibold text-navy">Total</dt>
                <dd className="text-xl font-semibold text-navy tabular-nums">{formatPrice(total)}</dd>
              </div>
            </dl>
            <div className="border-t border-line p-5">
              {placeOrder.isError && (
                <p role="alert" className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-800 ring-1 ring-red-200">
                  {getErrorMessage(placeOrder.error)}
                </p>
              )}
              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={placeOrder.isPending || quote.isPending || hasQuoteChanges}
              >
                {placeOrder.isPending ? (
                  <Loader2 className="size-5 animate-spin" aria-hidden="true" />
                ) : (
                  <Lock className="size-4.5" aria-hidden="true" />
                )}
                {placeOrder.isPending ? 'Placing order…' : `Place order · ${formatPrice(total)}`}
              </Button>
              <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted">
                <Banknote className="size-4" aria-hidden="true" />
                {fulfilment === 'delivery' ? 'Pay cash on delivery — no card needed' : 'Pay at the shop when you collect'}
              </p>
            </div>
          </div>
        </aside>
      </form>
    </Container>
  )
}

function Step({ number, title, children }: { number: number; title: string; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-line bg-white p-5 sm:p-6" aria-labelledby={`step-${number}`}>
      <h2 id={`step-${number}`} className="mb-4 flex items-center gap-3 font-sans text-lg font-semibold text-navy">
        <span className="flex size-7 items-center justify-center rounded-full bg-navy text-sm text-amber">{number}</span>
        {title}
      </h2>
      {children}
    </section>
  )
}
