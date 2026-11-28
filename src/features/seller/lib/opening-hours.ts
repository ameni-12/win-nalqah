import type { OpeningHoursEntry } from '@/types/marketplace'
import type { WeeklyHoursDay } from '@/types/seller'

/** Week as shown to sellers and customers: Monday first (0 = Sunday … 6 = Saturday). */
export const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0] as const

const LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export const weekdayName = (weekday: number) => LONG[weekday]

/** Mon–Sat 09:00–18:00, Sunday closed: a sensible starting point for the wizard. */
export const defaultWeeklyHours = (): WeeklyHoursDay[] =>
  WEEK_ORDER.map((weekday) => ({ weekday, open: weekday !== 0, from: '09:00', to: '18:00' }))

/**
 * Collapses a weekly schedule into the public display format, grouping consecutive days with the
 * same hours: Mon–Sat 09:00–18:00 + Sunday closed → [{ "Mon – Sat", "09:00 – 18:00" }, { "Sunday", null }].
 */
export function groupOpeningHours(week: WeeklyHoursDay[]): OpeningHoursEntry[] {
  const ordered = WEEK_ORDER.map((weekday) => week.find((day) => day.weekday === weekday)).filter(
    (day): day is WeeklyHoursDay => Boolean(day),
  )
  const hoursOf = (day: WeeklyHoursDay) => (day.open ? `${day.from} – ${day.to}` : null)

  const groups: { first: number; last: number; hours: string | null }[] = []
  for (const day of ordered) {
    const hours = hoursOf(day)
    const previous = groups.at(-1)
    if (previous && previous.hours === hours) previous.last = day.weekday
    else groups.push({ first: day.weekday, last: day.weekday, hours })
  }

  return groups.map(({ first, last, hours }) => ({
    days: first === last ? LONG[first] : `${SHORT[first]} – ${SHORT[last]}`,
    hours,
  }))
}
