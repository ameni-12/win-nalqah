import { useQuery } from '@tanstack/react-query'
import { getProducts } from '@/services/product.service'
import type { ProductQuery } from '@/types/marketplace'

export function useProducts(query: ProductQuery = {}) {
  return useQuery({ queryKey: ['products', query], queryFn: () => getProducts(query) })
}
