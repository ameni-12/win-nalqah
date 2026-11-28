import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { createApp } from '../src/app.ts'
import { getServiceOccupancy } from '../src/modules/services/services.service.ts'
import { Types } from 'mongoose'
import { manifest, seed, useSeededDatabase } from './setup.ts'

useSeededDatabase()
const api = request(createApp())
const BASE = '/api/v1'

type SeedShop = { _id: string; slug: string; name: string; isFeatured: boolean; verification: { status: string }; location: { city: string } }
type SeedProduct = { _id: string; shopId: string; price: number; madeToOrder: boolean; variants: { stock: number }[] }
type SeedService = { _id: string; shopId: string; status: string; price: number | null }
const shops = seed<SeedShop>('shops')
const publicShops = shops.filter((shop) => shop.verification.status !== 'suspended')
const suspended = shops.find((shop) => shop.verification.status === 'suspended')!

describe('health and errors', () => {
  it('reports the database as up', async () => {
    const res = await api.get(`${BASE}/health`).expect(200)
    expect(res.body).toMatchObject({ status: 'ok', database: 'up' })
  })

  it('answers unknown routes and bad ids with a JSON message', async () => {
    expect((await api.get(`${BASE}/nope`).expect(404)).body).toEqual({ message: 'This endpoint does not exist.' })
    expect((await api.get(`${BASE}/shops/not-an-id`).expect(404)).body).toEqual({ message: 'Shop not found.' })
    expect((await api.get(`${BASE}/products/${new Types.ObjectId()}`).expect(404)).body.message).toBe('Product not found.')
  })

  it('rejects invalid query parameters with details', async () => {
    const res = await api.get(`${BASE}/products?pageSize=500&sort=cheapest`).expect(400)
    expect(res.body.details.map((issue: { path: string }) => issue.path).sort()).toEqual(['pageSize', 'sort'])
  })

  it('sends security headers and no framework fingerprint', async () => {
    const res = await api.get(`${BASE}/health`)
    expect(res.headers['x-powered-by']).toBeUndefined()
    expect(res.headers['x-content-type-options']).toBe('nosniff')
  })
})

describe('categories', () => {
  it('lists the six categories in order', async () => {
    const res = await api.get(`${BASE}/categories`).expect(200)
    expect(res.body.map((category: { slug: string }) => category.slug)).toEqual(['fashion', 'food-grocery', 'handmade-crafts', 'home-decor', 'beauty', 'services'])
  })

  it('counts only public shops, products and services', async () => {
    const res = await api.get(`${BASE}/categories/overview`).expect(200)
    const sum = (key: 'shops' | 'products' | 'services') => res.body.reduce((total: number, category: { counts: Record<string, number> }) => total + category.counts[key], 0)
    const hiddenProducts = seed<SeedProduct>('products').filter((product) => product.shopId === suspended._id).length
    expect(sum('shops')).toBe(publicShops.length)
    expect(sum('products')).toBe(manifest.counts.products - hiddenProducts)
    expect(sum('services')).toBe(seed<SeedService>('services').filter((service) => service.status === 'active').length)
  })
})

describe('shops', () => {
  it('paginates public shops, featured first', async () => {
    const res = await api.get(`${BASE}/shops?pageSize=5`).expect(200)
    expect(res.body).toMatchObject({ total: publicShops.length, page: 1, pageSize: 5 })
    expect(res.body.items).toHaveLength(5)
    const featured = publicShops.filter((shop) => shop.isFeatured).length
    expect((await api.get(`${BASE}/shops?pageSize=${featured}`)).body.items.every((shop: { isFeatured: boolean }) => shop.isFeatured)).toBe(true)
  })

  it('searches without accents and combines filters', async () => {
    const accent = await api.get(`${BASE}/shops?search=epices`).expect(200)
    expect(accent.body.items.map((shop: { name: string }) => shop.name)).toContain('Épices du Sahara')

    const res = await api.get(`${BASE}/shops?category=food-grocery&city=Sfax&sort=name`).expect(200)
    const expected = publicShops.filter((shop) => shop.location.city === 'Sfax' && ['Dar Ommi Terroir', 'Zitouna Oils'].includes(shop.name))
    expect(res.body.items.map((shop: { name: string }) => shop.name)).toEqual(expected.map((shop) => shop.name).sort((a, b) => a.localeCompare(b, 'fr')))
    expect((await api.get(`${BASE}/shops?category=unknown`)).body.total).toBe(0)
  })

  it('serialises the public shape without owner-only fields', async () => {
    const darFakhar = shops.find((shop) => shop.slug === 'dar-fakhar-nabeul')!
    const { body } = await api.get(`${BASE}/shops/${darFakhar._id}`).expect(200)
    expect(body).toMatchObject({
      id: darFakhar._id,
      name: 'Dar Fakhar',
      isVerified: true,
      category: { slug: 'handmade-crafts', name: 'Handmade Crafts' },
      location: { city: 'Nabeul', governorate: 'Nabeul' },
      openingHours: [
        { days: 'Mon – Sat', hours: '08:30 – 18:00' },
        { days: 'Sunday', hours: null },
      ],
    })
    for (const key of ['ownerId', 'verification', 'searchText', '_id', 'deletedAt']) expect(body).not.toHaveProperty(key)
  })

  it('hides suspended shops everywhere', async () => {
    await api.get(`${BASE}/shops/${suspended._id}`).expect(404)
    expect((await api.get(`${BASE}/shops?search=${encodeURIComponent(suspended.name)}`)).body.total).toBe(0)
  })

  it('lists cities that have a public shop', async () => {
    const res = await api.get(`${BASE}/shops/cities`).expect(200)
    expect(res.body).toEqual([...new Set(publicShops.map((shop) => shop.location.city))].sort((a, b) => a.localeCompare(b, 'fr')))
  })
})

describe('products', () => {
  const products = seed<SeedProduct>('products').filter((product) => product.shopId !== suspended._id)

  it('filters by price range (min inclusive, max exclusive) and sorts by price', async () => {
    const res = await api.get(`${BASE}/products?minPrice=20&maxPrice=100&sort=price_asc&pageSize=100`).expect(200)
    expect(res.body.total).toBe(products.filter((product) => product.price >= 20 && product.price < 100).length)
    const prices = res.body.items.map((product: { price: number }) => product.price)
    expect(prices).toEqual([...prices].sort((a, b) => a - b))
  })

  it('excludes sold-out products but keeps made-to-order ones when inStock=true', async () => {
    const res = await api.get(`${BASE}/products?inStock=true&pageSize=1`).expect(200)
    const purchasable = products.filter((product) => product.madeToOrder || product.variants.some((variant) => variant.stock > 0))
    expect(res.body.total).toBe(purchasable.length)
    expect(purchasable.length).toBeLessThan(products.length)
  })

  it('returns a shop’s products with category and shop summaries', async () => {
    const zitouna = shops.find((shop) => shop.slug === 'zitouna-oils-sfax')!
    const res = await api.get(`${BASE}/products?shopId=${zitouna._id}`).expect(200)
    expect(res.body.total).toBe(products.filter((product) => product.shopId === zitouna._id).length)
    expect(res.body.items[0]).toMatchObject({ shop: { id: zitouna._id, name: 'Zitouna Oils' }, category: { slug: 'food-grocery' } })
    expect(res.body.items[0].variants[0]).toHaveProperty('id')
  })
})

describe('services', () => {
  it('puts services quoted on request last in both price orders', async () => {
    for (const sort of ['price_asc', 'price_desc']) {
      const { body } = await api.get(`${BASE}/services?sort=${sort}&pageSize=100`).expect(200)
      const prices: (number | null)[] = body.items.map((service: { price: number | null }) => service.price)
      const firstNull = prices.indexOf(null)
      expect(firstNull).toBeGreaterThan(0)
      expect(prices.slice(firstNull).every((price) => price === null)).toBe(true)
      const priced = prices.slice(0, firstNull) as number[]
      expect(priced).toEqual([...priced].sort((a, b) => (sort === 'price_asc' ? a - b : b - a)))
    }
  })

  it('reports seats taken per upcoming slot, never above capacity', async () => {
    const reservations = seed<{ serviceId: string; status: string; slot: { start: string } }>('reservations')
    const busiest = Object.entries(
      reservations.filter((item) => item.status === 'confirmed').reduce<Record<string, number>>((acc, item) => ({ ...acc, [item.serviceId]: (acc[item.serviceId] ?? 0) + 1 }), {}),
    ).sort((a, b) => b[1] - a[1])[0][0]
    const occupancy = await getServiceOccupancy(new Types.ObjectId(busiest), new Date(manifest.anchor))
    expect(Object.keys(occupancy).length).toBeGreaterThan(0)
    const service = (await api.get(`${BASE}/services/${busiest}`).expect(200)).body
    for (const seats of Object.values(occupancy)) expect(seats).toBeLessThanOrEqual(service.capacity)
    expect((await api.get(`${BASE}/services/${busiest}/occupancy`).expect(200)).headers['cache-control']).toBe('no-store')
  })
})

describe('search', () => {
  it('returns capped groups with full totals', async () => {
    const { body } = await api.get(`${BASE}/search?q=ceramic&limit=2`).expect(200)
    expect(body.query).toBe('ceramic')
    expect(body.products.items.length).toBeLessThanOrEqual(2)
    expect(body.products.total).toBeGreaterThan(2)
    expect(body).toHaveProperty('shops.total')
    expect(body).toHaveProperty('services.items')
  })

  it('accepts the search page’s request (24 per group)', async () => {
    const { body } = await api.get(`${BASE}/search?q=harissa&limit=24`).expect(200)
    expect(body.products.items.map((product: { name: string }) => product.name)).toContain('Traditional harissa')
  })

  it('requires a query', async () => {
    await api.get(`${BASE}/search?q=`).expect(400)
  })
})
