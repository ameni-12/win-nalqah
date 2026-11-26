import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query'
import type { ServiceQuery } from '@/types/marketplace'
import { getServiceById, getServices } from '../api/service.service'

export const serviceKeys = {
  all: ['services'] as const,
  list: (query: ServiceQuery) => [...serviceKeys.all, 'list', query] as const,
  infinite: (query: ServiceQuery) => [...serviceKeys.all, 'infinite', query] as const,
  detail: (serviceId: string) => [...serviceKeys.all, 'detail', serviceId] as const,
}

export function useServices(query: ServiceQuery = {}) {
  return useQuery({ queryKey: serviceKeys.list(query), queryFn: () => getServices(query) })
}

/** Paginated service listing with "load more" support. */
export function useInfiniteServices(query: Omit<ServiceQuery, 'page'>) {
  return useInfiniteQuery({
    queryKey: serviceKeys.infinite(query),
    queryFn: ({ pageParam }) => getServices({ ...query, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.page * last.pageSize < last.total ? last.page + 1 : undefined),
    placeholderData: keepPreviousData,
  })
}

export function useService(serviceId: string) {
  return useQuery({ queryKey: serviceKeys.detail(serviceId), queryFn: () => getServiceById(serviceId) })
}
