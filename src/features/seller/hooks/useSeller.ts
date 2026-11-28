import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { SellerShop } from '@/types/seller'
import { useSession } from '@/features/auth/hooks/useSession'
import { createShop, getMyShop, getSellerDashboard, requestVerification } from '../api/seller.service'

export const sellerKeys = {
  all: ['seller'] as const,
  shop: () => [...sellerKeys.all, 'shop'] as const,
  dashboard: () => [...sellerKeys.all, 'dashboard'] as const,
}

/** Public data that changes when a shop is created (listings, counts, search). */
const PUBLIC_SHOP_KEYS = [['shops'], ['categories'], ['search']] as const

/** Only fetched for seller accounts; customers never call seller endpoints. */
export function useMyShop() {
  const { user } = useSession()
  return useQuery({ queryKey: sellerKeys.shop(), queryFn: getMyShop, enabled: user?.role === 'seller' })
}

export function useSellerDashboard() {
  return useQuery({ queryKey: sellerKeys.dashboard(), queryFn: getSellerDashboard, refetchInterval: 15_000 })
}

export function useCreateShop() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createShop,
    onSuccess: (shop: SellerShop) => {
      queryClient.setQueryData(sellerKeys.shop(), shop)
      PUBLIC_SHOP_KEYS.forEach((queryKey) => void queryClient.invalidateQueries({ queryKey }))
    },
  })
}

export function useRequestVerification() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: requestVerification,
    onSuccess: (shop: SellerShop) => queryClient.setQueryData(sellerKeys.shop(), shop),
  })
}
