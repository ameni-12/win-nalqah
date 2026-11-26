import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { searchMarketplace } from '../api/search.service'

/** Queries shorter than this return no results (avoids matching on a single letter). */
export const MIN_SEARCH_LENGTH = 2

export function useSearch(query: string, limit?: number) {
  const trimmed = query.trim()
  return useQuery({
    queryKey: ['search', trimmed, limit],
    queryFn: () => searchMarketplace(trimmed, limit),
    enabled: trimmed.length >= MIN_SEARCH_LENGTH,
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  })
}
