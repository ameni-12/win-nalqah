import type { ProductAvailability } from '@/types/marketplace'

export const availabilityStyles: Record<ProductAvailability, { label: string; dotClassName: string }> = {
  in_stock: { label: 'In stock', dotClassName: 'bg-turquoise' },
  low_stock: { label: 'Only a few left', dotClassName: 'bg-amber' },
  made_to_order: { label: 'Made to order', dotClassName: 'bg-brown' },
  out_of_stock: { label: 'Out of stock', dotClassName: 'bg-muted' },
}
