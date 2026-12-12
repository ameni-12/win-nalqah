export const ROUTES = {
  home: '/',
  shops: '/shops',
  shopDetails: '/shops/:shopId',
  products: '/products',
  productDetails: '/products/:productId',
  services: '/services',
  serviceDetails: '/services/:serviceId',
  categories: '/categories',
  search: '/search',
  contact: '/contact',
  login: '/login',
  register: '/register',
  account: '/account',
  orders: '/account/orders',
  orderDetails: '/account/orders/:orderId',
  reservations: '/account/reservations',
  reservationDetails: '/account/reservations/:reservationId',
  favorites: '/account/favorites',
  checkout: '/checkout/:shopId',
  seller: '/seller',
  sellerOnboarding: '/seller/onboarding',
  sellerVerification: '/seller/verification',
} as const

export const paths = {
  shop: (shopId: string) => `/shops/${encodeURIComponent(shopId)}`,
  product: (productId: string) => `/products/${encodeURIComponent(productId)}`,
  service: (serviceId: string) => `/services/${encodeURIComponent(serviceId)}`,
  search: (query: string) => `/search?q=${encodeURIComponent(query)}`,
  order: (orderId: string) => `/account/orders/${encodeURIComponent(orderId)}`,
  reservation: (reservationId: string) => `/account/reservations/${encodeURIComponent(reservationId)}`,
  checkout: (shopId: string) => `/checkout/${encodeURIComponent(shopId)}`,
  /** Login page that returns to `redirect` (an in-app path) afterwards. */
  login: (redirect?: string) => (redirect ? `/login?redirect=${encodeURIComponent(redirect)}` : '/login'),
  shopsByCategory: (categorySlug: string) => `/shops?category=${encodeURIComponent(categorySlug)}`,
}

/** Only same-origin app paths are allowed as post-login redirects (prevents open redirects). */
export const safeRedirect = (value: string | null, fallback = '/') =>
  value && value.startsWith('/') && !value.startsWith('//') ? value : fallback
