import { useQuery } from '@tanstack/react-query'
import type { CartItem } from '@/types/account'
import { quoteCart } from '../api/order.service'

/** Live re-pricing of one shop's cart lines; refetches whenever the lines change. */
export function useCartQuote(shopId: string, items: CartItem[]) {
  const lines = items.map(({ productId, variantId, quantity, price }) => ({ productId, variantId, quantity, price }))
  return useQuery({
    queryKey: ['orders', 'quote', shopId, lines],
    queryFn: () => quoteCart(shopId, lines),
    staleTime: 0,
    enabled: lines.length > 0,
  })
}
