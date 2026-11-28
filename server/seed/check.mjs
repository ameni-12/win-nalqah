// Verifies the seed data set: ids, uniqueness, references, status machines, slot capacity,
// pricing and denormalised ratings. Exits with code 1 on any problem.
// Usage: node server/seed/check.mjs
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import * as R from './rules.mjs'

const DIR = join(dirname(fileURLToPath(import.meta.url)), 'data')
const load = (name) => JSON.parse(readFileSync(join(DIR, `${name}.json`), 'utf8'))
const db = Object.fromEntries(
  ['categories', 'users', 'shops', 'products', 'services', 'orders', 'reservations', 'reviews', 'favorites'].map((name) => [name, load(name)]),
)

const problems = []
const fail = (where, message) => problems.push(`${where}: ${message}`)
const byId = (collection) => new Map(db[collection].map((doc) => [doc._id, doc]))
const index = Object.fromEntries(Object.keys(db).map((name) => [name, byId(name)]))
const anchor = R.ANCHOR.toISOString()
const isIso = (value) => typeof value === 'string' && !Number.isNaN(Date.parse(value)) && value.endsWith('Z')
const round2 = (value) => Math.round(value * 100) / 100

function unique(collection, field) {
  const seen = new Set()
  for (const doc of db[collection]) {
    const value = typeof field === 'function' ? field(doc) : doc[field]
    if (seen.has(value)) fail(collection, `duplicate ${typeof field === 'string' ? field : 'key'} "${value}"`)
    seen.add(value)
  }
}

function checkHistory(where, history, transitions, finalStatus, createdAt) {
  if (!history.length) return fail(where, 'empty history')
  if (history[0].at !== createdAt) fail(where, 'history does not start at createdAt')
  for (let i = 1; i < history.length; i++) {
    const from = history[i - 1].status
    const to = history[i].status
    if (!transitions[from]?.includes(to)) fail(where, `illegal transition ${from} → ${to}`)
    if (history[i].at <= history[i - 1].at) fail(where, `history not increasing at ${to}`)
  }
  if (history.at(-1).status !== finalStatus) fail(where, `status ${finalStatus} ≠ last history entry ${history.at(-1).status}`)
}

// ── Ids and uniqueness ─────────────────────────────────────────────────────────────────────
for (const [name, docs] of Object.entries(db)) {
  unique(name, '_id')
  for (const doc of docs) if (!/^[0-9a-f]{24}$/.test(doc._id)) fail(name, `invalid ObjectId ${doc._id}`)
}
unique('users', (user) => user.email.toLowerCase())
unique('categories', 'slug')
unique('shops', 'slug')
unique('products', 'slug')
unique('services', 'slug')
unique('orders', 'number')
unique('reservations', 'number')
unique('reviews', (review) => `${review.userId}|${review.targetType}|${review.targetId}`)
unique('favorites', (favorite) => `${favorite.userId}|${favorite.kind}|${favorite.targetId}`)
const skus = new Set()
for (const product of db.products) {
  for (const variant of product.variants) {
    if (skus.has(variant.sku)) fail('products', `duplicate sku ${variant.sku}`)
    skus.add(variant.sku)
  }
}

// ── Users ──────────────────────────────────────────────────────────────────────────────────
const phone = /^(\+216\s?)?(\d{2}\s?\d{3}\s?\d{3})$/
for (const user of db.users) {
  const where = `user ${user.email}`
  if (!['customer', 'seller', 'admin'].includes(user.role)) fail(where, `unknown role ${user.role}`)
  if (!user.email.endsWith('@demo.example')) fail(where, 'email must use the reserved demo domain')
  if (!phone.test(user.phone)) fail(where, `invalid phone ${user.phone}`)
  if ('password' in user || 'passwordHash' in user) fail(where, 'passwords must not be stored in the seed')
  if (user.createdAt > anchor) fail(where, 'created after the anchor')
}

// ── Shops ──────────────────────────────────────────────────────────────────────────────────
const ownerCount = new Map()
for (const shop of db.shops) {
  const where = `shop ${shop.slug}`
  const owner = index.users.get(shop.ownerId)
  if (owner?.role !== 'seller') fail(where, 'owner is missing or not a seller')
  ownerCount.set(shop.ownerId, (ownerCount.get(shop.ownerId) ?? 0) + 1)
  if (!index.categories.has(shop.categoryId)) fail(where, 'unknown category')
  if (!R.VERIFICATION_STATUSES.includes(shop.verification.status)) fail(where, `bad verification ${shop.verification.status}`)
  if (shop.verification.status !== 'unverified' && !shop.verification.request) fail(where, 'verification without request')
  const [lng, lat] = shop.location.geo.coordinates
  if (shop.location.geo.type !== 'Point' || lng < 7.5 || lng > 11.6 || lat < 30.2 || lat > 37.6) fail(where, 'location outside Tunisia')
  if (shop.openingHours.length !== 7 || !shop.openingHours.some((day) => day.open)) fail(where, 'opening hours must list 7 days, one open')
  for (const day of shop.openingHours) if (day.open && day.from >= day.to) fail(where, `closes before it opens on weekday ${day.weekday}`)
  if (shop.contact.whatsapp && !/^216\d{8}$/.test(shop.contact.whatsapp)) fail(where, 'whatsapp must be 216 + 8 digits')
}
for (const seller of db.users.filter((user) => user.role === 'seller')) {
  if (ownerCount.get(seller._id) !== 1) fail(`seller ${seller.email}`, 'must own exactly one shop')
}

// ── Products and services ──────────────────────────────────────────────────────────────────
for (const product of db.products) {
  const where = `product ${product.slug}`
  const shop = index.shops.get(product.shopId)
  if (!shop) fail(where, 'unknown shop')
  if (product.categoryId !== shop?.categoryId) fail(where, 'category differs from its shop')
  if (!product.variants.length) fail(where, 'no variants')
  if (product.price !== Math.min(...product.variants.map((variant) => variant.price))) fail(where, 'price is not the lowest variant price')
  for (const variant of product.variants) {
    if (!(variant.price > 0)) fail(where, `variant ${variant.sku} price must be positive`)
    if (!Number.isInteger(variant.stock) || variant.stock < 0) fail(where, `variant ${variant.sku} stock must be a non-negative integer`)
    if (product.madeToOrder && variant.stock !== 0) fail(where, 'made-to-order variants carry no stock')
  }
  if (product.createdAt < shop?.createdAt) fail(where, 'created before its shop')
}
for (const service of db.services) {
  const where = `service ${service.slug}`
  const shop = index.shops.get(service.shopId)
  if (!shop) fail(where, 'unknown shop')
  if (service.categoryId !== shop?.categoryId) fail(where, 'category differs from its shop')
  if (!(service.capacity >= 1) || !(service.durationMinutes >= 15)) fail(where, 'capacity/duration out of range')
  if (service.price !== null && !(service.price > 0)) fail(where, 'price must be positive or null')
  for (const rule of service.availability) {
    if (R.toMinutes(rule.start) + service.durationMinutes > R.toMinutes(rule.end)) fail(where, `window ${rule.start}–${rule.end} shorter than one slot`)
  }
  if (shop?.verification.status === 'suspended' && service.status === 'active') fail(where, 'suspended shop with active service')
}

// ── Orders ─────────────────────────────────────────────────────────────────────────────────
for (const order of db.orders) {
  const where = `order ${order.number}`
  const customer = index.users.get(order.userId)
  if (customer?.role !== 'customer') fail(where, 'buyer is missing or not a customer')
  const shop = index.shops.get(order.shopId)
  if (!shop) fail(where, 'unknown shop')
  if (order.shop.name !== shop?.name) fail(where, 'shop snapshot mismatch')
  for (const item of order.items) {
    const product = index.products.get(item.productId)
    if (product?.shopId !== order.shopId) fail(where, `item ${item.productId} not sold by this shop`)
    const variant = product?.variants.find((entry) => entry._id === item.variantId)
    if (!variant) fail(where, `unknown variant ${item.variantId}`)
    if (!(item.quantity >= 1)) fail(where, 'quantity must be at least 1')
    if (product && product.createdAt >= order.createdAt) fail(where, 'ordered before the product existed')
  }
  const subtotal = round2(order.items.reduce((sum, item) => sum + item.price * item.quantity, 0))
  if (order.subtotal !== subtotal) fail(where, `subtotal ${order.subtotal} ≠ ${subtotal}`)
  if (order.deliveryFee !== R.deliveryFeeFor(subtotal, order.fulfilment)) fail(where, 'wrong delivery fee')
  if (order.total !== round2(order.subtotal + order.deliveryFee)) fail(where, 'total ≠ subtotal + fee')
  if (order.payment !== (order.fulfilment === 'delivery' ? 'cash_on_delivery' : 'pay_on_pickup')) fail(where, 'payment does not match fulfilment')
  if ((order.fulfilment === 'delivery') !== Boolean(order.address)) fail(where, 'address must be present exactly for deliveries')
  checkHistory(where, order.history, R.ORDER_TRANSITIONS, order.status, order.createdAt)
  if (order.history.some((entry) => entry.status === 'ready_for_pickup') && order.fulfilment !== 'pickup') fail(where, 'ready_for_pickup on a delivery')
  if (order.history.some((entry) => entry.status === 'out_for_delivery') && order.fulfilment !== 'delivery') fail(where, 'out_for_delivery on a pickup')
  if (order.history.at(-1).at > anchor) fail(where, 'history goes past the anchor')
  if (customer && customer.createdAt >= order.createdAt) fail(where, 'placed before the customer registered')
  if (order.status === 'cancelled' && !order.cancellation?.reason) fail(where, 'cancelled without reason')
  if (order.status === 'rejected' && !order.rejectionReason) fail(where, 'rejected without reason')
}

// ── Reservations ───────────────────────────────────────────────────────────────────────────
for (const reservation of db.reservations) {
  const where = `reservation ${reservation.number}`
  const service = index.services.get(reservation.serviceId)
  const customer = index.users.get(reservation.userId)
  if (customer?.role !== 'customer') fail(where, 'booker is missing or not a customer')
  if (!service) {
    fail(where, 'unknown service')
    continue
  }
  if (reservation.shopId !== service.shopId) fail(where, 'shop differs from the service’s shop')
  if (!(reservation.partySize >= 1 && reservation.partySize <= service.capacity)) fail(where, 'party size exceeds capacity')
  const valid = (slot) => R.slotsOn(service, slot.start.slice(0, 10)).some((item) => item.start === slot.start && item.end === slot.end)
  if (!valid(reservation.slot)) fail(where, `slot ${reservation.slot.start} is not a bookable slot`)
  if (reservation.proposedSlot && !valid(reservation.proposedSlot)) fail(where, 'proposed slot is not bookable')
  if ((reservation.status === 'alternative_proposed') !== Boolean(reservation.proposedSlot)) fail(where, 'proposedSlot must be set exactly while a proposal is open')
  const expectedTotal = service.price === null ? null : service.price * reservation.partySize
  if (reservation.total !== expectedTotal) fail(where, 'total ≠ price × party size')
  checkHistory(where, reservation.history, R.RESERVATION_TRANSITIONS, reservation.status, reservation.createdAt)

  const start = R.localToInstant(reservation.slot.start).toISOString()
  const end = R.localToInstant(reservation.slot.end).toISOString()
  const isPast = end <= anchor
  if (isPast && ['requested', 'confirmed', 'alternative_proposed'].includes(reservation.status)) fail(where, 'past booking left open')
  if (!isPast && ['completed', 'no_show'].includes(reservation.status)) fail(where, 'future booking already completed')
  if (reservation.createdAt >= start) fail(where, 'requested after the slot started')
  if (reservation.createdAt > anchor) fail(where, 'requested after the anchor')
  if (customer && customer.createdAt >= reservation.createdAt) fail(where, 'booked before the customer registered')
}
for (const [key, seats] of R.occupancy(db.reservations)) {
  const [serviceId, start] = key.split('|')
  const service = index.services.get(serviceId)
  if (service && seats > service.capacity) fail(`service ${service.slug}`, `${seats} seats booked at ${start} (capacity ${service.capacity})`)
}

// ── Reviews and ratings ────────────────────────────────────────────────────────────────────
const targetIndex = { product: index.products, service: index.services, shop: index.shops }
for (const review of db.reviews) {
  const where = `review ${review._id}`
  const target = targetIndex[review.targetType]?.get(review.targetId)
  if (!target) fail(where, `unknown ${review.targetType}`)
  const targetShopId = review.targetType === 'shop' ? target?._id : target?.shopId
  if (review.shopId !== targetShopId) fail(where, 'shopId does not match the target')
  if (!Number.isInteger(review.rating) || review.rating < 1 || review.rating > 5) fail(where, 'rating must be an integer 1–5')
  if (review.createdAt > anchor || (review.reply && review.reply.at > anchor)) fail(where, 'dated after the anchor')
  if (review.verified) {
    const source = review.source.type === 'order' ? index.orders.get(review.source.id) : index.reservations.get(review.source.id)
    if (!source || source.userId !== review.userId || source.status !== 'completed') fail(where, 'verified review without a completed purchase')
    else if (source.shopId !== review.shopId) fail(where, 'source belongs to another shop')
    else if (review.targetType === 'product' && !source.items.some((item) => item.productId === review.targetId)) fail(where, 'product not in the order')
    else if (review.targetType === 'service' && source.serviceId !== review.targetId) fail(where, 'service not in the booking')
    else if (review.createdAt <= source.history.at(-1).at) fail(where, 'reviewed before completion')
  }
}
for (const [collection, targetType] of [['shops', 'shop'], ['products', 'product'], ['services', 'service']]) {
  for (const doc of db[collection]) {
    const ratings = db.reviews.filter((review) => review.status === 'published' && review.targetType === targetType && review.targetId === doc._id).map((review) => review.rating)
    const expected = R.ratingSummary(ratings)
    if (doc.rating.average !== expected.average || doc.rating.count !== expected.count) fail(`${targetType} ${doc.slug}`, 'rating summary out of date')
  }
}

// ── Favorites ──────────────────────────────────────────────────────────────────────────────
for (const favorite of db.favorites) {
  const target = targetIndex[favorite.kind]?.get(favorite.targetId)
  if (!target) fail(`favorite ${favorite._id}`, `unknown ${favorite.kind}`)
  if (index.users.get(favorite.userId)?.role !== 'customer') fail(`favorite ${favorite._id}`, 'owner is not a customer')
  if (favorite.createdAt > anchor) fail(`favorite ${favorite._id}`, 'dated after the anchor')
}

// ── Report ─────────────────────────────────────────────────────────────────────────────────
const counts = Object.fromEntries(Object.entries(db).map(([name, docs]) => [name, docs.length]))
if (problems.length) {
  console.error(`✗ ${problems.length} problem(s) in the seed data set:`)
  for (const problem of problems.slice(0, 50)) console.error(`  - ${problem}`)
  if (problems.length > 50) console.error(`  … and ${problems.length - 50} more`)
  process.exit(1)
}
console.log('✓ Seed data set is consistent.')
console.table(counts)
