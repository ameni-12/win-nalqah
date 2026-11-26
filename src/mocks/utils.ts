import type { PaginatedResponse } from '@/types/marketplace'

/** Simulates network latency so loading states are exercised during development. */
export function mockResponse<T>(data: T, delayMs = 300): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(structuredClone(data)), delayMs))
}

export function paginate<T>(items: T[], page = 1, pageSize = items.length): PaginatedResponse<T> {
  const start = (page - 1) * pageSize
  return { items: items.slice(start, start + pageSize), total: items.length, page, pageSize }
}

export const mockImage = (name: string) => `/images/mock/${name}.webp`
