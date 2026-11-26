import { cn } from '@/lib/cn'
import type { ReservationStatus } from '@/types/account'
import { RESERVATION_STATUS } from '../lib/reservation-status'

export function ReservationStatusBadge({ status, className }: { status: ReservationStatus; className?: string }) {
  const { label, icon: Icon, badge } = RESERVATION_STATUS[status]
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold', badge, className)}>
      <Icon className="size-3.5" aria-hidden="true" />
      {label}
    </span>
  )
}
