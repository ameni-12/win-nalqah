import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { Favorite, FavoriteKind } from '@/types/account'
import { useSession } from '@/features/auth/hooks/useSession'
import { getFavoriteItems, getFavorites, setFavorite } from '../api/favorites.service'

export const favoriteKeys = {
  all: ['favorites'] as const,
  ids: () => [...favoriteKeys.all, 'ids'] as const,
  items: () => [...favoriteKeys.all, 'items'] as const,
}

/** Saved ids for the signed-in user (empty for guests). */
export function useFavorites() {
  const { isAuthenticated } = useSession()
  const query = useQuery({ queryKey: favoriteKeys.ids(), queryFn: getFavorites, enabled: isAuthenticated })
  return isAuthenticated ? query.data ?? [] : []
}

export function useIsFavorite(kind: FavoriteKind, id: string) {
  return useFavorites().some((item) => item.kind === kind && item.id === id)
}

export function useFavoriteItems() {
  return useQuery({ queryKey: favoriteKeys.items(), queryFn: getFavoriteItems })
}

/** Optimistic toggle: the heart flips instantly and rolls back if the request fails. */
export function useSetFavorite() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: setFavorite,
    onMutate: async ({ kind, id, saved }) => {
      await queryClient.cancelQueries({ queryKey: favoriteKeys.ids() })
      const previous = queryClient.getQueryData<Favorite[]>(favoriteKeys.ids())
      queryClient.setQueryData<Favorite[]>(favoriteKeys.ids(), (current = []) => {
        const rest = current.filter((item) => !(item.kind === kind && item.id === id))
        return saved ? [...rest, { kind, id, addedAt: new Date().toISOString() }] : rest
      })
      return { previous }
    },
    onError: (_error, _variables, context) => queryClient.setQueryData(favoriteKeys.ids(), context?.previous),
    onSettled: () => queryClient.invalidateQueries({ queryKey: favoriteKeys.all }),
  })
}
