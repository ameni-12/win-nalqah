// TEMPORARY development data — replaced by the API once the backend exists.
import type { Category, CategorySummary } from '@/types/marketplace'
import { mockImage } from './utils'

export const mockCategories: Category[] = [
  { id: 'cat-fashion', slug: 'fashion', name: 'Fashion', description: 'Chechias, jebbas and jewellery', icon: 'fashion', imageUrl: mockImage('shop-chechia') },
  { id: 'cat-food', slug: 'food-grocery', name: 'Food & Grocery', description: 'Harissa, dates, olive oil and pastries', icon: 'food', imageUrl: mockImage('shop-sfax-grocer') },
  { id: 'cat-crafts', slug: 'handmade-crafts', name: 'Handmade Crafts', description: 'Pottery, ceramics and weaving', icon: 'crafts', imageUrl: mockImage('shop-nabeul-pottery') },
  { id: 'cat-home', slug: 'home-decor', name: 'Home & Decor', description: 'Carpets, tableware and lighting', icon: 'home', imageUrl: mockImage('shop-kairouan-carpets') },
  { id: 'cat-beauty', slug: 'beauty', name: 'Beauty', description: 'Perfumes, henna and natural care', icon: 'beauty', imageUrl: mockImage('shop-perfume') },
  { id: 'cat-services', slug: 'services', name: 'Services', description: 'Repairs, tailoring and events', icon: 'services', imageUrl: mockImage('shop-tunis-tailor') },
]

export function categorySummary(slug: string): CategorySummary {
  const category = mockCategories.find((item) => item.slug === slug)
  if (!category) throw new Error(`Unknown mock category: ${slug}`)
  return { id: category.id, slug: category.slug, name: category.name }
}
