import { isAxiosError } from 'axios'
import { env } from '@/config/env'
import { ApiError } from '@/lib/api-error'
import { apiClient } from '@/lib/api-client'
import { loadMocks } from '@/lib/mock-loader'
import type { Reservation, ReservationInput } from '@/types/account'
import { canCancelReservation, getSlotOccupancy, validateBooking } from '../lib/reservation-rules'

type Mocks = Awaited<ReturnType<typeof loadMocks>>

function requireUser(mocks: Mocks): string {
  const userId = mocks.currentUserId()
  if (!userId) throw new ApiError(401, 'Your session has expired. Please log in again.')
  return userId
}

/** Mock: applies simulated shop responses to every reservation and persists them. */
function loadAll(mocks: Mocks): Reservation[] {
  const current = mocks.db.reservations.all()
  const advanced = current.map((reservation) =>
    mocks.advanceMockReservation(
      reservation,
      mocks.mockServices.find((service) => service.id === reservation.service.id),
      current,
    ),
  )
  mocks.db.reservations.save(advanced)
  return advanced
}

const byUpcoming = (a: Reservation, b: Reservation) => b.createdAt.localeCompare(a.createdAt)

/** Capacity, slot validity and double booking are always re-checked server-side. */
export async function requestReservation(input: ReservationInput): Promise<Reservation> {
  if (env.useMocks) {
    const mocks = await loadMocks()
    await mocks.mockResponse(null, 800)
    const userId = requireUser(mocks)
    const service = mocks.mockServices.find((item) => item.id === input.serviceId)
    if (!service) throw new ApiError(404, 'This service is no longer offered.')

    const all = loadAll(mocks)
    const error = validateBooking({
      service,
      slotStart: input.slotStart,
      partySize: input.partySize,
      occupancy: getSlotOccupancy(all, service.id),
      ownReservations: all.filter((reservation) => reservation.userId === userId),
    })
    if (error) throw new ApiError(409, error)

    const start = new Date(input.slotStart)
    const end = new Date(start.getTime() + service.durationMinutes * 60_000)
    const pad = (value: number) => String(value).padStart(2, '0')
    const localIso = (date: Date) =>
      `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
    const now = new Date().toISOString()

    const reservation: Reservation = {
      id: mocks.newId('resv'),
      number: mocks.newReference('WR'),
      userId,
      service: {
        id: service.id,
        name: service.name,
        image: service.images[0],
        durationMinutes: service.durationMinutes,
        price: service.price,
      },
      shop: service.shop,
      slot: { start: input.slotStart, end: localIso(end) },
      partySize: input.partySize,
      status: 'pending',
      history: [{ status: 'pending', at: now }],
      contact: input.contact,
      note: input.note || undefined,
      createdAt: now,
    }
    mocks.db.reservations.save([...all, reservation])
    return reservation
  }

  const { data } = await apiClient.post<Reservation>('/reservations', input)
  return data
}

export async function getMyReservations(): Promise<Reservation[]> {
  if (env.useMocks) {
    const mocks = await loadMocks()
    const userId = requireUser(mocks)
    return mocks.mockResponse(loadAll(mocks).filter((item) => item.userId === userId).sort(byUpcoming), 250)
  }

  const { data } = await apiClient.get<Reservation[]>('/me/reservations')
  return data
}

/** Returns null when the reservation doesn't exist or belongs to someone else. */
export async function getReservation(reservationId: string): Promise<Reservation | null> {
  if (env.useMocks) {
    const mocks = await loadMocks()
    const userId = requireUser(mocks)
    const reservation = loadAll(mocks).find((item) => item.id === reservationId && item.userId === userId) ?? null
    return mocks.mockResponse(reservation, 200)
  }

  try {
    const { data } = await apiClient.get<Reservation>(`/me/reservations/${encodeURIComponent(reservationId)}`)
    return data
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 404) return null
    throw error
  }
}

/** Mock helper: loads, finds the user's reservation, applies `change` and persists it. */
async function updateOwn(reservationId: string, change: (reservation: Reservation) => Reservation): Promise<Reservation> {
  const mocks = await loadMocks()
  await mocks.mockResponse(null, 500)
  const userId = requireUser(mocks)
  const all = loadAll(mocks)
  const index = all.findIndex((item) => item.id === reservationId && item.userId === userId)
  if (index < 0) throw new ApiError(404, 'Reservation not found.')
  all[index] = change(all[index])
  mocks.db.reservations.save(all)
  return all[index]
}

export async function cancelReservation(reservationId: string): Promise<Reservation> {
  if (env.useMocks) {
    return updateOwn(reservationId, (reservation) => {
      if (!canCancelReservation(reservation)) {
        throw new ApiError(409, 'This booking can no longer be cancelled.')
      }
      return {
        ...reservation,
        status: 'cancelled',
        history: [...reservation.history, { status: 'cancelled', at: new Date().toISOString() }],
      }
    })
  }

  const { data } = await apiClient.post<Reservation>(`/me/reservations/${encodeURIComponent(reservationId)}/cancel`)
  return data
}

/** Accept or decline the alternative time proposed by the shop. */
export async function respondToProposal(reservationId: string, accept: boolean): Promise<Reservation> {
  if (env.useMocks) {
    return updateOwn(reservationId, (reservation) => {
      if (reservation.status !== 'proposed' || !reservation.proposedSlot) {
        throw new ApiError(409, 'There is no pending proposal for this booking.')
      }
      const at = new Date().toISOString()
      return accept
        ? {
            ...reservation,
            status: 'confirmed',
            slot: reservation.proposedSlot,
            proposedSlot: undefined,
            history: [...reservation.history, { status: 'confirmed', at, note: 'You accepted the new time.' }],
          }
        : {
            ...reservation,
            status: 'declined',
            proposedSlot: undefined,
            history: [...reservation.history, { status: 'declined', at, note: 'You declined the new time.' }],
          }
    })
  }

  const { data } = await apiClient.post<Reservation>(
    `/me/reservations/${encodeURIComponent(reservationId)}/${accept ? 'accept' : 'decline'}-proposal`,
  )
  return data
}
