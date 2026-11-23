import { env } from '@/config/env'
import { apiClient } from '@/lib/api-client'
import { mockCategories } from '@/mocks/categories'
import { mockResponse } from '@/mocks/utils'
import type { Category } from '@/types/marketplace'

export async function getCategories(): Promise<Category[]> {
  if (env.useMocks) return mockResponse(mockCategories)

  const { data } = await apiClient.get<Category[]>('/categories')
  return data
}
