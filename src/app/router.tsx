import { createBrowserRouter } from 'react-router-dom'
import { ROUTES } from '@/config/routes'
import { RootLayout } from '@/components/layout/RootLayout'
import { ProductDetailsPage } from '@/features/catalog/pages/product-details/ProductDetailsPage'
import { ProductsPage } from '@/features/catalog/pages/products/ProductsPage'
import { ErrorPage } from '@/pages/ErrorPage'
import { HomePage } from '@/pages/home/HomePage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { PlaceholderPage } from '@/pages/PlaceholderPage'
import { ShopDetailsPage } from '@/pages/shop-details/ShopDetailsPage'
import { ShopsPage } from '@/pages/shops/ShopsPage'

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <ErrorPage />,
    children: [
      { path: ROUTES.home, element: <HomePage /> },
      { path: ROUTES.shops, element: <ShopsPage /> },
      { path: ROUTES.shopDetails, element: <ShopDetailsPage /> },
      { path: ROUTES.products, element: <ProductsPage /> },
      { path: ROUTES.productDetails, element: <ProductDetailsPage /> },
      { path: ROUTES.categories, element: <PlaceholderPage title="Categories" /> },
      { path: ROUTES.login, element: <PlaceholderPage title="Log in" /> },
      { path: ROUTES.register, element: <PlaceholderPage title="Create an account" /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
