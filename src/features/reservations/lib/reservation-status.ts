import { CalendarCheck2, CalendarClock, CalendarX2, CheckCheck, CircleDashed, XCircle, type LucideIcon } from 'lucide-react'
import type { ReservationStatus } from '@/types/account'

export const RESERVATION_STATUS: Record<
  ReservationStatus,
  { label: string; description: string; icon: LucideIcon; badge: string }
> = {
  pending: {
    label: 'Awaiting confirmation',
    description: 'The shop has your request and will confirm it shortly.',
    icon: CircleDashed,
    badge: 'bg-amber/20 text-brown',
  },
  confirmed: {
    label: 'Confirmed',
    description: 'You’re booked. See you there!',
    icon: CalendarCheck2,
    badge: 'bg-turquoise-50 text-turquoise-700',
  },
  proposed: {
    label: 'New time proposed',
    description: 'The shop can’t make your time and suggested another one.',
    icon: CalendarClock,
    badge: 'bg-navy text-white',
  },
  declined: {
    label: 'Declined',
    description: 'This booking won’t go ahead.',
    icon: CalendarX2,
    badge: 'bg-red-50 text-red-700',
  },
  cancelled: {
    label: 'Cancelled',
    description: 'You cancelled this booking.',
    icon: XCircle,
    badge: 'bg-red-50 text-red-700',
  },
  completed: {
    label: 'Completed',
    description: 'We hope you enjoyed it!',
    icon: CheckCheck,
    badge: 'bg-turquoise text-navy',
  },
}
