import { env } from '@/config/env'
import { ApiError } from '@/lib/api-error'
import { apiClient } from '@/lib/api-client'
import { currentUserId, db } from '@/mocks/db'
import { mockProducts } from '@/mocks/products'
import { mockServices } from '@/mocks/services'
import { mockShops } from '@/mocks/shops'
import { mockResponse } from '@/mocks/utils'
import type { Favorite, FavoriteKind } from '@/types/account'
import type { Product, Service, Shop } from '@/types/marketplace'

export interface FavoriteItems {
  products: Product[]
  shops: Shop[]
  services: Service[]
}

function requireUser(): string {
  const userId = currentUserId()
  if (!userId) throw new ApiError(401, 'Log in to save favorites.')
  return userId
}

/** Lightweight list of saved ids, used to render heart states everywhere. */
export async function getFavorites(): Promise<Favorite[]> {
  if (env.useMocks) return mockResponse(db.favorites.all()[requireUser()] ?? [], 150)

  const { data } = await apiClient.get<Favorite[]>('/me/favorites')
  return data
}

/** Saved items with full details, newest first, for the favorites page. */
export async function getFavoriteItems(): Promise<FavoriteItems> {
  if (env.useMocks) {
    const favorites = [...(db.favorites.all()[requireUser()] ?? [])].sort((a, b) => b.addedAt.localeCompare(a.addedAt))
    const pick = <T extends { id: string }>(kind: FavoriteKind, source: T[]) =>
      favorites.flatMap((favorite) => (favorite.kind === kind ? (source.find((item) => item.id === favorite.id) ?? []) : []))
    return mockResponse({
      products: pick('product', mockProducts),
      shops: pick('shop', mockShops),
      services: pick('service', mockServices),
    })
  }

  const { data } = await apiClient.get<FavoriteItems>('/me/favorites/items')
  return data
}

export async function setFavorite({ kind, id, saved }: { kind: FavoriteKind; id: string; saved: boolean }): Promise<void> {
  if (env.useMocks) {
    const userId = requireUser()
    const table = db.favorites.all()
    const current = (table[userId] ?? []).filter((item) => !(item.kind === kind && item.id === id))
    table[userId] = saved ? [...current, { kind, id, addedAt: new Date().toISOString() }] : current
    db.favorites.save(table)
    await mockResponse(null, 250)
    return
  }

  if (saved) await apiClient.put(`/me/favorites/${kind}/${encodeURIComponent(id)}`)
  else await apiClient.delete(`/me/favorites/${kind}/${encodeURIComponent(id)}`)
}
