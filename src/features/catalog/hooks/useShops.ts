import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query'
import type { ShopQuery } from '@/types/marketplace'
import { getShopById, getShopCities, getShops } from '../api/shop.service'

export const shopKeys = {
  all: ['shops'] as const,
  list: (query: ShopQuery) => [...shopKeys.all, 'list', query] as const,
  infinite: (query: ShopQuery) => [...shopKeys.all, 'infinite', query] as const,
  cities: () => [...shopKeys.all, 'cities'] as const,
  detail: (shopId: string) => [...shopKeys.all, 'detail', shopId] as const,
}

export function useShops(query: ShopQuery = {}) {
  return useQuery({ queryKey: shopKeys.list(query), queryFn: () => getShops(query) })
}

/** Paginated shop listing with "load more" support. */
export function useInfiniteShops(query: Omit<ShopQuery, 'page'>) {
  return useInfiniteQuery({
    queryKey: shopKeys.infinite(query),
    queryFn: ({ pageParam }) => getShops({ ...query, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.page * last.pageSize < last.total ? last.page + 1 : undefined),
    placeholderData: keepPreviousData,
  })
}

export function useShopCities() {
  return useQuery({ queryKey: shopKeys.cities(), queryFn: getShopCities, staleTime: 10 * 60_000 })
}

export function useShop(shopId: string) {
  return useQuery({ queryKey: shopKeys.detail(shopId), queryFn: () => getShopById(shopId) })
}
