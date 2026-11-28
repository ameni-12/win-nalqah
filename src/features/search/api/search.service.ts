import { env } from '@/config/env'
import { apiClient } from '@/lib/api-client'
import { loadMocks } from '@/lib/mock-loader'
import { applyShopQuery } from '@/features/catalog/lib/shop-query'
import type { SearchResults } from '@/types/marketplace'
import { applyProductQuery } from '@/features/catalog/lib/product-query'
import { applyServiceQuery } from '@/features/catalog/lib/service-query'

const group = <T>(items: T[], limit: number) => ({ items: items.slice(0, limit), total: items.length })

/** Searches shops, products and services in one request; each group is capped at `limit`. */
export async function searchMarketplace(query: string, limit = 6): Promise<SearchResults> {
  if (env.useMocks) {
    const { catalogShops, mockProducts, mockResponse, mockServices } = await loadMocks()
    return mockResponse(
      {
        query,
        shops: group(applyShopQuery(catalogShops(), { search: query }), limit),
        products: group(applyProductQuery(mockProducts, { search: query }), limit),
        services: group(applyServiceQuery(mockServices, { search: query }), limit),
      },
      150,
    )
  }

  const { data } = await apiClient.get<SearchResults>('/search', { params: { q: query, limit } })
  return data
}
