import { describe, expect, it } from 'vitest'
import { makeProduct } from '@/test/fixtures'
import { buildCartQuote } from './cart-quote'

const line = (overrides: Partial<{ productId: string; variantId: string; quantity: number; price: number }> = {}) => ({
  productId: 'prod-test',
  variantId: 'prod-test-v1',
  quantity: 2,
  price: 30,
  ...overrides,
})

describe('buildCartQuote', () => {
  it('confirms unchanged lines and totals them', () => {
    const quote = buildCartQuote([makeProduct()], 'shop-test', [line()])
    expect(quote.hasChanges).toBe(false)
    expect(quote.lines[0].status).toBe('ok')
    expect(quote.subtotal).toBe(60)
  })

  it('flags price changes and prices at the current price', () => {
    const quote = buildCartQuote([makeProduct()], 'shop-test', [line({ price: 25 })])
    expect(quote.lines[0]).toMatchObject({ status: 'price_changed', previousPrice: 25, price: 30 })
    expect(quote.subtotal).toBe(60)
    expect(quote.hasChanges).toBe(true)
  })

  it('caps quantities at available stock', () => {
    const quote = buildCartQuote([makeProduct()], 'shop-test', [line({ quantity: 8 })])
    expect(quote.lines[0]).toMatchObject({ status: 'insufficient_stock', available: 5 })
    expect(quote.subtotal).toBe(150)
  })

  it('marks out-of-stock, unknown and other-shop items unavailable', () => {
    const quote = buildCartQuote([makeProduct()], 'shop-test', [
      line({ variantId: 'prod-test-v2', price: 50 }),
      line({ productId: 'missing' }),
    ])
    expect(quote.lines.map((item) => item.status)).toEqual(['unavailable', 'unavailable'])
    expect(quote.subtotal).toBe(0)
    expect(buildCartQuote([makeProduct()], 'another-shop', [line()]).lines[0].status).toBe('unavailable')
  })

  it('does not limit made-to-order quantities', () => {
    const product = makeProduct({ madeToOrder: true })
    const quote = buildCartQuote([product], 'shop-test', [line({ quantity: 9 })])
    expect(quote.lines[0]).toMatchObject({ status: 'ok', available: null })
    expect(quote.subtotal).toBe(270)
  })
})
