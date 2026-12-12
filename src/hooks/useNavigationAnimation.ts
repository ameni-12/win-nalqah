import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * Enables the page entrance animation (see `html[data-navigated]` in index.css) once the visitor
 * has navigated inside the app. The first page load is left unanimated so it paints immediately.
 */
export function useNavigationAnimation() {
  const { pathname } = useLocation()
  const initialPath = useRef(pathname)

  useEffect(() => {
    if (pathname !== initialPath.current) document.documentElement.dataset.navigated = ''
  }, [pathname])
}
