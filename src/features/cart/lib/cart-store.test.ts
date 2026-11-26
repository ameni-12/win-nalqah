import { beforeEach, describe, expect, it } from 'vitest'
import { MAX_LINE_QUANTITY } from '@/config/commerce'
import { makeCartItem } from '@/test/fixtures'
import { cartActions, cartCount, getCartState, groupByShop } from './cart-store'

const otherShop = { id: 'shop-b', slug: 'shop-b', name: 'Shop B' }
const items = () => getCartState().items

beforeEach(() => {
  for (const item of [...items()]) cartActions.remove(item.variantId)
})

describe('cartActions.add', () => {
  it('merges the same variant and caps the quantity at stock', () => {
    expect(cartActions.add(makeCartItem({ quantity: 2 }))).toBe(2)
    expect(cartActions.add(makeCartItem({ quantity: 2 }))).toBe(4)
    expect(cartActions.add(makeCartItem({ quantity: 3 }))).toBe(5) // stock is 5
    expect(items()).toHaveLength(1)
  })

  it('caps made-to-order lines at the per-line maximum', () => {
    expect(cartActions.add(makeCartItem({ variantId: 'mto', maxQuantity: null, quantity: 50 }))).toBe(MAX_LINE_QUANTITY)
  })
})

describe('cartActions.setQuantity / remove / clearShop', () => {
  it('updates, removes at zero and clears one shop only', () => {
    cartActions.add(makeCartItem({ quantity: 1 }))
    cartActions.add(makeCartItem({ variantId: 'b1', shop: otherShop }))
    cartActions.setQuantity('prod-test-v1', 3)
    expect(items().find((item) => item.variantId === 'prod-test-v1')?.quantity).toBe(3)
    cartActions.setQuantity('prod-test-v1', 99)
    expect(items().find((item) => item.variantId === 'prod-test-v1')?.quantity).toBe(5)
    cartActions.setQuantity('prod-test-v1', 0)
    expect(items().map((item) => item.variantId)).toEqual(['b1'])
    cartActions.clearShop('shop-b')
    expect(items()).toEqual([])
  })
})

describe('cartActions.applyQuote', () => {
  it('re-prices lines, trims to stock and drops unavailable items', () => {
    cartActions.add(makeCartItem({ quantity: 4, price: 25 }))
    cartActions.add(makeCartItem({ variantId: 'gone', quantity: 1 }))
    cartActions.applyQuote({
      lines: [
        { variantId: 'prod-test-v1', status: 'insufficient_stock', price: 30, available: 2 },
        { variantId: 'gone', status: 'unavailable', price: 30, available: 0 },
      ],
    })
    expect(items()).toHaveLength(1)
    expect(items()[0]).toMatchObject({ price: 30, quantity: 2, maxQuantity: 2 })
  })
})

describe('groupByShop and cartCount', () => {
  it('groups lines per shop with subtotals and counts', () => {
    const lines = [
      makeCartItem({ quantity: 2 }),
      makeCartItem({ variantId: 'v2', price: 10, quantity: 1 }),
      makeCartItem({ variantId: 'v3', price: 5, quantity: 3, shop: otherShop }),
    ]
    const groups = groupByShop(lines)
    expect(groups.map((group) => group.shop.id)).toEqual(['shop-test', 'shop-b'])
    expect(groups[0]).toMatchObject({ subtotal: 70, count: 3 })
    expect(groups[1]).toMatchObject({ subtotal: 15, count: 3 })
    expect(cartCount(lines)).toBe(6)
  })
})
