import { describe, expect, it } from 'vitest'
import { makeProduct, makeService } from '@/test/fixtures'
import { normalizeText } from '@/lib/text'
import { getProductAvailability, getVariantAvailability } from './product-availability'
import { applyProductQuery, parsePriceRange } from './product-query'
import { applyServiceQuery } from './service-query'

describe('normalizeText', () => {
  it('ignores case and accents', () => {
    expect(normalizeText('  Médenine ')).toBe('medenine')
  })
})

describe('product availability', () => {
  it('derives status from stock and made-to-order', () => {
    const product = makeProduct()
    expect(getVariantAvailability(product, product.variants[1])).toBe('out_of_stock')
    expect(getProductAvailability(product)).toBe('in_stock')
    expect(getProductAvailability(makeProduct({ variants: [{ ...product.variants[0], stock: 2 }] }))).toBe('low_stock')
    expect(getProductAvailability(makeProduct({ madeToOrder: true }))).toBe('made_to_order')
  })
})

describe('applyProductQuery', () => {
  const cheap = makeProduct({ id: 'cheap', name: 'Harissa', price: 9, createdAt: '2026-01-01' })
  const pricey = makeProduct({ id: 'pricey', name: 'Zarbia carpet', price: 900, createdAt: '2026-06-01' })

  it('filters by search and price range', () => {
    expect(applyProductQuery([cheap, pricey], { search: 'HARISSA' }).map((p) => p.id)).toEqual(['cheap'])
    expect(applyProductQuery([cheap, pricey], parsePriceRange('500-')).map((p) => p.id)).toEqual(['pricey'])
    expect(parsePriceRange('not-a-range')).toEqual({})
  })

  it('sorts by price and recency', () => {
    expect(applyProductQuery([pricey, cheap], { sort: 'price_asc' }).map((p) => p.id)).toEqual(['cheap', 'pricey'])
    expect(applyProductQuery([cheap, pricey], { sort: 'newest' }).map((p) => p.id)).toEqual(['pricey', 'cheap'])
  })
})

describe('applyServiceQuery', () => {
  it('sorts quoted services last in both price orders', () => {
    const services = [
      makeService({ id: 'quote', price: null }),
      makeService({ id: 'ten', price: 10 }),
      makeService({ id: 'fifty', price: 50 }),
    ]
    expect(applyServiceQuery(services, { sort: 'price_asc' }).map((s) => s.id)).toEqual(['ten', 'fifty', 'quote'])
    expect(applyServiceQuery(services, { sort: 'price_desc' }).map((s) => s.id)).toEqual(['fifty', 'ten', 'quote'])
  })
})
