import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { getShopById, getShopCities, getShops } from '@/services/shop.service'
import type { ShopQuery } from '@/types/marketplace'

export function useShops(query: ShopQuery = {}) {
  return useQuery({ queryKey: ['shops', query], queryFn: () => getShops(query) })
}

/** Paginated shop listing with "load more" support. */
export function useInfiniteShops(query: Omit<ShopQuery, 'page'>) {
  return useInfiniteQuery({
    queryKey: ['shops', 'infinite', query],
    queryFn: ({ pageParam }) => getShops({ ...query, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.page * last.pageSize < last.total ? last.page + 1 : undefined),
    placeholderData: keepPreviousData,
  })
}

export function useShopCities() {
  return useQuery({ queryKey: ['shops', 'cities'], queryFn: getShopCities, staleTime: 10 * 60_000 })
}

export function useShop(shopId: string) {
  return useQuery({ queryKey: ['shops', 'detail', shopId], queryFn: () => getShopById(shopId) })
}
