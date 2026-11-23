// TEMPORARY development data — replaced by the API once the backend exists.
import type { Category, CategorySummary } from '@/types/marketplace'

export const mockCategories: Category[] = [
  { id: 'cat-fashion', slug: 'fashion', name: 'Fashion', description: 'Chechias, jebbas and jewellery', icon: 'fashion' },
  { id: 'cat-food', slug: 'food-grocery', name: 'Food & Grocery', description: 'Harissa, dates, olive oil and pastries', icon: 'food' },
  { id: 'cat-crafts', slug: 'handmade-crafts', name: 'Handmade Crafts', description: 'Pottery, ceramics and weaving', icon: 'crafts' },
  { id: 'cat-home', slug: 'home-decor', name: 'Home & Decor', description: 'Carpets, tableware and lighting', icon: 'home' },
  { id: 'cat-beauty', slug: 'beauty', name: 'Beauty', description: 'Perfumes, henna and natural care', icon: 'beauty' },
  { id: 'cat-services', slug: 'services', name: 'Services', description: 'Repairs, tailoring and events', icon: 'services' },
]

export function categorySummary(slug: string): CategorySummary {
  const category = mockCategories.find((item) => item.slug === slug)
  if (!category) throw new Error(`Unknown mock category: ${slug}`)
  return { id: category.id, slug: category.slug, name: category.name }
}
