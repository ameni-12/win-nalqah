export const ROUTES = {
  home: '/',
  shops: '/shops',
  shopDetails: '/shops/:shopId',
  products: '/products',
  productDetails: '/products/:slug',
  categories: '/categories',
  login: '/login',
  register: '/register',
} as const

export const paths = {
  shop: (shopId: string) => `/shops/${encodeURIComponent(shopId)}`,
  product: (slug: string) => `/products/${slug}`,
  shopsByCategory: (categorySlug: string) => `/shops?category=${encodeURIComponent(categorySlug)}`,
}
