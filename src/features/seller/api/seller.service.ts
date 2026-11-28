import { isAxiosError } from 'axios'
import { env } from '@/config/env'
import { ApiError } from '@/lib/api-error'
import { apiClient } from '@/lib/api-client'
import { loadMocks } from '@/lib/mock-loader'
import { normalizeText, slugify } from '@/lib/text'
import type { SellerDashboard, SellerShop, ShopInput, VerificationInput } from '@/types/seller'
import { computeDashboard } from '../lib/dashboard'
import { groupOpeningHours } from '../lib/opening-hours'
import { canRequestVerification } from '../lib/verification'

type Mocks = Awaited<ReturnType<typeof loadMocks>>

/** Mock equivalent of `authenticate` + `requireRole('seller')`. */
function requireSeller(mocks: Mocks): string {
  const userId = mocks.currentUserId()
  const user = mocks.db.users.all().find((item) => item.id === userId)
  if (!user) throw new ApiError(401, 'Your session has expired. Please log in again.')
  if (user.role !== 'seller') throw new ApiError(403, 'Only seller accounts can manage a shop.')
  return user.id
}

const findOwnShop = (mocks: Mocks, userId: string) =>
  mocks.db.sellerShops.all().find((shop) => shop.ownerId === userId) ?? null

/** GET /seller/shop — the signed-in seller's shop, or null before onboarding. */
export async function getMyShop(): Promise<SellerShop | null> {
  if (env.useMocks) {
    const mocks = await loadMocks()
    const userId = requireSeller(mocks)
    return mocks.mockResponse(findOwnShop(mocks, userId), 250)
  }

  try {
    const { data } = await apiClient.get<SellerShop>('/seller/shop')
    return data
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 404) return null
    throw error
  }
}

/** POST /seller/shop — one shop per seller; names and slugs are unique across the marketplace. */
export async function createShop(input: ShopInput): Promise<SellerShop> {
  if (env.useMocks) {
    const mocks = await loadMocks()
    await mocks.mockResponse(null, 700)
    const userId = requireSeller(mocks)
    if (findOwnShop(mocks, userId)) throw new ApiError(409, 'You already have a shop. Manage it from your dashboard.')

    const category = mocks.mockCategories.find((item) => item.slug === input.categorySlug)
    if (!category) throw new ApiError(422, 'Choose one of the listed categories.')

    const existing = mocks.catalogShops()
    const name = input.name.trim()
    if (existing.some((shop) => normalizeText(shop.name) === normalizeText(name))) {
      throw new ApiError(409, `A shop called “${name}” already exists. Try adding your city or a distinctive word.`)
    }
    const base = slugify(`${name} ${input.location.city}`) || 'shop'
    let slug = base
    for (let n = 2; existing.some((shop) => shop.slug === slug); n++) slug = `${base}-${n}`

    const shop: SellerShop = {
      id: mocks.newId('shop'),
      slug,
      name,
      description: input.description.trim(),
      category: { id: category.id, slug: category.slug, name: category.name },
      location: input.location,
      isFeatured: false,
      isVerified: false,
      createdAt: new Date().toISOString(),
      openingHours: groupOpeningHours(input.weeklyHours),
      contact: input.contact,
      ownerId: userId,
      weeklyHours: input.weeklyHours,
      verification: { status: 'unverified' },
    }
    mocks.db.sellerShops.save([...mocks.db.sellerShops.all(), shop])
    return structuredClone(shop)
  }

  const { data } = await apiClient.post<SellerShop>('/seller/shop', input)
  return data
}

/** POST /seller/shop/verification — moves the shop to "pending" until an admin reviews it (phase 5). */
export async function requestVerification(input: VerificationInput): Promise<SellerShop> {
  if (env.useMocks) {
    const mocks = await loadMocks()
    await mocks.mockResponse(null, 600)
    const userId = requireSeller(mocks)
    const shops = mocks.db.sellerShops.all()
    const index = shops.findIndex((shop) => shop.ownerId === userId)
    if (index < 0) throw new ApiError(404, 'Create your shop before requesting verification.')
    const { status } = shops[index].verification
    if (!canRequestVerification(status)) {
      throw new ApiError(409, status === 'pending' ? 'Your request is already being reviewed.' : 'Your shop is already verified.')
    }

    shops[index] = {
      ...shops[index],
      verification: {
        status: 'pending',
        request: {
          document: input.document,
          registrationNumber: input.registrationNumber.trim().toUpperCase(),
          note: input.note?.trim() || undefined,
          submittedAt: new Date().toISOString(),
        },
      },
    }
    mocks.db.sellerShops.save(shops)
    return structuredClone(shops[index])
  }

  const { data } = await apiClient.post<SellerShop>('/seller/shop/verification', input)
  return data
}

/** GET /seller/dashboard — KPIs for the signed-in seller's shop. */
export async function getSellerDashboard(): Promise<SellerDashboard> {
  if (env.useMocks) {
    const mocks = await loadMocks()
    const userId = requireSeller(mocks)
    const shop = findOwnShop(mocks, userId)
    if (!shop) throw new ApiError(404, 'Create your shop to see your dashboard.')

    // Same simulated progress the customer views apply, so both sides agree.
    const orders = mocks.db.orders.all().map((order) => mocks.advanceMockOrder(order))
    const stored = mocks.db.reservations.all()
    const reservations = stored.map((reservation) =>
      mocks.advanceMockReservation(
        reservation,
        mocks.mockServices.find((service) => service.id === reservation.service.id),
        stored,
      ),
    )
    mocks.db.orders.save(orders)
    mocks.db.reservations.save(reservations)

    const summary = { id: shop.id, slug: shop.slug, name: shop.name }
    return mocks.mockResponse(computeDashboard({ shop: summary, orders, reservations }), 350)
  }

  const { data } = await apiClient.get<SellerDashboard>('/seller/dashboard')
  return data
}
