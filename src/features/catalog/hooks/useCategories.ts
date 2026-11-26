import { useQuery } from '@tanstack/react-query'
import { getCategories, getCategoryOverview } from '../api/category.service'

export const categoryKeys = {
  all: ['categories'] as const,
  overview: () => [...categoryKeys.all, 'overview'] as const,
}

export function useCategories() {
  return useQuery({ queryKey: categoryKeys.all, queryFn: getCategories, staleTime: 10 * 60_000 })
}

export function useCategoryOverview() {
  return useQuery({ queryKey: categoryKeys.overview(), queryFn: getCategoryOverview, staleTime: 5 * 60_000 })
}
