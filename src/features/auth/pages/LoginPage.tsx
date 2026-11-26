import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2, ShoppingBag, Store } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { ROUTES, safeRedirect } from '@/config/routes'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { getErrorMessage } from '@/lib/api-error'
import { toast } from '@/lib/toast-store'
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from '@/mocks/db'
import { env } from '@/config/env'
import { Button } from '@/components/ui/Button'
import { TextField } from '@/components/ui/TextField'
import { AuthLayout } from '../components/AuthLayout'
import { useLogin, useSession } from '../hooks/useSession'
import { loginSchema, type LoginValues } from '../lib/auth-schemas'

export function LoginPage() {
  useDocumentTitle('Log in')
  const [params] = useSearchParams()
  const redirectTo = safeRedirect(params.get('redirect'))
  const navigate = useNavigate()
  const { isAuthenticated } = useSession()
  const loginMutation = useLogin()

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } })

  if (isAuthenticated && !loginMutation.isSuccess) return <Navigate to={redirectTo} replace />

  const onSubmit = handleSubmit((values) =>
    loginMutation.mutate(values, {
      onSuccess: (user) => {
        toast({ title: `Welcome back, ${user.name.split(' ')[0]}!` })
        navigate(redirectTo, { replace: true })
      },
    }),
  )

  const fillDemo = (email: string) => {
    setValue('email', email, { shouldValidate: true })
    setValue('password', DEMO_PASSWORD, { shouldValidate: true })
  }

  const registerLink = params.get('redirect') ? `${ROUTES.register}?redirect=${encodeURIComponent(redirectTo)}` : ROUTES.register

  return (
    <AuthLayout
      title="Welcome back"
      subtitle={
        <>
          New to Win Nal9ah?{' '}
          <Link to={registerLink} className="font-semibold text-turquoise-700 hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      {env.useMocks && (
        <div className="mb-6 rounded-xl border border-dashed border-turquoise/50 bg-turquoise-50 p-4">
          <p className="text-sm font-semibold text-navy">Try a demo account</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => fillDemo(DEMO_ACCOUNTS.customer)}
              className="flex items-center gap-2 rounded-lg bg-white px-3 py-2.5 text-left text-sm font-medium text-ink ring-1 ring-line transition hover:-translate-y-0.5 hover:ring-turquoise"
            >
              <ShoppingBag className="size-4 text-turquoise-700" aria-hidden="true" />
              Customer
            </button>
            <button
              type="button"
              onClick={() => fillDemo(DEMO_ACCOUNTS.seller)}
              className="flex items-center gap-2 rounded-lg bg-white px-3 py-2.5 text-left text-sm font-medium text-ink ring-1 ring-line transition hover:-translate-y-0.5 hover:ring-turquoise"
            >
              <Store className="size-4 text-brown" aria-hidden="true" />
              Seller
            </button>
          </div>
        </div>
      )}

      <form onSubmit={onSubmit} noValidate className="space-y-5">
        {loginMutation.isError && (
          <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-800 ring-1 ring-red-200">
            {getErrorMessage(loginMutation.error)}
          </p>
        )}
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register('email')}
        />
        <TextField
          label="Password"
          type="password"
          autoComplete="current-password"
          error={errors.password?.message}
          labelAside={
            <span className="text-xs text-muted" title="Password reset arrives with the backend">
              Forgot password? Soon
            </span>
          }
          {...register('password')}
        />
        <Button type="submit" size="lg" className="w-full" disabled={loginMutation.isPending}>
          {loginMutation.isPending && <Loader2 className="size-5 animate-spin" aria-hidden="true" />}
          {loginMutation.isPending ? 'Logging in…' : 'Log in'}
        </Button>
      </form>
    </AuthLayout>
  )
}
