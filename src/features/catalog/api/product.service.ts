import { isAxiosError } from 'axios'
import { env } from '@/config/env'
import { apiClient } from '@/lib/api-client'
import { loadMocks } from '@/lib/mock-loader'
import type { PaginatedResponse, Product, ProductQuery } from '@/types/marketplace'
import { applyProductQuery } from '../lib/product-query'

export async function getProducts(query: ProductQuery = {}): Promise<PaginatedResponse<Product>> {
  if (env.useMocks) {
    const { mockProducts, mockResponse, paginate } = await loadMocks()
    return mockResponse(paginate(applyProductQuery(mockProducts, query), query.page, query.pageSize))
  }

  const { data } = await apiClient.get<PaginatedResponse<Product>>('/products', { params: query })
  return data
}

/** Returns null when no product exists with this id. */
export async function getProductById(productId: string): Promise<Product | null> {
  if (env.useMocks) {
    const { mockProducts, mockResponse } = await loadMocks()
    return mockResponse(mockProducts.find((product) => product.id === productId) ?? null)
  }

  try {
    const { data } = await apiClient.get<Product>(`/products/${encodeURIComponent(productId)}`)
    return data
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 404) return null
    throw error
  }
}
