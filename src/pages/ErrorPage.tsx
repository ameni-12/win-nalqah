import { isRouteErrorResponse, useRouteError } from 'react-router-dom'
import { buttonStyles } from '@/components/ui/button-styles'

export function ErrorPage() {
  const error = useRouteError()
  const message = isRouteErrorResponse(error) ? `${error.status} — ${error.statusText}` : 'An unexpected error occurred.'

  return (
    <main className="flex min-h-svh flex-col items-center justify-center bg-beige-50 px-4 text-center">
      <h1 className="text-3xl font-semibold">Something went wrong</h1>
      <p className="mt-3 text-muted">{message}</p>
      <a href="/" className={buttonStyles({ variant: 'secondary' }, 'mt-8')}>
        Back to home
      </a>
    </main>
  )
}
