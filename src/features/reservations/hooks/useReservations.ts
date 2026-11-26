import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { Reservation } from '@/types/account'
import {
  cancelReservation,
  getMyReservations,
  getReservation,
  requestReservation,
  respondToProposal,
} from '../api/reservation.service'
import { isActiveReservation } from '../lib/reservation-rules'

export const reservationKeys = {
  all: ['reservations'] as const,
  list: () => [...reservationKeys.all, 'list'] as const,
  detail: (reservationId: string) => [...reservationKeys.all, 'detail', reservationId] as const,
}

/** Booking requests are answered by the shop; poll while waiting so the answer appears live. */
const LIVE_REFRESH_MS = 6_000
const isAwaitingShop = (reservation: Reservation) => reservation.status === 'pending'

export function useMyReservations() {
  return useQuery({
    queryKey: reservationKeys.list(),
    queryFn: getMyReservations,
    refetchInterval: (query) => (query.state.data?.some(isAwaitingShop) ? LIVE_REFRESH_MS : false),
  })
}

export function useReservation(reservationId: string) {
  return useQuery({
    queryKey: reservationKeys.detail(reservationId),
    queryFn: () => getReservation(reservationId),
    refetchInterval: (query) =>
      query.state.data && isActiveReservation(query.state.data) ? LIVE_REFRESH_MS / 2 : false,
  })
}

function useReservationMutation<TVariables>(mutationFn: (variables: TVariables) => Promise<Reservation>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: (reservation) => {
      queryClient.setQueryData(reservationKeys.detail(reservation.id), reservation)
      void queryClient.invalidateQueries({ queryKey: reservationKeys.list() })
      // Seats changed: refresh slot availability for that service.
      void queryClient.invalidateQueries({ queryKey: ['services', 'occupancy', reservation.service.id] })
    },
  })
}

export const useRequestReservation = () => useReservationMutation(requestReservation)
export const useCancelReservation = () => useReservationMutation(cancelReservation)
export const useRespondToProposal = () =>
  useReservationMutation(({ id, accept }: { id: string; accept: boolean }) => respondToProposal(id, accept))
