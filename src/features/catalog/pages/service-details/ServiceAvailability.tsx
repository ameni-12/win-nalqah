import { useMemo, useState } from 'react'
import { CalendarCheck, CalendarX2, Info } from 'lucide-react'
import { useNow } from '@/hooks/useNow'
import { cn } from '@/lib/cn'
import { formatDayMonth, formatDuration, formatRelativeSlot, formatServicePrice, formatTime, formatWeekdayShort } from '@/lib/format'
import type { Service } from '@/types/marketplace'
import { Button } from '@/components/ui/Button'
import { getServiceDays } from '../../lib/service-slots'

const DAYS_SHOWN = 7

/** Week view of upcoming slots. Selecting a slot previews the booking; requests open in phase 3. */
export function ServiceAvailability({ service }: { service: Service }) {
  const now = useNow()
  const days = useMemo(() => getServiceDays(service, now, DAYS_SHOWN), [service, now])
  const firstOpenIndex = Math.max(0, days.findIndex((day) => day.slots.length > 0))
  const [dayIndex, setDayIndex] = useState<number | null>(null)
  const [selectedStart, setSelectedStart] = useState<string | null>(null)

  const activeIndex = dayIndex ?? firstOpenIndex
  const activeDay = days[activeIndex]
  const selected = activeDay.slots.find((slot) => slot.start === selectedStart) ?? null

  return (
    <section aria-labelledby="availability-title" className="rounded-lg border border-line bg-white p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 id="availability-title" className="font-sans text-lg font-semibold text-navy">
            Availability
          </h2>
          <p className="mt-0.5 text-sm text-muted">Next {DAYS_SHOWN} days · local time</p>
        </div>
        <p className="text-right text-2xl font-semibold text-navy">
          {formatServicePrice(service.price)}
          <span className="block text-xs font-medium text-muted">{formatDuration(service.durationMinutes)}</span>
        </p>
      </div>

      <div role="tablist" aria-label="Choose a day" className="mt-5 grid grid-cols-7 gap-1.5">
        {days.map((day, index) => {
          const isActive = index === activeIndex
          const isOpen = day.slots.length > 0
          return (
            <button
              key={day.date}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-label={`${formatWeekdayShort(day.date)} ${formatDayMonth(day.date)}: ${
                isOpen ? `${day.slots.length} slots` : 'closed'
              }`}
              onClick={() => {
                setDayIndex(index)
                setSelectedStart(null)
              }}
              className={cn(
                'flex flex-col items-center rounded-md border py-2 text-center transition-all',
                isActive
                  ? 'border-navy bg-navy text-white shadow-card'
                  : isOpen
                    ? 'border-line bg-beige-50 text-navy hover:-translate-y-0.5 hover:border-navy/30'
                    : 'border-transparent bg-beige-50/60 text-muted/70',
              )}
            >
              <span className="text-[0.7rem] font-semibold uppercase">{formatWeekdayShort(day.date)}</span>
              <span className="text-base font-semibold">{day.date.slice(-2).replace(/^0/, '')}</span>
              <span
                aria-hidden="true"
                className={cn(
                  'mt-1 size-1.5 rounded-full',
                  isOpen ? (isActive ? 'bg-amber' : 'bg-turquoise') : 'bg-transparent',
                )}
              />
            </button>
          )
        })}
      </div>

      <div role="tabpanel" aria-label={`Slots on ${formatDayMonth(activeDay.date)}`} className="mt-5 min-h-24">
        {activeDay.slots.length ? (
          <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {activeDay.slots.map((slot, index) => {
              const isSelected = slot.start === selectedStart
              return (
                <li
                  key={slot.start}
                  className="motion-safe:animate-[fade-up_300ms_ease-out_both]"
                  style={{ animationDelay: `${index * 25}ms` }}
                >
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedStart(isSelected ? null : slot.start)}
                    className={cn(
                      'h-10 w-full rounded-full border text-sm font-semibold tabular-nums transition-colors',
                      isSelected
                        ? 'border-turquoise bg-turquoise text-navy'
                        : 'border-line bg-white text-navy hover:border-turquoise hover:bg-turquoise-50',
                    )}
                  >
                    {formatTime(slot.start)}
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

      <div className="mt-5 border-t border-line pt-5">
        <p className="flex items-center gap-2 text-sm font-medium text-navy" aria-live="polite">
          <CalendarCheck className="size-4 text-turquoise-700" aria-hidden="true" />
          {selected ? (
            <span>
              {formatRelativeSlot(selected.start, now)} – {formatTime(selected.end)}
            </span>
          ) : (
            <span className="text-muted">Pick a time to preview your booking</span>
          )}
        </p>
        <Button className="mt-4 w-full" size="lg" disabled>
          Request booking
        </Button>
        <p className="mt-3 flex items-start gap-2 text-xs text-muted">
          <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          Online booking is coming soon. The shop will confirm, decline or suggest another time.
        </p>
      </div>
    </section>
  )
}
