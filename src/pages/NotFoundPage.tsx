import { Link } from 'react-router-dom'
import { ROUTES } from '@/config/routes'
import { buttonStyles } from '@/components/ui/button-styles'
import { Container } from '@/components/ui/Container'

export function NotFoundPage() {
  return (
    <Container className="flex flex-col items-center py-28 text-center">
      <p className="font-display text-7xl font-semibold text-amber">404</p>
      <h1 className="mt-4 text-3xl font-semibold">Page not found</h1>
      <p className="mt-3 max-w-md text-muted">The page you are looking for doesn't exist or has been moved.</p>
      <Link to={ROUTES.home} className={buttonStyles({ variant: 'secondary' }, 'mt-8')}>
        Back to home
      </Link>
    </Container>
  )
}
