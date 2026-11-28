import type { ReactNode } from 'react'
import { ShieldAlert } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ROUTES } from '@/config/routes'
import type { UserRole } from '@/types/account'
import { buttonStyles } from '@/components/ui/button-styles'
import { Container } from '@/components/ui/Container'
import { EmptyState } from '@/components/ui/EmptyState'
import { useSession } from '../hooks/useSession'
import { RequireAuth } from './RequireAuth'

const AREA: Record<UserRole, string> = { customer: 'customer account', seller: 'seller workspace' }

/** Signed-in users with the given role only; others see why (the API enforces the same rule with 403). */
export function RequireRole({ role, children }: { role: UserRole; children: ReactNode }) {
  return (
    <RequireAuth>
      <RoleCheck role={role}>{children}</RoleCheck>
    </RequireAuth>
  )
}

function RoleCheck({ role, children }: { role: UserRole; children: ReactNode }) {
  const { user } = useSession()
  if (user?.role === role) return children

  return (
    <Container className="py-16">
      <EmptyState
        icon={ShieldAlert}
        title={`This area is for ${role} accounts`}
        description={`You’re signed in with a ${user?.role ?? 'different'} account, which can’t open the ${AREA[role]}.`}
        action={
          <Link to={ROUTES.account} className={buttonStyles({ variant: 'secondary' })}>
            Go to my account
          </Link>
        }
      />
    </Container>
  )
}
