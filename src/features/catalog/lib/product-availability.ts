import type { Product, ProductAvailability, ProductVariant } from '@/types/marketplace'

/** At or below this many units a product or variant is shown as "only a few left". */
export const LOW_STOCK_THRESHOLD = 3

export const totalStock = (product: Product) => product.variants.reduce((sum, variant) => sum + variant.stock, 0)

/** Availability of one variant: "made to order" wins, otherwise it follows the variant stock thresholds. */
export function getVariantAvailability(product: Product, variant: ProductVariant): ProductAvailability {
  if (product.madeToOrder) return 'made_to_order'
  if (variant.stock <= 0) return 'out_of_stock'
  return variant.stock <= LOW_STOCK_THRESHOLD ? 'low_stock' : 'in_stock'
}

/** Availability of a whole product, derived from its total stock across all variants. */
export function getProductAvailability(product: Product): ProductAvailability {
  if (product.madeToOrder) return 'made_to_order'
  const stock = totalStock(product)
  if (stock <= 0) return 'out_of_stock'
  return stock <= LOW_STOCK_THRESHOLD ? 'low_stock' : 'in_stock'
}

export const isPurchasable = (availability: ProductAvailability) => availability !== 'out_of_stock'

/** Variant to preselect: the first one that can be ordered, otherwise the first. */
export const defaultVariant = (product: Product) =>
  product.variants.find((variant) => isPurchasable(getVariantAvailability(product, variant))) ?? product.variants[0]
