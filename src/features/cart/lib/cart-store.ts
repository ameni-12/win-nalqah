import { useSyncExternalStore } from 'react'
import { MAX_LINE_QUANTITY } from '@/config/commerce'
import type { CartItem } from '@/types/account'
import type { ShopSummary } from '@/types/marketplace'

/**
 * Client-side cart (works for guests), persisted per device. Orders are shop-scoped,
 * so the cart is grouped by shop and each group checks out separately.
 */
const STORAGE_KEY = 'wn:cart'

interface CartState {
  items: CartItem[]
  isOpen: boolean
}

function load(): CartItem[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    return Array.isArray(parsed) ? (parsed as CartItem[]) : []
  } catch {
    return []
  }
}

let state: CartState = { items: load(), isOpen: false }
const listeners = new Set<() => void>()

function setState(next: Partial<CartState>) {
  state = { ...state, ...next }
  if (next.items) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.items))
    } catch {
      // Ignore: the cart still works for this session.
    }
  }
  listeners.forEach((listener) => listener())
}

// Keep tabs in sync.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY) setState({ items: load() })
  })
}

const limit = (item: Pick<CartItem, 'maxQuantity'>) => Math.min(item.maxQuantity ?? MAX_LINE_QUANTITY, MAX_LINE_QUANTITY)
const sameLine = (a: Pick<CartItem, 'variantId'>, b: Pick<CartItem, 'variantId'>) => a.variantId === b.variantId

export const cartActions = {
  /** Adds or merges a line; returns the quantity actually in the cart afterwards. */
  add(item: CartItem): number {
    const existing = state.items.find((line) => sameLine(line, item))
    const quantity = Math.min((existing?.quantity ?? 0) + item.quantity, limit(item))
    const items = existing
      ? state.items.map((line) => (sameLine(line, item) ? { ...item, quantity } : line))
      : [...state.items, { ...item, quantity }]
    setState({ items })
    return quantity
  },
  setQuantity(variantId: string, quantity: number) {
    setState({
      items: state.items.flatMap((line) =>
        line.variantId !== variantId ? [line] : quantity <= 0 ? [] : [{ ...line, quantity: Math.min(quantity, limit(line)) }],
      ),
    })
  },
  remove(variantId: string) {
    setState({ items: state.items.filter((line) => line.variantId !== variantId) })
  },
  /**
   * Accepts a server quote: updates prices and stock limits, trims quantities to what's available
   * and removes lines that can no longer be ordered.
   */
  applyQuote(quote: { lines: { variantId: string; status: string; price: number; available: number | null }[] }) {
    const byVariant = new Map(quote.lines.map((line) => [line.variantId, line]))
    setState({
      items: state.items.flatMap((item) => {
        const line = byVariant.get(item.variantId)
        if (!line) return [item]
        if (line.status === 'unavailable' || line.available === 0) return []
        const quantity = line.available === null ? item.quantity : Math.min(item.quantity, line.available)
        return [{ ...item, price: line.price, maxQuantity: line.available, quantity }]
      }),
    })
  },
  clearShop(shopId: string) {
    setState({ items: state.items.filter((line) => line.shop.id !== shopId) })
  },
  open: () => setState({ isOpen: true }),
  close: () => setState({ isOpen: false }),
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const useCartState = () => useSyncExternalStore(subscribe, () => state)

/** Current cart snapshot for non-React code (and tests). */
export const getCartState = () => state

export interface CartGroup {
  shop: ShopSummary
  items: CartItem[]
  subtotal: number
  count: number
}

/** Groups cart lines by shop (each shop is checked out separately) with its subtotal and item count. */
export function groupByShop(items: CartItem[]): CartGroup[] {
  const groups = new Map<string, CartGroup>()
  for (const item of items) {
    const group = groups.get(item.shop.id) ?? { shop: item.shop, items: [], subtotal: 0, count: 0 }
    group.items.push(item)
    group.subtotal += item.price * item.quantity
    group.count += item.quantity
    groups.set(item.shop.id, group)
  }
  return [...groups.values()]
}

export const cartCount = (items: CartItem[]) => items.reduce((sum, item) => sum + item.quantity, 0)
