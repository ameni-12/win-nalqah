import { isAxiosError } from 'axios'
import { deliveryFeeFor } from '@/config/commerce'
import { env } from '@/config/env'
import { ApiError } from '@/lib/api-error'
import { apiClient } from '@/lib/api-client'
import { currentUserId, db, newId } from '@/mocks/db'
import { advanceMockOrder } from '@/mocks/order-simulation'
import { mockProducts } from '@/mocks/products'
import { mockResponse } from '@/mocks/utils'
import type { Order, OrderInput, OrderItem } from '@/types/account'
import { getVariantAvailability, isPurchasable } from '@/features/catalog/lib/product-availability'
import { CANCELLABLE_STATUSES } from '../lib/order-status'

function requireUser(): string {
  const userId = currentUserId()
  if (!userId) throw new ApiError(401, 'Your session has expired. Please log in again.')
  return userId
}

/** Mock: applies simulated progress, persists it, and returns the signed-in user's orders. */
function loadUserOrders(userId: string): Order[] {
  const all = db.orders.all().map((order) => advanceMockOrder(order))
  db.orders.save(all)
  return all.filter((order) => order.userId === userId).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

/** Prices and stock are always re-checked server-side; the cart snapshot is never trusted. */
export async function placeOrder(input: OrderInput): Promise<Order> {
  if (env.useMocks) {
    await mockResponse(null, 900)
    const userId = requireUser()
    if (!input.items.length) throw new ApiError(400, 'Your cart for this shop is empty.')

    const items: OrderItem[] = input.items.map((line) => {
      const product = mockProducts.find((item) => item.id === line.productId && item.shop.id === input.shopId)
      const variant = product?.variants.find((item) => item.id === line.variantId)
      if (!product || !variant) throw new ApiError(409, 'An item in your cart is no longer available. Please review your cart.')
      if (!isPurchasable(getVariantAvailability(product, variant)) || (!product.madeToOrder && line.quantity > variant.stock)) {
        throw new ApiError(409, `Only ${variant.stock} × ${product.name} (${variant.label}) left. Please update your cart.`)
      }
      return {
        productId: product.id,
        variantId: variant.id,
        name: product.name,
        variantLabel: variant.label,
        image: product.images[0],
        price: variant.price,
        quantity: line.quantity,
      }
    })

    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
    const deliveryFee = deliveryFeeFor(subtotal, input.fulfilment)
    const product = mockProducts.find((item) => item.id === items[0].productId)
    const now = new Date().toISOString()
    const order: Order = {
      id: newId('order'),
      number: `WN-${String(Math.floor(100000 + Math.random() * 900000))}`,
      userId,
      shop: product!.shop,
      items,
      subtotal,
      deliveryFee,
      total: subtotal + deliveryFee,
      fulfilment: input.fulfilment,
      payment: input.fulfilment === 'delivery' ? 'cash_on_delivery' : 'pay_on_pickup',
      status: 'pending',
      history: [{ status: 'pending', at: now }],
      contact: input.contact,
      address: input.fulfilment === 'delivery' ? input.address : undefined,
      note: input.note || undefined,
      createdAt: now,
    }
    db.orders.save([...db.orders.all(), order])
    return order
  }

  const { data } = await apiClient.post<Order>('/orders', input)
  return data
}

export async function getMyOrders(): Promise<Order[]> {
  if (env.useMocks) return mockResponse(loadUserOrders(requireUser()), 250)

  const { data } = await apiClient.get<Order[]>('/me/orders')
  return data
}

/** Returns null when the order doesn't exist or belongs to someone else. */
export async function getOrder(orderId: string): Promise<Order | null> {
  if (env.useMocks) {
    return mockResponse(loadUserOrders(requireUser()).find((order) => order.id === orderId) ?? null, 200)
  }

  try {
    const { data } = await apiClient.get<Order>(`/me/orders/${encodeURIComponent(orderId)}`)
    return data
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 404) return null
    throw error
  }
}

export async function cancelOrder(orderId: string): Promise<Order> {
  if (env.useMocks) {
    await mockResponse(null, 500)
    const userId = requireUser()
    const orders = db.orders.all().map((order) => advanceMockOrder(order))
    const index = orders.findIndex((order) => order.id === orderId && order.userId === userId)
    if (index < 0) throw new ApiError(404, 'Order not found.')
    const order = orders[index]
    if (!CANCELLABLE_STATUSES.includes(order.status)) {
      throw new ApiError(409, 'This order is already being prepared and can no longer be cancelled.')
    }
    orders[index] = {
      ...order,
      status: 'cancelled',
      history: [...order.history, { status: 'cancelled', at: new Date().toISOString() }],
    }
    db.orders.save(orders)
    return orders[index]
  }

  const { data } = await apiClient.post<Order>(`/me/orders/${encodeURIComponent(orderId)}/cancel`)
  return data
}
