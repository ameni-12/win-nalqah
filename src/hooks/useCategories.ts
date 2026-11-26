import { useQuery } from '@tanstack/react-query'
import { getCategories, getCategoryOverview } from '@/services/category.service'

export function useCategories() {
  return useQuery({ queryKey: ['categories'], queryFn: getCategories, staleTime: 10 * 60_000 })
}

export function useCategoryOverview() {
  return useQuery({ queryKey: ['categories', 'overview'], queryFn: getCategoryOverview, staleTime: 5 * 60_000 })
}
