// TEMPORARY: simulates the seller progressing new orders so tracking can be demoed without a backend.
import type { Order, OrderStatus } from '@/types/account'

/** Seconds after creation at which each status is reached. */
const DELIVERY_STEPS: [OrderStatus, number][] = [
  ['confirmed', 20],
  ['preparing', 60],
  ['shipped', 150],
  ['delivered', 300],
]
const PICKUP_STEPS: [OrderStatus, number][] = [
  ['confirmed', 20],
  ['preparing', 60],
  ['ready', 150],
]

/** Returns the order with any status changes that "happened" since it was placed. */
export function advanceMockOrder(order: Order, now = Date.now()): Order {
  if (order.status === 'cancelled') return order
  const created = new Date(order.createdAt).getTime()
  const steps = order.fulfilment === 'delivery' ? DELIVERY_STEPS : PICKUP_STEPS
  const reached = new Set(order.history.map((entry) => entry.status))
  const added = steps
    .filter(([status, seconds]) => !reached.has(status) && now - created >= seconds * 1000)
    .map(([status, seconds]) => ({ status, at: new Date(created + seconds * 1000).toISOString() }))
  if (!added.length) return order
  const history = [...order.history, ...added]
  return { ...order, history, status: history[history.length - 1].status }
}
