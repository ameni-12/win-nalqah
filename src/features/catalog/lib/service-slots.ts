import type { Service, ServiceSlot } from '@/types/marketplace'

export interface ServiceDay {
  /** Local calendar date, "YYYY-MM-DD". */
  date: string
  slots: ServiceSlot[]
}

/** Slots never start closer together than this, even for very short services. */
const MIN_SLOT_STEP_MINUTES = 30

const pad = (value: number) => String(value).padStart(2, '0')
const toLocalDate = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
const toLocalIso = (date: Date) => `${toLocalDate(date)}T${pad(date.getHours())}:${pad(date.getMinutes())}`

function atTime(day: Date, hhmm: string): Date {
  const [hours, minutes] = hhmm.split(':').map(Number)
  const result = new Date(day)
  result.setHours(hours, minutes, 0, 0)
  return result
}

/**
 * Upcoming start times derived from the weekly availability rules, grouped by day.
 * A read-only preview: real availability (existing bookings, capacity) comes from the API in phase 3.
 */
export function getServiceDays(service: Service, from = new Date(), days = 7): ServiceDay[] {
  const step = Math.max(service.durationMinutes, MIN_SLOT_STEP_MINUTES) * 60_000
  const duration = service.durationMinutes * 60_000

  return Array.from({ length: days }, (_, offset) => {
    const day = new Date(from.getFullYear(), from.getMonth(), from.getDate() + offset)
    const slots = service.availability
      .filter((rule) => rule.weekday === day.getDay())
      .flatMap((rule) => {
        const windowEnd = atTime(day, rule.end).getTime()
        const result: ServiceSlot[] = []
        for (let start = atTime(day, rule.start).getTime(); start + duration <= windowEnd; start += step) {
          if (start > from.getTime()) {
            result.push({ start: toLocalIso(new Date(start)), end: toLocalIso(new Date(start + duration)) })
          }
        }
        return result
      })
      .sort((a, b) => a.start.localeCompare(b.start))
    return { date: toLocalDate(day), slots }
  })
}

/** First upcoming slot within the next two weeks, or null. */
export function getNextSlot(service: Service, from = new Date()): ServiceSlot | null {
  for (const day of getServiceDays(service, from, 14)) if (day.slots[0]) return day.slots[0]
  return null
}
