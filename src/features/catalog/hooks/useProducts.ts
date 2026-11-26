import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query'
import type { ProductQuery } from '@/types/marketplace'
import { getProductById, getProducts } from '../api/product.service'

export const productKeys = {
  all: ['products'] as const,
  list: (query: ProductQuery) => [...productKeys.all, 'list', query] as const,
  infinite: (query: ProductQuery) => [...productKeys.all, 'infinite', query] as const,
  detail: (productId: string) => [...productKeys.all, 'detail', productId] as const,
}

export function useProducts(query: ProductQuery = {}) {
  return useQuery({ queryKey: productKeys.list(query), queryFn: () => getProducts(query) })
}

/** Paginated product listing with "load more" support. */
export function useInfiniteProducts(query: Omit<ProductQuery, 'page'>) {
  return useInfiniteQuery({
    queryKey: productKeys.infinite(query),
    queryFn: ({ pageParam }) => getProducts({ ...query, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.page * last.pageSize < last.total ? last.page + 1 : undefined),
    placeholderData: keepPreviousData,
  })
}

export function useProduct(productId: string) {
  return useQuery({ queryKey: productKeys.detail(productId), queryFn: () => getProductById(productId) })
}
