/** Tunisia is UTC+1 all year (no daylight saving). Booking slots are local "YYYY-MM-DDTHH:mm". */
const TUNIS_OFFSET_MS = 60 * 60_000

/** Current local time in Tunisia as "YYYY-MM-DDTHH:mm", comparable with slot strings. */
export const tunisNow = (now = new Date()) => new Date(now.getTime() + TUNIS_OFFSET_MS).toISOString().slice(0, 16)

export interface WeeklyHoursDay {
  weekday: number
  open: boolean
  from: string
  to: string
}

const LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0]

/**
 * Weekly schedule → public display rows, Monday first, grouping consecutive days with the same
 * hours (same output as the frontend's groupOpeningHours).
 */
export function groupOpeningHours(week: WeeklyHoursDay[]): { days: string; hours: string | null }[] {
  const groups: { first: number; last: number; hours: string | null }[] = []
  for (const weekday of WEEK_ORDER) {
    const day = week.find((item) => item.weekday === weekday)
    if (!day) continue
    const hours = day.open ? `${day.from} – ${day.to}` : null
    const previous = groups.at(-1)
    if (previous && previous.hours === hours) previous.last = weekday
    else groups.push({ first: weekday, last: weekday, hours })
  }
  return groups.map(({ first, last, hours }) => ({ days: first === last ? LONG[first] : `${SHORT[first]} – ${SHORT[last]}`, hours }))
}
