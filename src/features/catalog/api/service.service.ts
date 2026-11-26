import { isAxiosError } from 'axios'
import { env } from '@/config/env'
import { apiClient } from '@/lib/api-client'
import { loadMocks } from '@/lib/mock-loader'
import type { SlotOccupancy } from '@/types/account'
import type { PaginatedResponse, Service, ServiceQuery } from '@/types/marketplace'
import { getSlotOccupancy } from '@/features/reservations/lib/reservation-rules'
import { applyServiceQuery } from '../lib/service-query'

export async function getServices(query: ServiceQuery = {}): Promise<PaginatedResponse<Service>> {
  if (env.useMocks) {
    const { mockResponse, mockServices, paginate } = await loadMocks()
    return mockResponse(paginate(applyServiceQuery(mockServices, query), query.page, query.pageSize))
  }

  const { data } = await apiClient.get<PaginatedResponse<Service>>('/services', { params: query })
  return data
}

/** Returns null when no service exists with this id. */
export async function getServiceById(serviceId: string): Promise<Service | null> {
  if (env.useMocks) {
    const { mockResponse, mockServices } = await loadMocks()
    return mockResponse(mockServices.find((service) => service.id === serviceId) ?? null)
  }

  try {
    const { data } = await apiClient.get<Service>(`/services/${encodeURIComponent(serviceId)}`)
    return data
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 404) return null
    throw error
  }
}

/** Seats already taken per upcoming slot (public; no customer details). */
export async function getServiceOccupancy(serviceId: string): Promise<SlotOccupancy> {
  if (env.useMocks) {
    const { db, mockResponse } = await loadMocks()
    return mockResponse(getSlotOccupancy(db.reservations.all(), serviceId), 150)
  }

  const { data } = await apiClient.get<SlotOccupancy>(`/services/${encodeURIComponent(serviceId)}/occupancy`)
  return data
}
