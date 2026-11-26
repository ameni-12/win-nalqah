const priceFormatter = new Intl.NumberFormat('fr-TN', { style: 'currency', currency: 'TND' })

export const formatPrice = (amount: number) => priceFormatter.format(amount)

/** "Hergla, Sousse" — omits the governorate when it matches the city (e.g. "Tunis"). */
export const formatLocation = ({ city, governorate }: { city: string; governorate: string }) =>
  city === governorate ? city : `${city}, ${governorate}`

const monthYearFormatter = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' })

export const formatMonthYear = (isoDate: string) => monthYearFormatter.format(new Date(isoDate))

/** "45 min", "1 h", "1 h 30 min". */
export function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  if (!hours) return `${rest} min`
  return rest ? `${hours} h ${rest} min` : `${hours} h`
}

/** Service prices may be quoted after a consultation. */
export const formatServicePrice = (price: number | null) => (price === null ? 'Price on request' : formatPrice(price))

const timeFormatter = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' })
const weekdayFormatter = new Intl.DateTimeFormat('en-GB', { weekday: 'short' })
const dayMonthFormatter = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' })

/** Local date/time without zone ("2026-11-27T14:30") → "14:30". */
export const formatTime = (localIso: string) => timeFormatter.format(new Date(localIso))

/** Local date ("2026-11-27") → "Thu". */
export const formatWeekdayShort = (localDate: string) => weekdayFormatter.format(new Date(`${localDate}T00:00`))

/** Local date ("2026-11-27") → "27 Nov". */
export const formatDayMonth = (localDate: string) => dayMonthFormatter.format(new Date(`${localDate}T00:00`))

/** "Today 14:30", "Tomorrow 09:00" or "Thu 27 Nov · 10:00". */
export function formatRelativeSlot(localIso: string, now = new Date()) {
  const date = new Date(localIso)
  const startOfDay = (value: Date) => new Date(value.getFullYear(), value.getMonth(), value.getDate()).getTime()
  const dayDiff = Math.round((startOfDay(date) - startOfDay(now)) / 86_400_000)
  const time = timeFormatter.format(date)
  if (dayDiff === 0) return `Today ${time}`
  if (dayDiff === 1) return `Tomorrow ${time}`
  return `${weekdayFormatter.format(date)} ${dayMonthFormatter.format(date)} · ${time}`
}
