import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { Order } from '@/types/account'
import { cancelOrder, getMyOrders, getOrder, placeOrder } from '../api/order.service'
import { isActiveOrder } from '../lib/order-status'

export const orderKeys = {
  all: ['orders'] as const,
  list: () => [...orderKeys.all, 'list'] as const,
  detail: (orderId: string) => [...orderKeys.all, 'detail', orderId] as const,
}

/** Poll while something is in progress so status changes appear without a reload. */
const LIVE_REFRESH_MS = 8_000

export function useMyOrders() {
  return useQuery({
    queryKey: orderKeys.list(),
    queryFn: getMyOrders,
    refetchInterval: (query) => (query.state.data?.some(isActiveOrder) ? LIVE_REFRESH_MS : false),
  })
}

export function useOrder(orderId: string) {
  return useQuery({
    queryKey: orderKeys.detail(orderId),
    queryFn: () => getOrder(orderId),
    refetchInterval: (query) => (query.state.data && isActiveOrder(query.state.data) ? LIVE_REFRESH_MS / 2 : false),
  })
}

export function usePlaceOrder() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: placeOrder,
    onSuccess: (order) => {
      queryClient.setQueryData(orderKeys.detail(order.id), order)
      void queryClient.invalidateQueries({ queryKey: orderKeys.list() })
    },
  })
}

export function useCancelOrder() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: cancelOrder,
    onSuccess: (order: Order) => {
      queryClient.setQueryData(orderKeys.detail(order.id), order)
      void queryClient.invalidateQueries({ queryKey: orderKeys.list() })
    },
  })
}
