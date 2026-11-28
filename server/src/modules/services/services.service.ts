import { Types, type PipelineStage } from 'mongoose'
import { z } from 'zod'
import { notFound } from '../../lib/errors.ts'
import { objectIdString, pagination, type Paginated } from '../../lib/http.ts'
import { searchPattern } from '../../lib/text.ts'
import { tunisNow } from '../../lib/time.ts'
import { toServiceDto, type LeanService, type ServiceDto } from '../catalog/catalog.dto.ts'
import { buildLookups, categoryIdForSlug, emptyPage, hiddenShopIds } from '../catalog/catalog.lookups.ts'
import { Reservation, SEAT_HOLDING_STATUSES } from '../reservations/reservation.model.ts'
import { Service } from './service.model.ts'

export const serviceQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  category: z.string().trim().max(60).optional(),
  shopId: objectIdString.optional(),
  sort: z.enum(['popular', 'newest', 'price_asc', 'price_desc', 'duration']).default('popular'),
  ...pagination,
})
export type ServiceQuery = z.infer<typeof serviceQuerySchema>

/** Services quoted on request (price null) sort after priced ones in both price orders. */
const SORTS: Record<ServiceQuery['sort'], Record<string, 1 | -1>> = {
  popular: { 'rating.count': -1, 'rating.average': -1, createdAt: -1, _id: 1 },
  newest: { createdAt: -1, _id: 1 },
  price_asc: { priceMissing: 1, price: 1, _id: 1 },
  price_desc: { priceMissing: 1, price: -1, _id: 1 },
  duration: { durationMinutes: 1, _id: 1 },
}

const PUBLIC_SERVICE = { status: 'active' as const, deletedAt: null }

export async function listServices(query: ServiceQuery): Promise<Paginated<ServiceDto>> {
  const hidden = await hiddenShopIds()
  const match: Record<string, unknown> = { ...PUBLIC_SERVICE, shopId: { $nin: hidden } }
  // Aggregation does not cast like find(), so ids are converted here.
  if (query.shopId) match.shopId = { $eq: new Types.ObjectId(query.shopId), $nin: hidden }
  if (query.search) match.searchText = searchPattern(query.search)
  if (query.category) {
    const categoryId = await categoryIdForSlug(query.category)
    if (!categoryId) return emptyPage(query.page, query.pageSize)
    match.categoryId = categoryId
  }

  const pipeline: PipelineStage[] = [
    { $match: match },
    { $addFields: { priceMissing: { $cond: [{ $eq: [{ $ifNull: ['$price', null] }, null] }, 1, 0] } } },
    { $sort: SORTS[query.sort] },
    {
      $facet: {
        items: [{ $skip: (query.page - 1) * query.pageSize }, { $limit: query.pageSize }, { $project: { priceMissing: 0, searchText: 0 } }],
        total: [{ $count: 'count' }],
      },
    },
  ]
  const [result] = await Service.aggregate<{ items: LeanService[]; total: { count: number }[] }>(pipeline)
  const lookups = await buildLookups([...new Set(result.items.map((service) => service.shopId))])
  return {
    items: result.items.map((service) => toServiceDto(service, lookups)),
    total: result.total[0]?.count ?? 0,
    page: query.page,
    pageSize: query.pageSize,
  }
}

async function findPublicService(serviceId: Types.ObjectId) {
  const service = await Service.findOne({ _id: serviceId, ...PUBLIC_SERVICE, shopId: { $nin: await hiddenShopIds() } }).lean()
  if (!service) throw notFound('Service not found.')
  return service
}

export async function getService(serviceId: Types.ObjectId): Promise<ServiceDto> {
  const service = await findPublicService(serviceId)
  return toServiceDto(service, await buildLookups([service.shopId]))
}

/**
 * Seats already taken per upcoming slot start (public; no customer details), for the slot picker.
 * Open proposals hold seats in the proposed slot.
 */
export async function getServiceOccupancy(serviceId: Types.ObjectId, now = new Date()): Promise<Record<string, number>> {
  await findPublicService(serviceId)
  const from = tunisNow(now)
  const reservations = await Reservation.find(
    {
      serviceId,
      $or: [
        { status: { $in: SEAT_HOLDING_STATUSES }, 'slot.start': { $gte: from } },
        { status: 'alternative_proposed', 'proposedSlot.start': { $gte: from } },
      ],
    },
    { status: 1, slot: 1, proposedSlot: 1, partySize: 1 },
  ).lean()

  const occupancy: Record<string, number> = {}
  for (const reservation of reservations) {
    const start = reservation.status === 'alternative_proposed' ? reservation.proposedSlot?.start : reservation.slot.start
    if (start) occupancy[start] = (occupancy[start] ?? 0) + reservation.partySize
  }
  return occupancy
}
