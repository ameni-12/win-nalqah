import { isAxiosError } from 'axios'
import { deliveryFeeFor } from '@/config/commerce'
import { env } from '@/config/env'
import { ApiError } from '@/lib/api-error'
import { apiClient } from '@/lib/api-client'
import { loadMocks } from '@/lib/mock-loader'
import type { Order, OrderInput, OrderItem } from '@/types/account'
import { buildCartQuote, type CartQuote, type QuoteRequestLine } from '../lib/cart-quote'
import { CANCELLABLE_STATUSES } from '../lib/order-status'

type Mocks = Awaited<ReturnType<typeof loadMocks>>

function requireUser(mocks: Mocks): string {
  const userId = mocks.currentUserId()
  if (!userId) throw new ApiError(401, 'Your session has expired. Please log in again.')
  return userId
}

/** Mock: applies simulated progress, persists it, and returns the signed-in user's orders. */
function loadUserOrders(mocks: Mocks, userId: string): Order[] {
  const all = mocks.db.orders.all().map((order) => mocks.advanceMockOrder(order))
  mocks.db.orders.save(all)
  return all.filter((order) => order.userId === userId).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

/** Re-prices a shop's cart against current catalogue data (POST /orders/quote). */
export async function quoteCart(shopId: string, items: QuoteRequestLine[]): Promise<CartQuote> {
  if (env.useMocks) {
    const { mockProducts, mockResponse } = await loadMocks()
    return mockResponse(buildCartQuote(mockProducts, shopId, items), 250)
  }

  const { data } = await apiClient.post<CartQuote>('/orders/quote', { shopId, items })
  return data
}

/** Prices and stock are re-checked server-side; a cart that changed since it was quoted is rejected (409). */
export async function placeOrder(input: OrderInput): Promise<Order> {
  if (env.useMocks) {
    const mocks = await loadMocks()
    await mocks.mockResponse(null, 900)
    const userId = requireUser(mocks)
    if (!input.items.length) throw new ApiError(400, 'Your cart for this shop is empty.')

    const quote = buildCartQuote(mocks.mockProducts, input.shopId, input.items)
    if (quote.hasChanges) {
      throw new ApiError(409, 'Some prices or stock levels changed while you were checking out. Please review your order.')
    }

    const items: OrderItem[] = input.items.map((line) => {
      const product = mocks.mockProducts.find((item) => item.id === line.productId)!
      const variant = product.variants.find((item) => item.id === line.variantId)!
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

    const subtotal = quote.subtotal
    const deliveryFee = deliveryFeeFor(subtotal, input.fulfilment)
    const shop = mocks.mockProducts.find((item) => item.id === items[0].productId)!.shop
    const now = new Date().toISOString()
    const order: Order = {
      id: mocks.newId('order'),
      number: mocks.newReference('WN'),
      userId,
      shop,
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
    mocks.db.orders.save([...mocks.db.orders.all(), order])
    return order
  }

  const { data } = await apiClient.post<Order>('/orders', input)
  return data
}

export async function getMyOrders(): Promise<Order[]> {
  if (env.useMocks) {
    const mocks = await loadMocks()
    return mocks.mockResponse(loadUserOrders(mocks, requireUser(mocks)), 250)
  }

  const { data } = await apiClient.get<Order[]>('/me/orders')
  return data
}

/** Returns null when the order doesn't exist or belongs to someone else. */
export async function getOrder(orderId: string): Promise<Order | null> {
  if (env.useMocks) {
    const mocks = await loadMocks()
    const order = loadUserOrders(mocks, requireUser(mocks)).find((item) => item.id === orderId) ?? null
    return mocks.mockResponse(order, 200)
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
    const mocks = await loadMocks()
    await mocks.mockResponse(null, 500)
    const userId = requireUser(mocks)
    const orders = mocks.db.orders.all().map((order) => mocks.advanceMockOrder(order))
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
    mocks.db.orders.save(orders)
    return orders[index]
  }

  const { data } = await apiClient.post<Order>(`/me/orders/${encodeURIComponent(orderId)}/cancel`)
  return data
}
