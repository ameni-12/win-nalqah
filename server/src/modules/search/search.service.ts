import { z } from 'zod'
import { listProducts } from '../catalog/products.service.ts'
import { listServices } from '../services/services.service.ts'
import { listShops } from '../shops/shops.service.ts'

export const searchQuerySchema = z.object({
  q: z.string().trim().min(1, 'Enter something to search for.').max(100),
  // The search page asks for 24 per group; the command palette for 6.
  limit: z.coerce.number().int().min(1).max(50).default(6),
})

/** Global search in one request: each group is capped at `limit` and carries its full total. */
export async function searchMarketplace({ q, limit }: z.infer<typeof searchQuerySchema>) {
  const page = { search: q, page: 1, pageSize: limit }
  const [shops, products, services] = await Promise.all([
    listShops({ ...page, sort: 'featured' }),
    listProducts({ ...page, sort: 'popular' }),
    listServices({ ...page, sort: 'popular' }),
  ])
  const group = <T>({ items, total }: { items: T[]; total: number }) => ({ items, total })
  return { query: q, shops: group(shops), products: group(products), services: group(services) }
}
