import { useState, type ReactNode } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, ArrowRight, Check, Clock, Loader2, MapPin, Phone, Store } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { TUNISIAN_GOVERNORATES } from '@/config/commerce'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { getErrorMessage } from '@/lib/api-error'
import { cn } from '@/lib/cn'
import { formatLocation } from '@/lib/format'
import { toast } from '@/lib/toast-store'
import type { WeeklyHoursDay } from '@/types/seller'
import { useSession } from '@/features/auth/hooks/useSession'
import { useCategories } from '@/features/catalog/hooks/useCategories'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { inputClassName } from '@/components/ui/input-styles'
import { TextField } from '@/components/ui/TextField'
import { WeeklyHoursField } from '../components/WeeklyHoursField'
import { useCreateShop } from '../hooks/useSeller'
import { ONBOARDING_STEPS, onboardingSchema, toShopInput, type OnboardingValues } from '../lib/onboarding-schema'
import { defaultWeeklyHours, groupOpeningHours } from '../lib/opening-hours'

const DESCRIPTION_MAX = 200

export function OnboardingPage() {
  useDocumentTitle('Open your shop')
  const { user } = useSession()
  const createShop = useCreateShop()
  const { data: categories = [] } = useCategories()
  const [stepIndex, setStepIndex] = useState(0)
  const step = ONBOARDING_STEPS[stepIndex]
  const isLast = stepIndex === ONBOARDING_STEPS.length - 1

  const {
    register,
    control,
    setValue,
    trigger,
    handleSubmit,
    formState: { errors },
  } = useForm<OnboardingValues>({
    resolver: zodResolver(onboardingSchema),
    mode: 'onTouched',
    defaultValues: {
      name: '',
      categorySlug: '',
      description: '',
      city: user?.city ?? '',
      phone: user?.phone ?? '',
      whatsapp: '',
      email: '',
      hours: defaultWeeklyHours(),
    },
  })
  const values = useWatch({ control })
  const categoryName = categories.find((item) => item.slug === values.categorySlug)?.name

  const goTo = (index: number) => {
    setStepIndex(index)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const next = async () => {
    if (await trigger([...step.fields])) goTo(stepIndex + 1)
  }

  const submit = handleSubmit((form) =>
    createShop.mutate(toShopInput(form), {
      // SellerLayout redirects to the verification step once the new shop lands in the query cache.
      onSuccess: (shop) => toast({ title: `${shop.name} is live!`, description: 'Customers can now find your shop.' }),
    }),
  )

  return (
    <Container className="py-10 sm:py-14">
      <div className="mx-auto max-w-3xl">
        <p className="text-sm font-semibold tracking-wide text-turquoise-700 uppercase">Seller onboarding</p>
        <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">Open your shop on Win Nal9ah</h1>
        <p className="mt-2 text-muted">Four short steps. You can request the verified badge right after.</p>

        <ol className="mt-8 grid grid-cols-4 gap-2" aria-label="Onboarding progress">
          {ONBOARDING_STEPS.map((item, index) => {
            const done = index < stepIndex
            const current = index === stepIndex
            return (
              <li key={item.id} aria-current={current ? 'step' : undefined}>
                <button
                  type="button"
                  disabled={!done}
                  onClick={() => goTo(index)}
                  className="group w-full text-left disabled:cursor-default"
                >
                  <span
                    className={cn(
                      'block h-1.5 rounded-full transition-colors',
                      done || current ? 'bg-turquoise' : 'bg-line',
                    )}
                  />
                  <span
                    className={cn(
                      'mt-2 flex items-center gap-1.5 text-xs font-semibold sm:text-sm',
                      current ? 'text-navy' : done ? 'text-turquoise-700 group-hover:underline' : 'text-muted',
                    )}
                  >
                    {done && <Check className="size-3.5 shrink-0" aria-hidden="true" />}
                    <span className="truncate">{item.title}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ol>

        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            if (isLast) void submit(event)
            else void next()
          }}
          className="mt-8 rounded-xl border border-line bg-white p-5 shadow-card sm:p-8"
        >
          <h2 className="font-sans text-xl font-semibold text-navy">
            <span className="text-muted">Step {stepIndex + 1} of {ONBOARDING_STEPS.length} · </span>
            {step.title}
          </h2>

          <div className="mt-6 space-y-5">
            {step.id === 'details' && (
              <>
                <TextField
                  label="Shop name"
                  placeholder="e.g. Dar Fakhar"
                  error={errors.name?.message}
                  {...register('name')}
                />
                <div>
                  <label htmlFor="shop-category" className="mb-1.5 block text-sm font-semibold text-ink">
                    Category
                  </label>
                  <select
                    id="shop-category"
                    aria-invalid={Boolean(errors.categorySlug)}
                    className={inputClassName(Boolean(errors.categorySlug))}
                    {...register('categorySlug')}
                  >
                    <option value="">Choose…</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.slug}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                  {errors.categorySlug && (
                    <p className="mt-1.5 text-sm font-medium text-red-700">{errors.categorySlug.message}</p>
                  )}
                </div>
                <div>
                  <div className="mb-1.5 flex items-baseline justify-between">
                    <label htmlFor="shop-description" className="text-sm font-semibold text-ink">
                      Short description
                    </label>
                    <span className="text-xs text-muted tabular-nums">
                      {values.description?.length ?? 0}/{DESCRIPTION_MAX}
                    </span>
                  </div>
                  <textarea
                    id="shop-description"
                    rows={3}
                    maxLength={DESCRIPTION_MAX}
                    placeholder="What you make or offer, and what makes it special."
                    aria-invalid={Boolean(errors.description)}
                    className={cn(inputClassName(Boolean(errors.description)), 'h-auto py-3')}
                    {...register('description')}
                  />
                  {errors.description && (
                    <p className="mt-1.5 text-sm font-medium text-red-700">{errors.description.message}</p>
                  )}
                </div>
              </>
            )}

            {step.id === 'location' && (
              <div className="grid gap-5 sm:grid-cols-2">
                <TextField label="City or town" autoComplete="address-level2" error={errors.city?.message} {...register('city')} />
                <div>
                  <label htmlFor="shop-governorate" className="mb-1.5 block text-sm font-semibold text-ink">
                    Governorate
                  </label>
                  <select
                    id="shop-governorate"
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
                <TextField
                  label="Phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="20 123 456"
                  error={errors.phone?.message}
                  {...register('phone')}
                />
                <TextField
                  label="WhatsApp (optional)"
                  type="tel"
                  placeholder="Same as phone"
                  hint="Leave empty to use your phone number."
                  error={errors.whatsapp?.message}
                  {...register('whatsapp')}
                />
                <TextField
                  className="sm:col-span-2"
                  label="Public email (optional)"
                  type="email"
                  placeholder="contact@yourshop.tn"
                  error={errors.email?.message}
                  {...register('email')}
                />
              </div>
            )}

            {step.id === 'hours' && (
              <>
                <p className="text-sm text-muted">Shown on your shop page. You can change them later.</p>
                <WeeklyHoursField control={control} register={register} setValue={setValue} errors={errors} />
              </>
            )}

            {step.id === 'review' && (
              <dl className="divide-y divide-line rounded-xl border border-line">
                <ReviewRow icon={Store} label="Shop" onEdit={() => goTo(0)}>
                  <span className="block font-semibold text-navy">{values.name}</span>
                  <span className="block text-sm text-muted">{categoryName}</span>
                  <span className="mt-1 block text-sm">{values.description}</span>
                </ReviewRow>
                <ReviewRow icon={MapPin} label="Location" onEdit={() => goTo(1)}>
                  {values.city && values.governorate
                    ? formatLocation({ city: values.city, governorate: values.governorate })
                    : '—'}
                </ReviewRow>
                <ReviewRow icon={Phone} label="Contact" onEdit={() => goTo(1)}>
                  <span className="block">{values.phone}</span>
                  <span className="block text-sm text-muted">WhatsApp: {values.whatsapp || values.phone}</span>
                  {values.email && <span className="block text-sm text-muted">{values.email}</span>}
                </ReviewRow>
                <ReviewRow icon={Clock} label="Hours" onEdit={() => goTo(2)}>
                  <ul className="text-sm">
                    {groupOpeningHours((values.hours ?? []) as WeeklyHoursDay[]).map((entry) => (
                      <li key={entry.days} className="flex justify-between gap-4">
                        <span>{entry.days}</span>
                        <span className={entry.hours ? 'tabular-nums' : 'text-muted'}>{entry.hours ?? 'Closed'}</span>
                      </li>
                    ))}
                  </ul>
                </ReviewRow>
              </dl>
            )}
          </div>

          {createShop.isError && (
            <p role="alert" className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-800 ring-1 ring-red-200">
              {getErrorMessage(createShop.error)}
            </p>
          )}

          <div className="mt-8 flex items-center justify-between gap-3 border-t border-line pt-6">
            {stepIndex > 0 ? (
              <Button variant="ghost" onClick={() => goTo(stepIndex - 1)}>
                <ArrowLeft className="size-4" aria-hidden="true" />
                Back
              </Button>
            ) : (
              <span />
            )}
            <Button type="submit" variant={isLast ? 'primary' : 'secondary'} disabled={createShop.isPending}>
              {createShop.isPending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
              {isLast ? (createShop.isPending ? 'Creating your shop…' : 'Create my shop') : 'Continue'}
              {!isLast && <ArrowRight className="size-4" aria-hidden="true" />}
            </Button>
          </div>
        </form>
      </div>
    </Container>
  )
}

function ReviewRow({
  icon: Icon,
  label,
  onEdit,
  children,
}: {
  icon: typeof Store
  label: string
  onEdit: () => void
  children: ReactNode
}) {
  return (
    <div className="flex gap-4 p-4">
      <Icon className="mt-0.5 size-5 shrink-0 text-turquoise-700" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <dt className="text-xs font-semibold tracking-wide text-muted uppercase">{label}</dt>
        <dd className="mt-1 text-ink">{children}</dd>
      </div>
      <button type="button" onClick={onEdit} className="self-start text-sm font-semibold text-turquoise-700 hover:underline">
        Edit<span className="sr-only"> {label.toLowerCase()}</span>
      </button>
    </div>
  )
}
