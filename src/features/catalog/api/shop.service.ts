import { isAxiosError } from 'axios'
import { env } from '@/config/env'
import { apiClient } from '@/lib/api-client'
import { applyShopQuery } from '@/features/catalog/lib/shop-query'
import { mockShops } from '@/mocks/shops'
import { mockResponse, paginate } from '@/mocks/utils'
import type { PaginatedResponse, Shop, ShopQuery } from '@/types/marketplace'

export async function getShops(query: ShopQuery = {}): Promise<PaginatedResponse<Shop>> {
  if (env.useMocks) {
    return mockResponse(paginate(applyShopQuery(mockShops, query), query.page, query.pageSize))
  }

  const { data } = await apiClient.get<PaginatedResponse<Shop>>('/shops', { params: query })
  return data
}

/** Returns null when no shop exists with this id. */
export async function getShopById(shopId: string): Promise<Shop | null> {
  if (env.useMocks) {
    return mockResponse(mockShops.find((shop) => shop.id === shopId) ?? null)
  }

  try {
    const { data } = await apiClient.get<Shop>(`/shops/${encodeURIComponent(shopId)}`)
    return data
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 404) return null
    throw error
  }
}

/** Cities that have at least one shop, for location filters. */
export async function getShopCities(): Promise<string[]> {
  if (env.useMocks) {
    const cities = [...new Set(mockShops.map((shop) => shop.location.city))]
    return mockResponse(cities.sort((a, b) => a.localeCompare(b, 'fr')))
  }

  const { data } = await apiClient.get<string[]>('/shops/cities')
  return data
}
