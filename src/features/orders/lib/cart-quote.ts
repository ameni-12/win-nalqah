import type { Product } from '@/types/marketplace'
import { getVariantAvailability, isPurchasable } from '@/features/catalog/lib/product-availability'

export type QuoteLineStatus = 'ok' | 'price_changed' | 'insufficient_stock' | 'unavailable'

export interface QuoteRequestLine {
  productId: string
  variantId: string
  quantity: number
  /** Unit price the customer saw when adding to cart. */
  price: number
}

export interface QuoteLine {
  productId: string
  variantId: string
  status: QuoteLineStatus
  /** Current unit price (equals the seen price when unchanged). */
  price: number
  previousPrice: number
  requestedQuantity: number
  /** Units that can be ordered now; null for made-to-order items (no stock limit). */
  available: number | null
}

export interface CartQuote {
  shopId: string
  lines: QuoteLine[]
  /** Subtotal at current prices for the quantities that can actually be ordered. */
  subtotal: number
  /** True when any line changed price, lacks stock or is unavailable. */
  hasChanges: boolean
}

/**
 * Re-prices cart lines against current catalogue data. Used by checkout to warn the customer and by
 * order placement to reject stale carts; the API implements the same rules.
 */
export function buildCartQuote(products: Product[], shopId: string, items: QuoteRequestLine[]): CartQuote {
  const lines = items.map<QuoteLine>((item) => {
    const product = products.find((candidate) => candidate.id === item.productId && candidate.shop.id === shopId)
    const variant = product?.variants.find((candidate) => candidate.id === item.variantId)
    const base = { productId: item.productId, variantId: item.variantId, previousPrice: item.price, requestedQuantity: item.quantity }

    if (!product || !variant || !isPurchasable(getVariantAvailability(product, variant))) {
      return { ...base, status: 'unavailable', price: item.price, available: 0 }
    }
    const available = product.madeToOrder ? null : variant.stock
    if (available !== null && item.quantity > available) {
      return { ...base, status: 'insufficient_stock', price: variant.price, available }
    }
    if (variant.price !== item.price) return { ...base, status: 'price_changed', price: variant.price, available }
    return { ...base, status: 'ok', price: variant.price, available }
  })

  const subtotal = lines.reduce((sum, line) => {
    if (line.status === 'unavailable') return sum
    const quantity = line.available === null ? line.requestedQuantity : Math.min(line.requestedQuantity, line.available)
    return sum + line.price * quantity
  }, 0)

  return { shopId, lines, subtotal, hasChanges: lines.some((line) => line.status !== 'ok') }
}
