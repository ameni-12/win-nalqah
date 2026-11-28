import { formatDayMonth, formatPrice, formatWeekdayShort } from '@/lib/format'
import type { RevenueDay } from '@/types/seller'
import { niceMax } from '../lib/dashboard'

const compact = new Intl.NumberFormat('fr-TN', { maximumFractionDigits: 0 })

/**
 * Single-series daily revenue bars (one hue, so no legend; the card title names the series).
 * Every column is a focusable hit target with a tooltip; a visually hidden table carries the data.
 */
export function RevenueChart({ days, today }: { days: RevenueDay[]; today: string }) {
  const max = niceMax(Math.max(...days.map((day) => day.total)))
  const ticks = [max, max / 2, 0]
  const isEmpty = days.every((day) => day.total === 0)

  return (
    <figure>
      <div className="relative flex gap-3">
        <div className="flex h-48 flex-col justify-between pb-0 text-right text-xs text-muted tabular-nums" aria-hidden="true">
          {ticks.map((tick) => (
            <span key={tick} className="-translate-y-1/2 first:translate-y-0 last:translate-y-1/2">
              {compact.format(tick)}
            </span>
          ))}
        </div>

        <div className="relative flex-1">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-48" aria-hidden="true">
            {ticks.map((tick, index) => (
              <span
                key={tick}
                className="absolute inset-x-0 border-t border-line"
                style={{ top: `${(index / (ticks.length - 1)) * 100}%` }}
              />
            ))}
          </div>

          <ol
            className="relative grid h-48 gap-1.5 sm:gap-3"
            style={{ gridTemplateColumns: `repeat(${days.length}, minmax(0, 1fr))` }}
            aria-label="Revenue per day"
          >
            {days.map((day) => {
              const height = (day.total / max) * 100
              return (
                <li
                  key={day.date}
                  tabIndex={0}
                  aria-label={`${formatWeekdayShort(day.date)} ${formatDayMonth(day.date)}: ${formatPrice(day.total)}`}
                  className="group relative flex items-end justify-center outline-offset-2"
                >
                  {day.total > 0 && (
                    <span
                      className="w-full max-w-10 rounded-t-[4px] bg-turquoise-700 transition-opacity group-hover:opacity-85"
                      style={{ height: `${Math.max(height, 1.5)}%` }}
                    />
                  )}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden w-44 -translate-x-1/2 rounded-lg bg-navy px-3 py-2 text-xs text-white shadow-lg group-hover:block group-focus-visible:block"
                  >
                    <span className="block font-semibold">
                      {formatWeekdayShort(day.date)} {formatDayMonth(day.date)}
                    </span>
                    <span className="mt-1 flex justify-between gap-3 text-beige/80">
                      Orders <span className="tabular-nums">{formatPrice(day.orders)}</span>
                    </span>
                    <span className="flex justify-between gap-3 text-beige/80">
                      Bookings <span className="tabular-nums">{formatPrice(day.bookings)}</span>
                    </span>
                    <span className="mt-1 flex justify-between gap-3 border-t border-white/15 pt-1 font-semibold">
                      Total <span className="tabular-nums">{formatPrice(day.total)}</span>
                    </span>
                  </span>
                </li>
              )
            })}
          </ol>

          {isEmpty && (
            <p className="absolute inset-x-0 top-16 text-center text-sm text-muted">No revenue in the last {days.length} days yet.</p>
          )}

          <ol className="mt-2 grid gap-1.5 sm:gap-3" style={{ gridTemplateColumns: `repeat(${days.length}, minmax(0, 1fr))` }} aria-hidden="true">
            {days.map((day) => (
              <li key={day.date} className={day.date === today ? 'text-center text-xs font-semibold text-navy' : 'text-center text-xs text-muted'}>
                {day.date === today ? 'Today' : formatWeekdayShort(day.date)}
              </li>
            ))}
          </ol>
        </div>
      </div>

      <table className="sr-only">
        <caption>Revenue per day, in Tunisian dinars</caption>
        <thead>
          <tr>
            <th scope="col">Day</th>
            <th scope="col">Orders</th>
            <th scope="col">Bookings</th>
            <th scope="col">Total</th>
          </tr>
        </thead>
        <tbody>
          {days.map((day) => (
            <tr key={day.date}>
              <th scope="row">{formatDayMonth(day.date)}</th>
              <td>{formatPrice(day.orders)}</td>
              <td>{formatPrice(day.bookings)}</td>
              <td>{formatPrice(day.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}
