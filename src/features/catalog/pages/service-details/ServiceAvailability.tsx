import { useMemo, useState } from 'react'
import { CalendarCheck, CalendarX2, ChevronLeft, ChevronRight, Info } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { paths } from '@/config/routes'
import { useNow } from '@/hooks/useNow'
import { cn } from '@/lib/cn'
import {
  formatDayMonth,
  formatDuration,
  formatPrice,
  formatRelativeSlot,
  formatServicePrice,
  formatTime,
  formatWeekdayShort,
} from '@/lib/format'
import { toast } from '@/lib/toast-store'
import type { Service } from '@/types/marketplace'
import { useSession } from '@/features/auth/hooks/useSession'
import { BookingDialog } from '@/features/reservations/components/BookingDialog'
import { BOOKING_WINDOW_DAYS, seatsLeft } from '@/features/reservations/lib/reservation-rules'
import { Button } from '@/components/ui/Button'
import { QuantityStepper } from '@/components/ui/QuantityStepper'
import { useServiceOccupancy } from '../../hooks/useServices'
import { getServiceDays } from '../../lib/service-slots'

const DAYS_PER_PAGE = 7

/** Two-week slot picker with live seat counts; a selected slot opens the booking request dialog. */
export function ServiceAvailability({ service }: { service: Service }) {
  const now = useNow()
  const { user } = useSession()
  const navigate = useNavigate()
  const location = useLocation()
  const { data: occupancy = {}, refetch: refetchOccupancy } = useServiceOccupancy(service.id)

  const days = useMemo(() => getServiceDays(service, now, BOOKING_WINDOW_DAYS), [service, now])
  const isBookable = (start: string) => seatsLeft(service, occupancy, start) > 0
  const firstOpenIndex = Math.max(0, days.findIndex((day) => day.slots.some((slot) => isBookable(slot.start))))

  const [dayIndex, setDayIndex] = useState<number | null>(null)
  const [page, setPage] = useState<number | null>(null)
  const [selectedStart, setSelectedStart] = useState<string | null>(null)
  const [partySize, setPartySize] = useState(1)
  const [dialogOpen, setDialogOpen] = useState(false)

  const activeIndex = dayIndex ?? firstOpenIndex
  const currentPage = page ?? Math.floor(activeIndex / DAYS_PER_PAGE)
  const visibleDays = days.slice(currentPage * DAYS_PER_PAGE, (currentPage + 1) * DAYS_PER_PAGE)
  const pageCount = Math.ceil(days.length / DAYS_PER_PAGE)
  const activeDay = days[activeIndex]
  const selected = activeDay.slots.find((slot) => slot.start === selectedStart && isBookable(slot.start)) ?? null
  const maxParty = selected ? Math.min(service.capacity, seatsLeft(service, occupancy, selected.start)) : service.capacity
  const party = Math.min(partySize, Math.max(maxParty, 1))
  const total = service.price === null ? null : service.price * party

  const selectDay = (index: number) => {
    setDayIndex(index)
    setSelectedStart(null)
  }

  const requestBooking = () => {
    if (!user) {
      toast({ tone: 'info', title: 'Log in to book', description: 'Your selected time will be waiting for you.' })
      navigate(paths.login(location.pathname))
      return
    }
    setDialogOpen(true)
  }

  return (
    <section aria-labelledby="availability-title" className="rounded-xl border border-line bg-white p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 id="availability-title" className="font-sans text-lg font-semibold text-navy">
            Book a time
          </h2>
          <p className="mt-0.5 text-sm text-muted">Next {BOOKING_WINDOW_DAYS} days · local time</p>
        </div>
        <p className="text-right text-2xl font-semibold text-navy">
          {formatServicePrice(service.price)}
          <span className="block text-xs font-medium text-muted">
            {formatDuration(service.durationMinutes)}
            {service.capacity > 1 && service.price !== null && ' · per person'}
          </span>
        </p>
      </div>

      <div className="mt-5 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setPage(Math.max(currentPage - 1, 0))}
          disabled={currentPage === 0}
          aria-label="Previous week"
          className="flex size-8 shrink-0 items-center justify-center rounded-full text-navy hover:bg-navy/5 disabled:opacity-30"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
        </button>
        <div role="tablist" aria-label="Choose a day" className="grid flex-1 grid-cols-7 gap-1.5">
          {visibleDays.map((day) => {
            const index = days.indexOf(day)
            const isActive = index === activeIndex
            const openSlots = day.slots.filter((slot) => isBookable(slot.start)).length
            return (
              <button
                key={day.date}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`${formatWeekdayShort(day.date)} ${formatDayMonth(day.date)}: ${
                  openSlots ? `${openSlots} available times` : 'no availability'
                }`}
                onClick={() => selectDay(index)}
                className={cn(
                  'flex flex-col items-center rounded-md border py-2 text-center transition-all',
                  isActive
                    ? 'border-navy bg-navy text-white shadow-card'
                    : openSlots
                      ? 'border-line bg-beige-50 text-navy hover:-translate-y-0.5 hover:border-navy/30'
                      : 'border-transparent bg-beige-50/60 text-muted/70',
                )}
              >
                <span className="text-[0.7rem] font-semibold uppercase">{formatWeekdayShort(day.date)}</span>
                <span className="text-base font-semibold">{Number(day.date.slice(-2))}</span>
                <span
                  aria-hidden="true"
                  className={cn('mt-1 size-1.5 rounded-full', openSlots ? (isActive ? 'bg-amber' : 'bg-turquoise') : 'bg-transparent')}
                />
              </button>
            )
          })}
        </div>
        <button
          type="button"
          onClick={() => setPage(Math.min(currentPage + 1, pageCount - 1))}
          disabled={currentPage >= pageCount - 1}
          aria-label="Next week"
          className="flex size-8 shrink-0 items-center justify-center rounded-full text-navy hover:bg-navy/5 disabled:opacity-30"
        >
          <ChevronRight className="size-4" aria-hidden="true" />
        </button>
      </div>

      <div role="tabpanel" aria-label={`Times on ${formatDayMonth(activeDay.date)}`} className="mt-5 min-h-24">
        {activeDay.slots.length ? (
          <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {activeDay.slots.map((slot, index) => {
              const left = seatsLeft(service, occupancy, slot.start)
              const isFull = left === 0
              const isSelected = slot.start === selected?.start
              return (
                <li
                  key={slot.start}
                  className="motion-safe:animate-[fade-up_300ms_ease-out_both]"
                  style={{ animationDelay: `${index * 25}ms` }}
                >
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    disabled={isFull}
                    aria-label={`${formatTime(slot.start)}${isFull ? ', fully booked' : service.capacity > 1 ? `, ${left} places left` : ''}`}
                    onClick={() => setSelectedStart(isSelected ? null : slot.start)}
                    className={cn(
                      'flex h-12 w-full flex-col items-center justify-center rounded-xl border text-sm font-semibold tabular-nums transition-colors',
                      isSelected
                        ? 'border-turquoise bg-turquoise text-navy'
                        : isFull
                          ? 'cursor-not-allowed border-line bg-beige-50 text-muted/60 line-through'
                          : 'border-line bg-white text-navy hover:border-turquoise hover:bg-turquoise-50',
                    )}
                  >
                    {formatTime(slot.start)}
                    {service.capacity > 1 && (
                      <span className={cn('text-[0.65rem] font-medium no-underline', isSelected ? 'text-navy/70' : 'text-muted')}>
                        {isFull ? 'Full' : `${left} left`}
                      </span>
                    )}
                  </button>
                </li>
              )
            })}
          </ul>
        ) : (
          <p className="flex items-center gap-2 rounded-md bg-beige-50 p-4 text-sm text-muted">
            <CalendarX2 className="size-4 shrink-0" aria-hidden="true" />
            {service.shop.name} isn’t taking bookings this day.
          </p>
        )}
      </div>

      <div className="mt-5 space-y-4 border-t border-line pt-5">
        {service.capacity > 1 && (
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-semibold text-ink">People</span>
            <QuantityStepper label="Number of people" value={party} max={Math.max(maxParty, 1)} onChange={setPartySize} size="sm" />
          </div>
        )}
        <p className="flex items-center gap-2 text-sm font-medium text-navy" aria-live="polite">
          <CalendarCheck className="size-4 text-turquoise-700" aria-hidden="true" />
          {selected ? (
            <span>
              {formatRelativeSlot(selected.start, now)} – {formatTime(selected.end)}
              {total !== null && <span className="text-muted"> · {formatPrice(total)}</span>}
            </span>
          ) : (
            <span className="text-muted">Pick a time to continue</span>
          )}
        </p>
        <Button className="w-full" size="lg" disabled={!selected} onClick={requestBooking}>
          Request booking
        </Button>
        <p className="flex items-start gap-2 text-xs text-muted">
          <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          Free to request — you pay at the shop. They’ll confirm, or suggest another time.
        </p>
      </div>

      {dialogOpen && selected && user && (
        <BookingDialog
          service={service}
          slot={selected}
          partySize={party}
          user={user}
          onClose={() => setDialogOpen(false)}
          onFailed={() => void refetchOccupancy()}
        />
      )}
    </section>
  )
}
