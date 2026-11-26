import { cn } from '@/lib/cn'
import type { OrderStatus } from '@/types/account'
import { ORDER_STATUS } from '../lib/order-status'

export function OrderStatusBadge({ status, className }: { status: OrderStatus; className?: string }) {
  const { label, icon: Icon, badge } = ORDER_STATUS[status]
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold', badge, className)}>
      <Icon className="size-3.5" aria-hidden="true" />
      {label}
    </span>
  )
}
