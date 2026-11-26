import type { Reservation } from '@/types/account'

/** Local "YYYY-MM-DDTHH:mm" → iCalendar floating local time "YYYYMMDDTHHmm00". */
const toIcsLocal = (localIso: string) => `${localIso.replace(/[-:]/g, '')}00`

/** Escapes text per RFC 5545 (backslash, semicolon, comma, newline). */
const escapeText = (value: string) => value.replace(/[\\;,]/g, (char) => `\\${char}`).replace(/\r?\n/g, '\\n')

/** Builds an .ics event so customers can add a booking to any calendar app. */
export function buildReservationIcs(reservation: Reservation, now = new Date()): string {
  const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Win Nal9ah//Bookings//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${reservation.id}@win-nalqah`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${toIcsLocal(reservation.slot.start)}`,
    `DTEND:${toIcsLocal(reservation.slot.end)}`,
    `SUMMARY:${escapeText(`${reservation.service.name} — ${reservation.shop.name}`)}`,
    `DESCRIPTION:${escapeText(`Booking ${reservation.number} for ${reservation.partySize} ${reservation.partySize === 1 ? 'person' : 'people'}.`)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ]
  return `${lines.join('\r\n')}\r\n`
}

export function downloadReservationIcs(reservation: Reservation) {
  const blob = new Blob([buildReservationIcs(reservation)], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${reservation.number}.ics`
  link.click()
  URL.revokeObjectURL(url)
}
