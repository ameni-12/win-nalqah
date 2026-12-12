import { Outlet, ScrollRestoration } from 'react-router-dom'
import { useNavigationAnimation } from '@/hooks/useNavigationAnimation'
import { CartDrawer } from '@/features/cart/components/CartDrawer'
import { CommandPaletteProvider } from '@/features/search/components/CommandPalette'
import { Toaster } from '@/components/ui/Toaster'
import { Footer } from './Footer'
import { NavigationProgress } from './NavigationProgress'
import { Navbar } from './Navbar'

/** Shell shared by every route: skip link, navbar, page outlet, footer and global overlays (cart drawer, toasts). */
export function RootLayout() {
  useNavigationAnimation()
  return (
    <CommandPaletteProvider>
      <div className="flex min-h-svh flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-navy focus:px-4 focus:py-2 focus:text-white"
        >
          Skip to content
        </a>
        <NavigationProgress />
        <Navbar />
        <main id="main" className="flex-1">
          <Outlet />
        </main>
        <Footer />
        <CartDrawer />
        <Toaster />
        <ScrollRestoration />
      </div>
    </CommandPaletteProvider>
  )
}
