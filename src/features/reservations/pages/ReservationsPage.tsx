import { useState } from 'react'
import { ArrowRight, CalendarDays, Wrench } from 'lucide-react'
import { Link } from 'react-router-dom'
import { paths, ROUTES } from '@/config/routes'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useNow } from '@/hooks/useNow'
import { formatDayMonth, formatTime, formatWeekdayShort } from '@/lib/format'
import type { Reservation } from '@/types/account'
import { buttonStyles } from '@/components/ui/button-styles'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { FilterChip } from '@/components/ui/FilterChip'
import { MediaImage } from '@/components/ui/MediaImage'
import { ReservationStatusBadge } from '../components/ReservationStatusBadge'
import { useMyReservations } from '../hooks/useReservations'
import { heldSlot, isActiveReservation } from '../lib/reservation-rules'

type Filter = 'upcoming' | 'past' | 'cancelled'

const isUpcoming = (reservation: Reservation, now: Date) =>
  isActiveReservation(reservation) && new Date(heldSlot(reservation).end).getTime() > now.getTime()

const FILTERS: { value: Filter; label: string; match: (reservation: Reservation, now: Date) => boolean }[] = [
  { value: 'upcoming', label: 'Upcoming', match: isUpcoming },
  {
    value: 'past',
    label: 'Past',
    match: (reservation, now) => reservation.status === 'completed' || (isActiveReservation(reservation) && !isUpcoming(reservation, now)),
  },
  { value: 'cancelled', label: 'Cancelled', match: (reservation) => ['cancelled', 'declined'].includes(reservation.status) },
]

export function ReservationsPage() {
  useDocumentTitle('My reservations')
  const now = useNow()
  const { data: reservations, isPending, isError, refetch } = useMyReservations()
  const [filter, setFilter] = useState<Filter>('upcoming')
  const active = FILTERS.find((item) => item.value === filter)!
  const visible = reservations
    ?.filter((reservation) => active.match(reservation, now))
    .sort((a, b) =>
      filter === 'upcoming'
        ? heldSlot(a).start.localeCompare(heldSlot(b).start)
        : heldSlot(b).start.localeCompare(heldSlot(a).start),
    )

  if (isError) return <ErrorState onRetry={() => void refetch()} />

  return (
    <div>
      <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter reservations">
        {FILTERS.map((item) => (
          <FilterChip key={item.value} selected={filter === item.value} onClick={() => setFilter(item.value)}>
            {item.label}
            {reservations && (
              <span className="ml-1.5 opacity-60">{reservations.filter((reservation) => item.match(reservation, now)).length}</span>
            )}
          </FilterChip>
        ))}
      </div>

      <div className="mt-6">
        {isPending ? (
          <div className="space-y-4" aria-busy="true" aria-label="Loading reservations">
            {Array.from({ length: 3 }, (_, index) => (
              <div key={index} className="h-32 animate-pulse rounded-xl bg-beige-200/60" />
            ))}
          </div>
        ) : !visible?.length ? (
          <EmptyState
            icon={CalendarDays}
            title={filter === 'upcoming' ? 'No upcoming bookings' : `No ${active.label.toLowerCase()} bookings`}
            description="Book a fitting, a workshop or a beauty session with a local shop in a few taps."
            action={
              filter === 'upcoming' && (
                <Link to={ROUTES.services} className={buttonStyles({ variant: 'secondary' })}>
                  Explore services
                </Link>
              )
            }
          />
        ) : (
          <ul className="space-y-4">
            {visible.map((reservation, index) => (
              <li
                key={reservation.id}
                className="motion-safe:animate-[fade-up_350ms_ease-out_both]"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <ReservationCard reservation={reservation} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

function ReservationCard({ reservation }: { reservation: Reservation }) {
  const slot = heldSlot(reservation)
  const date = slot.start.slice(0, 10)

  return (
    <article className="group relative flex gap-4 rounded-xl border border-line bg-white p-4 transition-shadow hover:shadow-card sm:p-5">
      <div className="flex w-16 shrink-0 flex-col items-center justify-center rounded-xl bg-navy py-2 text-white sm:w-18">
        <span className="text-[0.7rem] font-semibold text-amber uppercase">{formatWeekdayShort(date)}</span>
        <span className="font-display text-2xl leading-none font-semibold">{Number(date.slice(-2))}</span>
        <span className="text-[0.7rem] text-white/70">{formatDayMonth(date).split(' ')[1]}</span>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate font-semibold text-navy">{reservation.service.name}</p>
            <p className="text-sm text-muted">
              {reservation.shop.name} · {formatTime(slot.start)}–{formatTime(slot.end)}
            </p>
          </div>
          <ReservationStatusBadge status={reservation.status} />
        </div>
        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="flex items-center gap-2 text-xs text-muted">
            <MediaImage src={reservation.service.image} alt="" fallbackIcon={Wrench} className="size-6 rounded-md" />
            {reservation.number} · {reservation.partySize === 1 ? '1 person' : `${reservation.partySize} people`}
          </p>
          <Link
            to={paths.reservation(reservation.id)}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-turquoise-700 after:absolute after:inset-0 group-hover:text-navy"
          >
            {reservation.status === 'proposed' ? 'Respond' : 'Details'}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  )
}
