import { Brush, Shirt, ShoppingBasket, Sofa, Sparkles, Wrench, type LucideIcon } from 'lucide-react'
import type { CategoryIconKey } from '@/types/marketplace'

export const categoryIcons: Record<CategoryIconKey, LucideIcon> = {
  fashion: Shirt,
  food: ShoppingBasket,
  crafts: Brush,
  home: Sofa,
  beauty: Sparkles,
  services: Wrench,
}
