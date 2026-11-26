import { isAxiosError } from 'axios'
import { env } from '@/config/env'
import { apiClient } from '@/lib/api-client'
import { mockServices } from '@/mocks/services'
import { mockResponse, paginate } from '@/mocks/utils'
import type { PaginatedResponse, Service, ServiceQuery } from '@/types/marketplace'
import { applyServiceQuery } from '../lib/service-query'

export async function getServices(query: ServiceQuery = {}): Promise<PaginatedResponse<Service>> {
  if (env.useMocks) {
    return mockResponse(paginate(applyServiceQuery(mockServices, query), query.page, query.pageSize))
  }

  const { data } = await apiClient.get<PaginatedResponse<Service>>('/services', { params: query })
  return data
}

/** Returns null when no service exists with this id. */
export async function getServiceById(serviceId: string): Promise<Service | null> {
  if (env.useMocks) {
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
