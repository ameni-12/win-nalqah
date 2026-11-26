import type { ReactNode } from 'react'
import { Loader2 } from 'lucide-react'
import { Navigate, useLocation } from 'react-router-dom'
import { paths } from '@/config/routes'
import { useSession } from '../hooks/useSession'

/** Renders children for signed-in users; otherwise sends them to log in and back. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { isAuthenticated, isPending } = useSession()
  const location = useLocation()

  if (isPending) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center" aria-busy="true" aria-label="Checking your session">
        <Loader2 className="size-8 animate-spin text-turquoise-700" aria-hidden="true" />
      </div>
    )
  }

  if (!isAuthenticated) return <Navigate to={paths.login(location.pathname + location.search)} replace />

  return children
}
