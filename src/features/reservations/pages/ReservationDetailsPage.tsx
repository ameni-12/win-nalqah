import { useState, type ReactNode } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  CalendarDays,
  CalendarPlus,
  Clock,
  Loader2,
  Phone,
  ReceiptText,
  StickyNote,
  Users,
  Wallet,
  Wrench,
} from 'lucide-react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { paths, ROUTES } from '@/config/routes'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { getErrorMessage } from '@/lib/api-error'
import { formatDuration, formatPrice, formatRelativeSlot, formatServicePrice, formatTime } from '@/lib/format'
import { toast } from '@/lib/toast-store'
import type { Reservation } from '@/types/account'
import { Button } from '@/components/ui/Button'
import { buttonStyles } from '@/components/ui/button-styles'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { MediaImage } from '@/components/ui/MediaImage'
import { ReservationStatusBadge } from '../components/ReservationStatusBadge'
import { useCancelReservation, useReservation, useRespondToProposal } from '../hooks/useReservations'
import { downloadReservationIcs } from '../lib/calendar'
import { canCancelReservation, isActiveReservation } from '../lib/reservation-rules'
import { RESERVATION_STATUS } from '../lib/reservation-status'

const dateTimeFormatter = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

export function ReservationDetailsPage() {
  const { reservationId = '' } = useParams()
  const { data: reservation, isPending, isError, refetch } = useReservation(reservationId)
  useDocumentTitle(reservation ? `Booking ${reservation.number}` : 'Booking')

  if (isPending) return <div className="h-96 animate-pulse rounded-xl bg-beige-200/60" aria-busy="true" />
  if (isError) return <ErrorState onRetry={() => void refetch()} />
  if (!reservation) {
    return (
      <EmptyState
        icon={CalendarDays}
        title="Booking not found"
        description="This booking doesn’t exist or belongs to another account."
        action={
          <Link to={ROUTES.reservations} className={buttonStyles({ variant: 'secondary' })}>
            Back to my reservations
          </Link>
        }
      />
    )
  }

  return <ReservationView reservation={reservation} />
}

function ReservationView({ reservation }: { reservation: Reservation }) {
  const [params] = useSearchParams()
  const justBooked = params.get('booked') === '1'
  const status = RESERVATION_STATUS[reservation.status]
  const total = reservation.service.price === null ? null : reservation.service.price * reservation.partySize
  const canAddToCalendar = reservation.status === 'confirmed' || reservation.status === 'pending'

  return (
    <div className="space-y-6">
      <Link to={ROUTES.reservations} className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-navy">
        <ArrowLeft className="size-4" aria-hidden="true" />
        All reservations
      </Link>

      {justBooked && reservation.status === 'pending' && (
        <div className="flex items-start gap-4 rounded-2xl bg-navy p-6 text-white">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-turquoise text-navy motion-safe:animate-[heart-pop_600ms_ease-out]">
            <CalendarClock className="size-6" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-2xl font-semibold text-white">Request sent!</p>
            <p className="mt-1 text-white/75">
              {reservation.shop.name} usually answers within minutes. We’ll update this page as soon as they do.
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted">Booking {reservation.number}</p>
          <h2 className="mt-1 text-3xl font-semibold">{status.label}</h2>
          <p className="mt-1 text-muted">{status.description}</p>
        </div>
        <ReservationStatusBadge status={reservation.status} className="text-sm" />
      </div>

      {reservation.status === 'proposed' && reservation.proposedSlot && <ProposalCard reservation={reservation} />}

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <section aria-label="Appointment" className="rounded-xl border border-line bg-white">
          <div className="flex items-center gap-4 border-b border-line p-5">
            <MediaImage src={reservation.service.image} alt="" fallbackIcon={Wrench} className="size-16 rounded-lg" />
            <div className="min-w-0">
              <Link to={paths.service(reservation.service.id)} className="font-semibold text-navy hover:underline">
                {reservation.service.name}
              </Link>
              <p className="text-sm text-muted">
                with{' '}
                <Link to={paths.shop(reservation.shop.id)} className="font-medium text-ink hover:text-turquoise-700">
                  {reservation.shop.name}
                </Link>
              </p>
            </div>
          </div>
          <dl className="grid gap-4 p-5 text-sm sm:grid-cols-2">
            <Detail icon={CalendarDays} title="When">
              <span className={reservation.status === 'proposed' ? 'line-through' : undefined}>
                {formatRelativeSlot(reservation.slot.start)}
              </span>
            </Detail>
            <Detail icon={Clock} title="Duration">
              {formatTime(reservation.slot.start)} – {formatTime(reservation.slot.end)} ·{' '}
              {formatDuration(reservation.service.durationMinutes)}
            </Detail>
            <Detail icon={Users} title="People">
              {reservation.partySize}
            </Detail>
            <Detail icon={Wallet} title="Price">
              {total === null ? formatServicePrice(null) : `${formatPrice(total)} · pay at the shop`}
            </Detail>
          </dl>
          {(canAddToCalendar || canCancelReservation(reservation)) && (
            <div className="flex flex-wrap gap-2 border-t border-line p-5">
              {canAddToCalendar && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    downloadReservationIcs(reservation)
                    toast({ title: 'Calendar file downloaded', description: 'Open it to add the booking to your calendar.' })
                  }}
                >
                  <CalendarPlus className="size-4" aria-hidden="true" />
                  Add to calendar
                </Button>
              )}
              {canCancelReservation(reservation) && <CancelReservation reservation={reservation} />}
            </div>
          )}
        </section>

        <aside className="space-y-6">
          <section aria-label="Contact and history" className="rounded-xl border border-line bg-white p-5 text-sm">
            <dl className="space-y-4">
            <Detail icon={Phone} title="Contact">
              {reservation.contact.name}
              <br />
              {reservation.contact.phone}
            </Detail>
            {reservation.note && (
              <Detail icon={StickyNote} title="Your note">
                {reservation.note}
              </Detail>
            )}
            <Detail icon={ReceiptText} title="History">
              <ol className="mt-1 space-y-1.5">
                {reservation.history.map((entry) => (
                  <li key={`${entry.status}-${entry.at}`}>
                    <span className="font-medium text-ink">{RESERVATION_STATUS[entry.status].label}</span>
                    <span className="block text-xs">
                      {dateTimeFormatter.format(new Date(entry.at))}
                      {entry.note && ` · ${entry.note}`}
                    </span>
                  </li>
                ))}
              </ol>
            </Detail>
            </dl>
          </section>
          {isActiveReservation(reservation) && (
            <p className="flex items-center gap-2 text-xs text-muted">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-turquoise opacity-60" />
                <span className="relative inline-flex size-2 rounded-full bg-turquoise" />
              </span>
              Live — updates automatically
            </p>
          )}
        </aside>
      </div>
    </div>
  )
}

function ProposalCard({ reservation }: { reservation: Reservation }) {
  const respond = useRespondToProposal()
  const proposed = reservation.proposedSlot!

  return (
    <section aria-labelledby="proposal-title" className="rounded-2xl border-2 border-navy bg-white p-5 shadow-card sm:p-6">
      <h3 id="proposal-title" className="flex items-center gap-2 font-sans text-lg font-semibold text-navy">
        <CalendarClock className="size-5 text-turquoise-700" aria-hidden="true" />
        {reservation.shop.name} suggested another time
      </h3>
      <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
        <span className="rounded-lg bg-beige-50 px-3 py-2 text-muted line-through ring-1 ring-line">
          {formatRelativeSlot(reservation.slot.start)}
        </span>
        <ArrowRight className="size-4 text-muted" aria-hidden="true" />
        <span className="rounded-lg bg-turquoise-50 px-3 py-2 font-semibold text-turquoise-700 ring-1 ring-turquoise/40">
          {formatRelativeSlot(proposed.start)} – {formatTime(proposed.end)}
        </span>
      </div>
      {respond.isError && <p className="mt-3 text-sm font-medium text-red-700">{getErrorMessage(respond.error)}</p>}
      <div className="mt-5 flex flex-wrap gap-2">
        <Button
          disabled={respond.isPending}
          onClick={() =>
            respond.mutate(
              { id: reservation.id, accept: true },
              { onSuccess: () => toast({ title: 'New time confirmed', description: formatRelativeSlot(proposed.start) }) },
            )
          }
        >
          {respond.isPending && respond.variables?.accept && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          Accept new time
        </Button>
        <Button
          variant="outline"
          disabled={respond.isPending}
          onClick={() =>
            respond.mutate(
              { id: reservation.id, accept: false },
              { onSuccess: () => toast({ tone: 'info', title: 'Proposal declined', description: 'This booking is closed.' }) },
            )
          }
        >
          Decline
        </Button>
        <Link to={paths.service(reservation.service.id)} className={buttonStyles({ variant: 'ghost' })}>
          Pick a different time
        </Link>
      </div>
    </section>
  )
}

function CancelReservation({ reservation }: { reservation: Reservation }) {
  const [confirming, setConfirming] = useState(false)
  const cancel = useCancelReservation()

  if (!confirming) {
    return (
      <Button variant="ghost" size="sm" className="text-red-700 hover:bg-red-50" onClick={() => setConfirming(true)}>
        Cancel booking
      </Button>
    )
  }

  return (
    <div role="alertdialog" aria-labelledby="cancel-booking-title" className="w-full rounded-xl border border-red-200 bg-red-50 p-4">
      <p id="cancel-booking-title" className="font-semibold text-red-900">
        Cancel booking {reservation.number}?
      </p>
      <p className="mt-1 text-sm text-red-800">Your place will be released for other customers.</p>
      {cancel.isError && <p className="mt-2 text-sm font-medium text-red-900">{getErrorMessage(cancel.error)}</p>}
      <div className="mt-3 flex gap-2">
        <Button
          size="sm"
          className="bg-red-600 text-white hover:bg-red-700"
          disabled={cancel.isPending}
          onClick={() =>
            cancel.mutate(reservation.id, {
              onSuccess: () => toast({ tone: 'info', title: 'Booking cancelled', description: reservation.number }),
            })
          }
        >
          {cancel.isPending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          Yes, cancel
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setConfirming(false)}>
          Keep booking
        </Button>
      </div>
    </div>
  )
}

function Detail({ icon: Icon, title, children }: { icon: typeof Phone; title: string; children: ReactNode }) {
  return (
    <div className="flex gap-3">
      <Icon className="mt-0.5 size-4.5 shrink-0 text-turquoise-700" aria-hidden="true" />
      <div>
        <dt className="font-semibold text-navy">{title}</dt>
        <dd className="mt-0.5 text-muted">{children}</dd>
      </div>
    </div>
  )
}
