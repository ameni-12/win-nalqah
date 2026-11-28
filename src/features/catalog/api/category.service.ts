import { env } from '@/config/env'
import { apiClient } from '@/lib/api-client'
import { loadMocks } from '@/lib/mock-loader'
import type { Category, CategoryOverview } from '@/types/marketplace'

export async function getCategories(): Promise<Category[]> {
  if (env.useMocks) {
    const { mockCategories, mockResponse } = await loadMocks()
    return mockResponse(mockCategories)
  }

  const { data } = await apiClient.get<Category[]>('/categories')
  return data
}

/** Categories with shop, product and service counts. */
export async function getCategoryOverview(): Promise<CategoryOverview[]> {
  if (env.useMocks) {
    const { catalogShops, mockCategories, mockProducts, mockResponse, mockServices } = await loadMocks()
    const shops = catalogShops()
    const count = (items: { category: { slug: string } }[], slug: string) =>
      items.filter((item) => item.category.slug === slug).length
    return mockResponse(
      mockCategories.map((category) => ({
        ...category,
        counts: {
          shops: count(shops, category.slug),
          products: count(mockProducts, category.slug),
          services: count(mockServices, category.slug),
        },
      })),
    )
  }

  const { data } = await apiClient.get<CategoryOverview[]>('/categories/overview')
  return data
}
