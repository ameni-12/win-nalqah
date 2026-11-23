import { env } from '@/config/env'
import { apiClient } from '@/lib/api-client'
import { mockProducts } from '@/mocks/products'
import { mockResponse } from '@/mocks/utils'
import type { Product, ProductQuery } from '@/types/marketplace'

export async function getProducts(query: ProductQuery = {}): Promise<Product[]> {
  if (env.useMocks) {
    // Mock products are already ordered by popularity; `sort` is applied by the API.
    const products = mockProducts.filter(
      (product) =>
        (!query.category || product.category.slug === query.category) &&
        (!query.shopId || product.shop.id === query.shopId),
    )
    return mockResponse(products.slice(0, query.limit))
  }

  const { data } = await apiClient.get<Product[]>('/products', { params: query })
  return data
}
