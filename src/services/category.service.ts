import { env } from '@/config/env'
import { apiClient } from '@/lib/api-client'
import { mockCategories } from '@/mocks/categories'
import { mockProducts } from '@/mocks/products'
import { mockServices } from '@/mocks/services'
import { mockShops } from '@/mocks/shops'
import { mockResponse } from '@/mocks/utils'
import type { Category, CategoryOverview } from '@/types/marketplace'

export async function getCategories(): Promise<Category[]> {
  if (env.useMocks) return mockResponse(mockCategories)

  const { data } = await apiClient.get<Category[]>('/categories')
  return data
}

/** Categories with shop, product and service counts. */
export async function getCategoryOverview(): Promise<CategoryOverview[]> {
  if (env.useMocks) {
    const count = (items: { category: { slug: string } }[], slug: string) =>
      items.filter((item) => item.category.slug === slug).length
    return mockResponse(
      mockCategories.map((category) => ({
        ...category,
        counts: {
          shops: count(mockShops, category.slug),
          products: count(mockProducts, category.slug),
          services: count(mockServices, category.slug),
        },
      })),
    )
  }

  const { data } = await apiClient.get<CategoryOverview[]>('/categories/overview')
  return data
}
