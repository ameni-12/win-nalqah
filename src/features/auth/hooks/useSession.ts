import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { User } from '@/types/account'
import { getCurrentUser, login, logout, register, updateProfile } from '../api/auth.service'

export const sessionKey = ['session'] as const

/** Queries scoped to the signed-in user; cleared on login/logout so accounts never see each other's data. */
const USER_SCOPED_KEYS = [['favorites'], ['orders'], ['reservations'], ['seller']] as const

export function useSession() {
  const { data: user = null, isPending } = useQuery({
    queryKey: sessionKey,
    queryFn: getCurrentUser,
    staleTime: 5 * 60_000,
  })
  return { user, isPending, isAuthenticated: Boolean(user) }
}

function useSetSession() {
  const queryClient = useQueryClient()
  return (user: User | null) => {
    USER_SCOPED_KEYS.forEach((queryKey) => queryClient.removeQueries({ queryKey }))
    queryClient.setQueryData(sessionKey, user)
  }
}

export function useLogin() {
  const setSession = useSetSession()
  return useMutation({ mutationFn: login, onSuccess: setSession })
}

export function useRegister() {
  const setSession = useSetSession()
  return useMutation({ mutationFn: register, onSuccess: setSession })
}

export function useLogout() {
  const setSession = useSetSession()
  return useMutation({ mutationFn: logout, onSuccess: () => setSession(null) })
}

export function useUpdateProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: updateProfile,
    onSuccess: (user) => queryClient.setQueryData(sessionKey, user),
  })
}
