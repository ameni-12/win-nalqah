import type { ReactNode } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight, BadgeCheck, Clock, Loader2, PartyPopper, ShieldCheck, XCircle } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { Link, useLocation } from 'react-router-dom'
import { ROUTES } from '@/config/routes'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { getErrorMessage } from '@/lib/api-error'
import { cn } from '@/lib/cn'
import { toast } from '@/lib/toast-store'
import { Button } from '@/components/ui/Button'
import { buttonStyles } from '@/components/ui/button-styles'
import { inputClassName } from '@/components/ui/input-styles'
import { TextField } from '@/components/ui/TextField'
import { useMyShop, useRequestVerification } from '../hooks/useSeller'
import { canRequestVerification, VERIFICATION_DOCUMENTS, verificationSchema, type VerificationValues } from '../lib/verification'

const dateFormatter = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

export function VerificationPage() {
  useDocumentTitle('Shop verification')
  const { data: shop } = useMyShop()
  const location = useLocation()
  const fromOnboarding = Boolean((location.state as { fromOnboarding?: boolean } | null)?.fromOnboarding)
  if (!shop) return null

  const { status, request, rejectionReason } = shop.verification
  const documentLabel = VERIFICATION_DOCUMENTS.find((item) => item.value === request?.document)?.label

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
      <div className="space-y-6">
        {fromOnboarding && status === 'unverified' && (
          <div className="flex gap-4 rounded-xl bg-turquoise-50 p-5 ring-1 ring-turquoise/30">
            <PartyPopper className="size-6 shrink-0 text-turquoise-700" aria-hidden="true" />
            <div>
              <p className="font-semibold text-navy">Your shop is created and visible to customers.</p>
              <p className="mt-1 text-sm text-ink/80">
                One last optional step: ask for the verified badge, or{' '}
                <Link to={ROUTES.seller} className="font-semibold text-turquoise-700 hover:underline">
                  skip to your dashboard
                </Link>
                .
              </p>
            </div>
          </div>
        )}

        {status === 'verified' && (
          <StatusPanel icon={BadgeCheck} tone="good" title="Your shop is verified">
            Customers see the verified badge on your shop page and in search results
            {shop.verification.reviewedAt && <> since {dateFormatter.format(new Date(shop.verification.reviewedAt))}</>}.
          </StatusPanel>
        )}
        {status === 'pending' && request && (
          <StatusPanel icon={Clock} tone="warning" title="Your request is being reviewed">
            We received your {documentLabel} ({request.registrationNumber}) on{' '}
            {dateFormatter.format(new Date(request.submittedAt))}. Reviews usually take two working days; we’ll notify
            you here.
          </StatusPanel>
        )}
        {status === 'rejected' && (
          <StatusPanel icon={XCircle} tone="critical" title="Your last request was declined">
            {rejectionReason ?? 'The document could not be matched to your shop.'} You can correct it and submit again
            below.
          </StatusPanel>
        )}

        {canRequestVerification(status) && <VerificationForm />}
      </div>

      <aside className="h-fit rounded-xl border border-line bg-white p-5">
        <ShieldCheck className="size-6 text-turquoise-700" aria-hidden="true" />
        <h2 className="mt-3 font-sans text-lg font-semibold text-navy">Why get verified?</h2>
        <ul className="mt-3 space-y-2 text-sm text-ink/80">
          <li>A verified badge on your shop page, cards and search results.</li>
          <li>Customers trust verified shops for bookings and cash-on-delivery orders.</li>
          <li>Your documents are only seen by the Win Nal9ah review team.</li>
        </ul>
      </aside>
    </div>
  )
}

const TONES = {
  good: 'bg-turquoise-50 ring-turquoise/30 text-turquoise-700',
  warning: 'bg-amber/15 ring-amber/40 text-brown',
  critical: 'bg-red-50 ring-red-200 text-red-700',
}

function StatusPanel({
  icon: Icon,
  tone,
  title,
  children,
}: {
  icon: typeof Clock
  tone: keyof typeof TONES
  title: string
  children: ReactNode
}) {
  return (
    <div role="status" className={cn('flex gap-4 rounded-xl p-5 ring-1', TONES[tone])}>
      <Icon className="size-6 shrink-0" aria-hidden="true" />
      <div>
        <p className="font-semibold text-navy">{title}</p>
        <p className="mt-1 text-sm text-ink/80">{children}</p>
        {tone === 'good' && (
          <Link to={ROUTES.seller} className={buttonStyles({ variant: 'outline', size: 'sm' }, 'mt-4')}>
            Back to dashboard
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        )}
      </div>
    </div>
  )
}

function VerificationForm() {
  const requestVerification = useRequestVerification()
  const {
    register,
    control,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm<VerificationValues>({
    resolver: zodResolver(verificationSchema),
    defaultValues: { document: 'rne_extract', registrationNumber: '', note: '' },
  })
  const document = useWatch({ control, name: 'document' })
  const selected = VERIFICATION_DOCUMENTS.find((item) => item.value === document)

  const onSubmit = handleSubmit(({ document: kind, registrationNumber, note }) =>
    requestVerification.mutate(
      { document: kind, registrationNumber, note: note || undefined },
      { onSuccess: () => toast({ title: 'Verification requested', description: 'We’ll review it within two working days.' }) },
    ),
  )

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5 rounded-xl border border-line bg-white p-5 shadow-card sm:p-8">
      <div>
        <h1 className="text-2xl font-semibold">Request the verified badge</h1>
        <p className="mt-1 text-sm text-muted">Tell us which official document identifies your business.</p>
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-ink">Document</legend>
        <div className="grid gap-3 sm:grid-cols-3">
          {VERIFICATION_DOCUMENTS.map((option) => {
            const isSelected = option.value === document
            return (
              <label
                key={option.value}
                className={cn(
                  'flex cursor-pointer flex-col gap-1 rounded-xl border-2 bg-white p-4 transition-all',
                  'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-turquoise',
                  isSelected ? 'border-navy shadow-card' : 'border-line hover:border-navy/30',
                )}
              >
                <input
                  type="radio"
                  className="sr-only"
                  checked={isSelected}
                  onChange={() => setValue('document', option.value)}
                />
                <span className="font-semibold text-navy">{option.label}</span>
                <span className="text-xs leading-snug text-muted">{option.hint}</span>
              </label>
            )
          })}
        </div>
      </fieldset>

      <TextField
        label="Registration number"
        placeholder={selected?.value === 'tax_card' ? '1234567A' : 'B0123456789'}
        autoCapitalize="characters"
        error={errors.registrationNumber?.message}
        {...register('registrationNumber')}
      />

      <div>
        <label htmlFor="verification-note" className="mb-1.5 block text-sm font-semibold text-ink">
          Note for the reviewer (optional)
        </label>
        <textarea
          id="verification-note"
          rows={3}
          className={cn(inputClassName(Boolean(errors.note)), 'h-auto py-3')}
          {...register('note')}
        />
        {errors.note && <p className="mt-1.5 text-sm font-medium text-red-700">{errors.note.message}</p>}
      </div>

      <p className="rounded-lg bg-beige-50 px-4 py-3 text-sm text-muted">
        Document upload arrives with media storage. For now, the review team checks the number against the public
        register.
      </p>

      <div>
        <label className="flex items-start gap-3 text-sm text-ink">
          <input
            type="checkbox"
            className="mt-0.5 size-4.5 rounded border-line accent-navy"
            aria-invalid={Boolean(errors.confirm)}
            {...register('confirm')}
          />
          <span>I confirm this information is accurate and belongs to my business.</span>
        </label>
        {errors.confirm && <p className="mt-1.5 text-sm font-medium text-red-700">{errors.confirm.message}</p>}
      </div>

      {requestVerification.isError && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-800 ring-1 ring-red-200">
          {getErrorMessage(requestVerification.error)}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={requestVerification.isPending}>
          {requestVerification.isPending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          {requestVerification.isPending ? 'Sending…' : 'Submit for review'}
        </Button>
        <Link to={ROUTES.seller} className={buttonStyles({ variant: 'ghost' })}>
          Later
        </Link>
      </div>
    </form>
  )
}
