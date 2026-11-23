export const ROUTES = {
  home: '/',
  shops: '/shops',
  shopDetails: '/shops/:shopId',
  products: '/products',
  productDetails: '/products/:productId',
  categories: '/categories',
  login: '/login',
  register: '/register',
} as const

export const paths = {
  shop: (shopId: string) => `/shops/${encodeURIComponent(shopId)}`,
  product: (productId: string) => `/products/${encodeURIComponent(productId)}`,
  shopsByCategory: (categorySlug: string) => `/shops?category=${encodeURIComponent(categorySlug)}`,
}
