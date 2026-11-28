// Generates the Win Nal9ah seed data set into ./data (one JSON array per MongoDB collection).
// Deterministic: a fixed PRNG seed and a fixed reference date (rules.ANCHOR) give identical
// output on every run. Usage: node server/seed/generate.mjs
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import * as C from './content.mjs'
import * as R from './rules.mjs'

const OUT_DIR = join(dirname(fileURLToPath(import.meta.url)), 'data')
const SEED = 20261128
const TARGET = { customers: 80, orders: 220, reservations: 180 }

// ── Deterministic randomness ────────────────────────────────────────────────────────────────
function mulberry32(state) {
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const random = mulberry32(SEED)
const int = (min, max) => min + Math.floor(random() * (max - min + 1))
const pick = (items) => items[Math.floor(random() * items.length)]
const chance = (probability) => random() < probability
function shuffle(items) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[items[i], items[j]] = [items[j], items[i]]
  }
  return items
}
const sample = (items, count) => shuffle([...items]).slice(0, count)
/** entries: [value, weight][] */
function weighted(entries) {
  let roll = random() * entries.reduce((sum, [, weight]) => sum + weight, 0)
  for (const [value, weight] of entries) {
    roll -= weight
    if (roll < 0) return value
  }
  return entries.at(-1)[0]
}

// ── Helpers ─────────────────────────────────────────────────────────────────────────────────
const CODES = { categories: 'c1', users: 'a1', shops: 'b1', products: 'd1', services: 'e1', orders: 'f1', reservations: 'f2', reviews: 'f3', favorites: 'f4' }
const counters = {}
/** Stable 24-hex ObjectId per collection: "65" + collection code + counter. */
function oid(collection) {
  counters[collection] = (counters[collection] ?? 0) + 1
  return `65${CODES[collection]}${counters[collection].toString(16).padStart(20, '0')}`
}
const slugify = (text) =>
  text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const ascii = (text) => slugify(text).replace(/-/g, '')
const image = (key) => `/images/mock/${key}.webp`
const plusMinutes = (date, minutes) => new Date(date.getTime() + minutes * 60_000)
const plusDays = (date, days) => plusMinutes(date, days * 1440)
const iso = (date) => date.toISOString()
const roundPrice = (value) => (value >= 50 ? Math.round(value) : Math.round(value * 2) / 2)
const maxDate = (...dates) => new Date(Math.max(...dates.map((date) => date.getTime())))
const ANCHOR = R.ANCHOR
const TODAY = R.localDate(ANCHOR)

let phoneCounter = 0
/** Obviously fictional numbers in the valid 8-digit format ("2X 000 NNN"). */
const fakePhone = () => {
  phoneCounter++
  return `${pick(['20', '22', '50', '52', '98'])} 000 ${String(phoneCounter).padStart(3, '0')}`
}
const whatsappOf = (phone) => `216${phone.replace(/\D/g, '')}`

// ── Categories ──────────────────────────────────────────────────────────────────────────────
const categories = C.CATEGORIES.map((category, index) => ({
  _id: oid('categories'),
  slug: category.slug,
  name: category.name,
  description: category.description,
  icon: category.icon,
  imageUrl: image(category.image),
  sortOrder: index,
}))
const categoryBySlug = new Map(categories.map((category) => [category.slug, category]))

// ── Users ───────────────────────────────────────────────────────────────────────────────────
const users = []
const usedNames = new Set(['Amira Ben Ali', 'Lella Couture'])
const usedEmails = new Set()
function newPerson() {
  let name
  do name = `${pick(C.FIRST_NAMES)} ${pick(C.LAST_NAMES)}`
  while (usedNames.has(name))
  usedNames.add(name)
  const [first, ...rest] = name.split(' ')
  let email = `${ascii(first)}.${ascii(rest.join(' '))}@demo.example`
  for (let n = 2; usedEmails.has(email); n++) email = `${ascii(first)}.${ascii(rest.join(' '))}${n}@demo.example`
  usedEmails.add(email)
  return { name, email }
}
function addUser({ name, email, role, town, createdAt }) {
  usedEmails.add(email)
  const user = {
    _id: oid('users'),
    name,
    email,
    role,
    phone: fakePhone(),
    city: town,
    governorate: C.TOWNS[town].governorate,
    status: 'active',
    emailVerified: true,
    createdAt: iso(createdAt),
    updatedAt: iso(createdAt),
  }
  users.push(user)
  return user
}

addUser({ name: 'Win Nal9ah Admin', email: 'admin@demo.example', role: 'admin', town: 'Tunis', createdAt: new Date('2025-01-05T09:00:00Z') })
const amira = addUser({ name: 'Amira Ben Ali', email: 'amira@demo.example', role: 'customer', town: 'Sousse', createdAt: new Date('2026-01-10T09:00:00Z') })

const BIG_TOWNS = ['Tunis', 'Tunis', 'Ariana', 'Sousse', 'Sousse', 'Sfax', 'Sfax', 'Nabeul', 'Monastir', 'Bizerte', 'La Marsa', 'Ben Arous']
const customerWindow = [new Date('2025-03-01T00:00:00Z').getTime(), new Date('2026-10-31T00:00:00Z').getTime()]
for (let i = 1; i < TARGET.customers; i++) {
  const town = chance(0.7) ? pick(BIG_TOWNS) : pick(Object.keys(C.TOWNS))
  const createdAt = new Date(customerWindow[0] + random() * (customerWindow[1] - customerWindow[0]))
  addUser({ ...newPerson(), role: 'customer', town, createdAt })
}
const customers = users.filter((user) => user.role === 'customer')

// ── Shops (and their sellers) ───────────────────────────────────────────────────────────────
const ABOUT = {
  fashion: 'Everything is cut and finished by hand in the workshop behind the counter. Sizes can be adjusted while you wait.',
  'food-grocery': 'Products are prepared in small batches and sold within weeks, so stock changes with the season.',
  'handmade-crafts': 'Each piece is made and finished by hand, so colours and sizes vary slightly. Custom orders are welcome.',
  'home-decor': 'Pieces are sourced directly from the makers, with the name of the artisan on every label. Delivery anywhere in Tunisia.',
  beauty: 'All products are blended or pressed on site from Tunisian ingredients, without synthetic fillers.',
  services: 'Appointments can be booked online; walk-ins are welcome when a slot is free.',
}
const DOCUMENT_FOR = { 'handmade-crafts': 'artisan_card', fashion: 'artisan_card' }

const shops = []
const shopBias = new Map()
C.SHOPS.forEach((spec, index) => {
  const town = C.TOWNS[spec.town]
  const category = categoryBySlug.get(spec.category)
  const since = new Date(`${spec.since}T09:00:00Z`)
  const seller =
    spec.slug === 'couture-lella-sousse'
      ? addUser({ name: 'Lella Couture', email: 'lella@demo.example', role: 'seller', town: spec.town, createdAt: plusDays(since, -1) })
      : addUser({ ...newPerson(), role: 'seller', town: spec.town, createdAt: plusDays(since, -2) })

  const schedule = C.HOURS[spec.hours]
  const openingHours = [0, 1, 2, 3, 4, 5, 6].map((weekday) =>
    schedule[weekday]
      ? { weekday, open: true, from: schedule[weekday][0], to: schedule[weekday][1] }
      : { weekday, open: false, from: '09:00', to: '18:00' },
  )

  const verification = { status: spec.verification }
  if (spec.verification !== 'unverified') {
    const document = DOCUMENT_FOR[spec.category] && chance(0.6) ? DOCUMENT_FOR[spec.category] : pick(['rne_extract', 'tax_card'])
    const registrationNumber =
      document === 'rne_extract' ? `B${int(10000000, 99999999)}` : document === 'tax_card' ? `${int(1000000, 9999999)}${pick(['A', 'B', 'M', 'N'])}` : `ART-${int(10000, 99999)}`
    verification.request = { document, registrationNumber, submittedAt: iso(plusDays(since, 1)) }
    if (spec.verification !== 'pending') verification.reviewedAt = iso(plusDays(since, 3))
    if (spec.verification === 'rejected') verification.rejectionReason = 'The registration number does not match the shop owner’s name.'
    if (spec.verification === 'suspended') verification.suspendedReason = 'Repeated customer complaints are under review.'
  }

  const phone = seller.phone
  const shop = {
    _id: oid('shops'),
    ownerId: seller._id,
    name: spec.name,
    slug: spec.slug,
    description: spec.description,
    about: `${spec.description}\n\n${ABOUT[spec.category]}`,
    categoryId: category._id,
    imageUrl: image(spec.image),
    logoUrl: null,
    location: {
      area: pick(C.AREAS),
      city: spec.town,
      governorate: town.governorate,
      geo: {
        type: 'Point',
        coordinates: [Number((town.coords[0] + (random() - 0.5) * 0.02).toFixed(5)), Number((town.coords[1] + (random() - 0.5) * 0.02).toFixed(5))],
      },
    },
    openingHours,
    contact: {
      phone,
      whatsapp: chance(0.85) ? whatsappOf(phone) : null,
      email: chance(0.6) ? `contact@${spec.slug}.example` : null,
      website: chance(0.25) ? `https://${spec.slug}.example` : null,
    },
    socialLinks: chance(0.4) ? [{ label: 'Instagram', url: `https://instagram.example/${ascii(spec.name)}` }] : [],
    isFeatured: spec.featured,
    verification,
    rating: { average: 0, count: 0 },
    createdAt: iso(since),
    updatedAt: iso(since),
    deletedAt: null,
  }
  shops.push(shop)
  shopBias.set(shop._id, spec.verification === 'suspended' ? -1 : index % 7 === 3 ? -0.5 : 0)
})
const shopById = new Map(shops.map((shop) => [shop._id, shop]))
const categorySlugOf = (shop) => categories.find((category) => category._id === shop.categoryId).slug
const isListed = (shop) => shop.verification.status !== 'suspended'

// ── Products ────────────────────────────────────────────────────────────────────────────────
const products = []
shops.forEach((shop, shopIndex) => {
  const templates = C.PRODUCTS[categorySlugOf(shop)]
  if (!templates.length) return
  const initials = shop.slug.split('-').map((part) => part[0]).join('').slice(0, 3).toUpperCase()
  sample(templates, int(4, Math.min(8, templates.length))).forEach((template, productIndex) => {
    const _id = oid('products')
    const base = int(template.price[0], template.price[1])
    const madeToOrder = template.madeToOrder ? chance(template.madeToOrder) : false
    const isSingle = template.options.length === 1 && template.options[0] === 'Standard'
    const variants = template.options.map((option, optionIndex) => ({
      _id: `${_id.slice(0, 20)}${String(optionIndex + 1).padStart(4, '0')}`,
      sku: `${initials}${String(shopIndex + 1).padStart(2, '0')}-${String(productIndex + 1).padStart(2, '0')}-${optionIndex + 1}`,
      label: option,
      attributes: isSingle ? {} : { [template.attr]: option },
      price: roundPrice(base * template.steps[optionIndex]),
      stock: madeToOrder ? 0 : int(template.stock[0], template.stock[1]),
    }))
    const createdAt = maxDate(plusDays(new Date(shop.createdAt), int(0, 30)), plusDays(new Date(shop.createdAt), 0))
    products.push({
      _id,
      shopId: shop._id,
      categoryId: shop.categoryId,
      name: template.name,
      slug: slugify(`${template.name} ${shop.slug}`),
      description: template.description,
      images: [image(template.image)],
      price: Math.min(...variants.map((variant) => variant.price)),
      variants,
      madeToOrder,
      status: 'active',
      rating: { average: 0, count: 0 },
      createdAt: iso(createdAt),
      updatedAt: iso(createdAt),
      deletedAt: null,
    })
  })
})

// ── Services ────────────────────────────────────────────────────────────────────────────────
/** Explicit offers so the shops keep the services the frontend mocks show. */
const SERVICE_PICKS = {
  'couture-lella-sousse': ['Express alterations', 'Made-to-measure consultation'],
  'tailleur-ben-salah': ['Express alterations', 'Made-to-measure consultation'],
  'reparation-express-ariana': ['Phone screen repair', 'Small appliance repair'],
  'velo-atelier-la-marsa': ['Bicycle tune-up'],
  'tech-service-ben-arous': ['Phone screen repair', 'Small appliance repair'],
  'henna-art-bizerte': ['Wedding henna design'],
  'studio-lumiere-monastir': ['Portrait photo session'],
  'couture-manouba': ['Express alterations'],
  'dar-fakhar-nabeul': ['Pottery painting class'],
  'poterie-sejnane': ['Wheel-throwing introduction', 'Pottery painting class'],
  'dar-ommi-terroir': ['Couscous cooking class'],
  'mkhabez-hergla': ['Pastry workshop'],
  'attar-el-medina': ['Personal perfume blending'],
  'henna-souk-jara': ['Henna application'],
  'el-hedi-chechia': ['Chechia fitting'],
  'atelier-fadhel': ['Jewellery engraving'],
  'zarbia-kairouan': ['Rug cleaning pickup'],
}
const services = []
for (const shop of shops) {
  const pool = C.SERVICES[categorySlugOf(shop)] ?? []
  const names = SERVICE_PICKS[shop.slug] ?? (pool.length && chance(0.2) ? [pick(pool).name] : [])
  for (const name of names) {
    const template = Object.values(C.SERVICES).flat().find((item) => item.name === name)
    const createdAt = plusDays(new Date(shop.createdAt), int(1, 20))
    services.push({
      _id: oid('services'),
      shopId: shop._id,
      categoryId: shop.categoryId,
      name: template.name,
      slug: slugify(`${template.name} ${shop.slug}`),
      description: template.description,
      images: [shop.imageUrl],
      price: template.price ? roundPrice(int(template.price[0], template.price[1])) : null,
      durationMinutes: template.duration,
      capacity: template.capacity,
      availability: C.SERVICE_HOURS[template.rules].flatMap(([weekdays, start, end]) => weekdays.map((weekday) => ({ weekday, start, end }))),
      highlights: template.highlights,
      status: isListed(shop) ? 'active' : 'hidden',
      rating: { average: 0, count: 0 },
      createdAt: iso(createdAt),
      updatedAt: iso(createdAt),
      deletedAt: null,
    })
  }
}

// ── Orders ──────────────────────────────────────────────────────────────────────────────────
const productsByShop = new Map()
for (const product of products) productsByShop.set(product.shopId, [...(productsByShop.get(product.shopId) ?? []), product])
const sellingShops = shops.filter((shop) => productsByShop.has(shop._id) && isListed(shop))
const shopWeight = (shop) => (shop.isFeatured ? 3 : shop.verification.status === 'verified' ? 2 : 1)

/** Fits step gaps between `start` and the anchor when the natural timeline would overrun it. */
function timeline(start, gaps) {
  const total = gaps.reduce((sum, gap) => sum + gap, 0)
  const room = (ANCHOR.getTime() - start.getTime()) / 60_000 - 5
  const scale = total > room ? Math.max(room, 0) / total : 1
  let at = start
  return gaps.map((gap) => (at = plusMinutes(at, Math.max(1, Math.floor(gap * scale)))))
}

function orderPath(fulfilment, ageDays) {
  const final = fulfilment === 'delivery' ? 'out_for_delivery' : 'ready_for_pickup'
  const status =
    ageDays > 7
      ? weighted([['completed', 80], ['cancelled', 10], ['rejected', 10]])
      : ageDays > 2
        ? weighted([['completed', 50], [final, 20], ['preparing', 15], ['cancelled', 10], ['rejected', 5]])
        : weighted([['pending', 40], ['confirmed', 30], ['preparing', 20], [final, 10]])
  const happy = ['pending', 'confirmed', 'preparing', final, 'completed']
  if (status === 'rejected') return { path: ['pending', 'rejected'], by: 'seller' }
  if (status === 'cancelled') {
    const reached = weighted([[1, 5], [2, 3], [3, 2]])
    const by = reached === 3 ? 'seller' : weighted([['customer', 3], ['seller', 1]])
    return { path: [...happy.slice(0, reached), 'cancelled'], by }
  }
  return { path: happy.slice(0, happy.indexOf(status) + 1) }
}
const ORDER_GAPS = { confirmed: [20, 240], preparing: [60, 1440], ready_for_pickup: [120, 1440], out_for_delivery: [120, 1440], completed: [60, 2880], cancelled: [10, 600], rejected: [15, 300] }

const orders = []
for (let attempt = 0; orders.length < TARGET.orders && attempt < TARGET.orders * 5; attempt++) {
  const ageDays = Math.pow(random(), 1.6) * 150
  const createdAt = plusMinutes(ANCHOR, -Math.floor(ageDays * 1440) - 30)
  const customer = chance(0.03) ? amira : pick(customers)
  const shop = weighted(sellingShops.map((item) => [item, shopWeight(item)]))
  const available = productsByShop.get(shop._id).filter((product) => new Date(product.createdAt) < createdAt)
  if (!available.length || new Date(customer.createdAt) >= createdAt) continue

  const items = sample(available, Math.min(available.length, weighted([[1, 6], [2, 3], [3, 1]]))).map((product) => {
    const variant = pick(product.variants)
    return {
      productId: product._id,
      variantId: variant._id,
      name: product.name,
      variantLabel: variant.label,
      image: product.images[0],
      price: variant.price,
      quantity: variant.price > 100 ? 1 : int(1, 3),
    }
  })
  const subtotal = Math.round(items.reduce((sum, item) => sum + item.price * item.quantity, 0) * 100) / 100
  const fulfilment = chance(0.65) ? 'delivery' : 'pickup'
  const deliveryFee = R.deliveryFeeFor(subtotal, fulfilment)
  const { path, by } = orderPath(fulfilment, ageDays)
  const times = timeline(createdAt, path.slice(1).map((status) => int(...ORDER_GAPS[status])))
  const history = path.map((status, index) => ({
    status,
    at: iso(index === 0 ? createdAt : times[index - 1]),
    by: index === 0 || (status === 'cancelled' && by === 'customer') ? 'customer' : 'seller',
  }))
  const status = path.at(-1)
  const n = orders.length

  const order = {
    _id: oid('orders'),
    number: `WN-${104000 + n * 41}`,
    userId: customer._id,
    shopId: shop._id,
    shop: { name: shop.name, slug: shop.slug },
    items,
    subtotal,
    deliveryFee,
    total: Math.round((subtotal + deliveryFee) * 100) / 100,
    fulfilment,
    payment: fulfilment === 'delivery' ? 'cash_on_delivery' : 'pay_on_pickup',
    status,
    history,
    contact: { name: customer.name, phone: customer.phone },
    address:
      fulfilment === 'delivery'
        ? { street: `${int(1, 120)} ${pick(C.STREETS)}`, city: customer.city, governorate: customer.governorate }
        : null,
    note: chance(0.15) ? pick(C.ORDER_NOTES) : null,
    createdAt: iso(createdAt),
    updatedAt: history.at(-1).at,
  }
  if (status === 'cancelled') order.cancellation = { by, reason: pick(C.CANCEL_REASONS[by]) }
  if (status === 'rejected') order.rejectionReason = pick(C.REJECT_REASONS.slice(0, 2))
  orders.push(order)
}

// ── Reservations ────────────────────────────────────────────────────────────────────────────
const bookable = services.filter((service) => service.status === 'active')
const seats = new Map()
const seatsTaken = (serviceId, start) => seats.get(`${serviceId}|${start}`) ?? 0
const takeSeats = (serviceId, start, count) => seats.set(`${serviceId}|${start}`, seatsTaken(serviceId, start) + count)
const hasRoom = (service, start, count) => seatsTaken(service._id, start) + count <= service.capacity

function nextFreeSlot(service, after, partySize) {
  for (let day = 0; day <= 3; day++) {
    const date = R.addDays(after.start.slice(0, 10), day)
    const slot = R.slotsOn(service, date).find((item) => item.start > after.start && hasRoom(service, item.start, partySize))
    if (slot) return slot
  }
  return null
}

const reservations = []
for (let attempt = 0; reservations.length < TARGET.reservations && attempt < TARGET.reservations * 20; attempt++) {
  const service = weighted(bookable.map((item) => [item, item.capacity > 2 ? 2 : 1]))
  const customer = chance(0.04) ? amira : pick(customers)
  const date = R.addDays(TODAY, int(-90, 14))
  const slots = R.slotsOn(service, date)
  if (!slots.length) continue
  const slot = pick(slots)
  const startAt = R.localToInstant(slot.start)
  const endAt = R.localToInstant(slot.end)
  const isFuture = startAt > ANCHOR
  if (!isFuture && endAt > ANCHOR) continue // in progress right now: skip

  const partySize = service.capacity > 2 ? int(1, Math.min(4, service.capacity)) : 1
  const createdAt = isFuture ? plusMinutes(ANCHOR, -int(60, 72 * 60)) : plusMinutes(startAt, -int(1, 10) * 1440 - int(0, 600))
  if (new Date(customer.createdAt) >= createdAt || new Date(service.createdAt) >= createdAt) continue

  let status = isFuture
    ? weighted([['requested', 35], ['confirmed', 45], ['alternative_proposed', 12], ['cancelled', 5], ['rejected', 3]])
    : weighted([['completed', 72], ['cancelled', 10], ['no_show', 8], ['rejected', 10]])
  let proposedSlot = null
  let originalSlot = null
  if (status === 'alternative_proposed') {
    proposedSlot = nextFreeSlot(service, slot, partySize)
    if (!proposedSlot) status = 'requested'
  }
  const holdsSeats = R.SEAT_HOLDING.includes(status)
  if (holdsSeats && !hasRoom(service, slot.start, partySize)) continue
  // A tenth of past completed bookings went through an accepted proposal (requested at a later time).
  if (status === 'completed' && chance(0.1)) {
    originalSlot = slots.find((item) => item.start > slot.start) ?? null
  }

  const at = (minutesAfterCreation) => {
    const limit = Math.min(ANCHOR.getTime(), startAt.getTime()) - 60_000
    return new Date(Math.min(plusMinutes(createdAt, minutesAfterCreation).getTime(), Math.max(limit, createdAt.getTime() + 60_000)))
  }
  const history = [{ status: 'requested', at: iso(createdAt), by: 'customer' }]
  const answer = int(30, 600)
  const proposalNote = (from) => `The shop suggested ${from.start.slice(11)} instead.`
  switch (status) {
    case 'confirmed':
      history.push({ status: 'confirmed', at: iso(at(answer)), by: 'seller' })
      break
    case 'alternative_proposed':
      history.push({ status: 'alternative_proposed', at: iso(at(answer)), by: 'seller', note: proposalNote(proposedSlot) })
      break
    case 'rejected':
      history.push({ status: 'rejected', at: iso(at(answer)), by: 'seller' })
      break
    case 'cancelled': {
      const confirmedFirst = chance(0.6)
      if (confirmedFirst) history.push({ status: 'confirmed', at: iso(at(answer)), by: 'seller' })
      history.push({ status: 'cancelled', at: iso(at(answer + int(60, 1440))), by: chance(0.8) ? 'customer' : 'seller' })
      break
    }
    case 'completed':
    case 'no_show':
      if (originalSlot) {
        history.push({ status: 'alternative_proposed', at: iso(at(answer)), by: 'seller', note: proposalNote(slot) })
        history.push({ status: 'confirmed', at: iso(at(answer + int(30, 240))), by: 'customer' })
      } else {
        history.push({ status: 'confirmed', at: iso(at(answer)), by: 'seller' })
      }
      history.push({ status, at: iso(status === 'completed' ? endAt : plusMinutes(startAt, 20)), by: 'seller' })
      break
  }
  // Keep the timeline strictly increasing even when steps were clamped to the same minute.
  for (let i = 1; i < history.length; i++) {
    if (history[i].at <= history[i - 1].at) history[i].at = iso(plusMinutes(new Date(history[i - 1].at), 1))
  }
  if (history.at(-1).at > iso(ANCHOR) && !['completed', 'no_show'].includes(status)) continue

  if (holdsSeats) takeSeats(service._id, slot.start, partySize)
  if (proposedSlot) takeSeats(service._id, proposedSlot.start, partySize)

  const shop = shopById.get(service.shopId)
  const n = reservations.length
  const reservation = {
    _id: oid('reservations'),
    number: `WR-${310000 + n * 53}`,
    userId: customer._id,
    serviceId: service._id,
    shopId: shop._id,
    service: { name: service.name, durationMinutes: service.durationMinutes, price: service.price },
    shop: { name: shop.name, slug: shop.slug },
    slot,
    proposedSlot,
    originalSlot,
    partySize,
    total: service.price === null ? null : service.price * partySize,
    status,
    history,
    contact: { name: customer.name, phone: customer.phone },
    note: chance(0.12) ? pick(['First time, please explain the steps.', 'Two of us will come.', 'I may be ten minutes late.']) : null,
    createdAt: iso(createdAt),
    updatedAt: history.at(-1).at,
  }
  if (status === 'cancelled') reservation.cancellation = { by: history.at(-1).by, reason: pick(C.CANCEL_REASONS[history.at(-1).by]) }
  if (status === 'rejected') reservation.rejectionReason = pick(C.REJECT_REASONS.slice(2))
  reservations.push(reservation)
}

// ── Reviews ─────────────────────────────────────────────────────────────────────────────────
const reviews = []
const reviewed = new Set()
function rating(shopId) {
  let value = weighted([[5, 50], [4, 30], [3, 12], [2, 5], [1, 3]])
  if (shopBias.get(shopId) < 0 && chance(-shopBias.get(shopId))) value = Math.max(1, value - 2)
  return value
}
function addReview({ userId, targetType, targetId, shopId, source, after }) {
  const key = `${userId}|${targetType}|${targetId}`
  if (reviewed.has(key)) return
  const createdAt = plusMinutes(after, int(1, 10) * 1440 + int(0, 600))
  if (createdAt > ANCHOR) return
  reviewed.add(key)
  const stars = rating(shopId)
  const review = {
    _id: oid('reviews'),
    userId,
    targetType,
    targetId,
    shopId,
    rating: stars,
    comment: chance(0.8) ? pick(C.REVIEW_COMMENTS[stars]) : null,
    verified: true,
    source,
    status: 'published',
    reply: null,
    createdAt: iso(createdAt),
    updatedAt: iso(createdAt),
  }
  if (chance(stars <= 3 ? 0.5 : 0.2)) {
    const replyAt = plusMinutes(createdAt, int(60, 4320))
    if (replyAt <= ANCHOR) review.reply = { text: pick(C.SELLER_REPLIES), at: iso(replyAt) }
  }
  reviews.push(review)
}
for (const order of orders) {
  if (order.status !== 'completed' || !chance(0.55)) continue
  const completedAt = new Date(order.history.at(-1).at)
  const source = { type: 'order', id: order._id }
  for (const productId of new Set(order.items.map((item) => item.productId))) {
    addReview({ userId: order.userId, targetType: 'product', targetId: productId, shopId: order.shopId, source, after: completedAt })
  }
  if (chance(0.35)) addReview({ userId: order.userId, targetType: 'shop', targetId: order.shopId, shopId: order.shopId, source, after: completedAt })
}
for (const reservation of reservations) {
  if (reservation.status !== 'completed' || !chance(0.5)) continue
  const completedAt = new Date(reservation.history.at(-1).at)
  const source = { type: 'reservation', id: reservation._id }
  addReview({ userId: reservation.userId, targetType: 'service', targetId: reservation.serviceId, shopId: reservation.shopId, source, after: completedAt })
  if (chance(0.25)) addReview({ userId: reservation.userId, targetType: 'shop', targetId: reservation.shopId, shopId: reservation.shopId, source, after: completedAt })
}
reviews.sort((a, b) => a.createdAt.localeCompare(b.createdAt))

// Denormalised rating summaries (published reviews only).
const ratingsOf = (targetType, targetId) =>
  reviews.filter((review) => review.status === 'published' && review.targetType === targetType && review.targetId === targetId).map((review) => review.rating)
for (const shop of shops) shop.rating = R.ratingSummary(ratingsOf('shop', shop._id))
for (const product of products) product.rating = R.ratingSummary(ratingsOf('product', product._id))
for (const service of services) service.rating = R.ratingSummary(ratingsOf('service', service._id))

// ── Favorites ───────────────────────────────────────────────────────────────────────────────
const favorites = []
const listedShops = shops.filter(isListed)
for (const customer of customers) {
  if (customer !== amira && !chance(0.7)) continue
  const seen = new Set()
  for (let i = int(1, 8); i > 0; i--) {
    const kind = weighted([['product', 5], ['shop', 3], ['service', 2]])
    const target = kind === 'product' ? pick(products) : kind === 'shop' ? pick(listedShops) : pick(bookable)
    if (seen.has(target._id)) continue
    seen.add(target._id)
    const from = Math.max(new Date(customer.createdAt).getTime(), new Date(target.createdAt).getTime())
    const createdAt = new Date(from + random() * (ANCHOR.getTime() - from))
    favorites.push({ _id: oid('favorites'), userId: customer._id, kind, targetId: target._id, createdAt: iso(createdAt) })
  }
}

// ── Output ──────────────────────────────────────────────────────────────────────────────────
const collections = { categories, users, shops, products, services, orders, reservations, reviews, favorites }
mkdirSync(OUT_DIR, { recursive: true })
for (const [name, documents] of Object.entries(collections)) {
  writeFileSync(join(OUT_DIR, `${name}.json`), `${JSON.stringify(documents, null, 2)}\n`)
}
const manifest = {
  description: 'Win Nal9ah seed data set. Fictional data for development and demos only.',
  anchor: iso(ANCHOR),
  timezone: 'Africa/Tunis (UTC+1); slots are local "YYYY-MM-DDTHH:mm"',
  seed: SEED,
  counts: Object.fromEntries(Object.entries(collections).map(([name, documents]) => [name, documents.length])),
  demoAccounts: { admin: 'admin@demo.example', customer: amira.email, seller: 'lella@demo.example' },
  passwords: 'Not stored. The loader hashes one shared demo password (bcrypt) for every account.',
}
writeFileSync(join(OUT_DIR, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`)
console.log('Seed data written to server/seed/data:')
console.table(manifest.counts)
