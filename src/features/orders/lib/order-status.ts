import { CheckCircle2, ChefHat, CircleDashed, Home, PackageCheck, Store, Truck, XCircle, type LucideIcon } from 'lucide-react'
import type { FulfilmentMethod, Order, OrderStatus } from '@/types/account'

export const ORDER_STATUS: Record<OrderStatus, { label: string; description: string; icon: LucideIcon; badge: string }> = {
  pending: {
    label: 'Awaiting confirmation',
    description: 'The shop has received your order and will confirm it shortly.',
    icon: CircleDashed,
    badge: 'bg-amber/20 text-brown',
  },
  confirmed: {
    label: 'Confirmed',
    description: 'The shop accepted your order.',
    icon: CheckCircle2,
    badge: 'bg-turquoise-50 text-turquoise-700',
  },
  preparing: {
    label: 'Being prepared',
    description: 'Your items are being packed with care.',
    icon: ChefHat,
    badge: 'bg-turquoise-50 text-turquoise-700',
  },
  ready: {
    label: 'Ready for pickup',
    description: 'Your order is waiting for you at the shop.',
    icon: Store,
    badge: 'bg-navy text-white',
  },
  shipped: {
    label: 'On its way',
    description: 'Your order is out for delivery.',
    icon: Truck,
    badge: 'bg-navy text-white',
  },
  delivered: {
    label: 'Delivered',
    description: 'Enjoy your purchase!',
    icon: Home,
    badge: 'bg-turquoise text-navy',
  },
  cancelled: {
    label: 'Cancelled',
    description: 'This order was cancelled.',
    icon: XCircle,
    badge: 'bg-red-50 text-red-700',
  },
}

/** Happy-path steps shown in the tracking timeline. */
export const ORDER_STEPS: Record<FulfilmentMethod, OrderStatus[]> = {
  delivery: ['pending', 'confirmed', 'preparing', 'shipped', 'delivered'],
  pickup: ['pending', 'confirmed', 'preparing', 'ready'],
}

export const CANCELLABLE_STATUSES: OrderStatus[] = ['pending', 'confirmed']

const FINAL_STATUSES: OrderStatus[] = ['delivered', 'ready', 'cancelled']

export const isActiveOrder = (order: Order) => !FINAL_STATUSES.includes(order.status)

export const PAYMENT_LABEL = { cash_on_delivery: 'Cash on delivery', pay_on_pickup: 'Pay when you pick up' } as const

export const FULFILMENT_ICON: Record<FulfilmentMethod, LucideIcon> = { delivery: Truck, pickup: PackageCheck }
