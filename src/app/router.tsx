import { createBrowserRouter } from 'react-router-dom'
import { ROUTES } from '@/config/routes'
import { RootLayout } from '@/components/layout/RootLayout'
import { ErrorPage } from '@/pages/ErrorPage'
import { HomePage } from '@/features/home/pages/HomePage'
import { NotFoundPage } from '@/pages/NotFoundPage'

/**
 * The home page ships in the main bundle; every other page is code-split and loaded on navigation
 * (the navigation progress bar in RootLayout covers the chunk download).
 */
export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <ErrorPage />,
    // Shown while a lazy route's chunk loads on the very first page load.
    hydrateFallbackElement: <div className="min-h-svh bg-beige-50" aria-busy="true" />,
    children: [
      { path: ROUTES.home, element: <HomePage /> },
      {
        path: ROUTES.shops,
        lazy: () => import('@/features/catalog/pages/shops/ShopsPage').then((m) => ({ Component: m.ShopsPage })),
      },
      {
        path: ROUTES.shopDetails,
        lazy: () => import('@/features/catalog/pages/shop-details/ShopDetailsPage').then((m) => ({ Component: m.ShopDetailsPage })),
      },
      {
        path: ROUTES.products,
        lazy: () => import('@/features/catalog/pages/products/ProductsPage').then((m) => ({ Component: m.ProductsPage })),
      },
      {
        path: ROUTES.productDetails,
        lazy: () =>
          import('@/features/catalog/pages/product-details/ProductDetailsPage').then((m) => ({
            Component: m.ProductDetailsPage,
          })),
      },
      {
        path: ROUTES.services,
        lazy: () => import('@/features/catalog/pages/services/ServicesPage').then((m) => ({ Component: m.ServicesPage })),
      },
      {
        path: ROUTES.serviceDetails,
        lazy: () =>
          import('@/features/catalog/pages/service-details/ServiceDetailsPage').then((m) => ({
            Component: m.ServiceDetailsPage,
          })),
      },
      {
        path: ROUTES.categories,
        lazy: () =>
          import('@/features/catalog/pages/categories/CategoriesPage').then((m) => ({ Component: m.CategoriesPage })),
      },
      {
        path: ROUTES.search,
        lazy: () => import('@/features/search/pages/SearchPage').then((m) => ({ Component: m.SearchPage })),
      },
      {
        path: ROUTES.contact,
        lazy: () => import('@/features/contact/pages/ContactPage').then((m) => ({ Component: m.ContactPage })),
      },
      {
        path: ROUTES.login,
        lazy: () => import('@/features/auth/pages/LoginPage').then((m) => ({ Component: m.LoginPage })),
      },
      {
        path: ROUTES.register,
        lazy: () => import('@/features/auth/pages/RegisterPage').then((m) => ({ Component: m.RegisterPage })),
      },
      {
        path: ROUTES.checkout,
        lazy: () =>
          Promise.all([
            import('@/features/orders/pages/CheckoutPage'),
            import('@/features/auth/components/RequireAuth'),
          ]).then(([page, guard]) => ({
            Component: () => (
              <guard.RequireAuth>
                <page.CheckoutPage />
              </guard.RequireAuth>
            ),
          })),
      },
      {
        path: ROUTES.account,
        lazy: () => import('@/features/account/components/AccountLayout').then((m) => ({ Component: m.AccountLayout })),
        children: [
          {
            index: true,
            lazy: () =>
              import('@/features/account/pages/AccountOverviewPage').then((m) => ({ Component: m.AccountOverviewPage })),
          },
          {
            path: ROUTES.orders,
            lazy: () => import('@/features/orders/pages/OrdersPage').then((m) => ({ Component: m.OrdersPage })),
          },
          {
            path: ROUTES.orderDetails,
            lazy: () => import('@/features/orders/pages/OrderDetailsPage').then((m) => ({ Component: m.OrderDetailsPage })),
          },
          {
            path: ROUTES.reservations,
            lazy: () =>
              import('@/features/reservations/pages/ReservationsPage').then((m) => ({ Component: m.ReservationsPage })),
          },
          {
            path: ROUTES.reservationDetails,
            lazy: () =>
              import('@/features/reservations/pages/ReservationDetailsPage').then((m) => ({
                Component: m.ReservationDetailsPage,
              })),
          },
          {
            path: ROUTES.favorites,
            lazy: () => import('@/features/favorites/pages/FavoritesPage').then((m) => ({ Component: m.FavoritesPage })),
          },
        ],
      },
      {
        path: ROUTES.seller,
        lazy: () => import('@/features/seller/components/SellerLayout').then((m) => ({ Component: m.SellerLayout })),
        children: [
          {
            index: true,
            lazy: () =>
              import('@/features/seller/pages/SellerDashboardPage').then((m) => ({ Component: m.SellerDashboardPage })),
          },
          {
            path: ROUTES.sellerOnboarding,
            lazy: () => import('@/features/seller/pages/OnboardingPage').then((m) => ({ Component: m.OnboardingPage })),
          },
          {
            path: ROUTES.sellerVerification,
            lazy: () => import('@/features/seller/pages/VerificationPage').then((m) => ({ Component: m.VerificationPage })),
          },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
