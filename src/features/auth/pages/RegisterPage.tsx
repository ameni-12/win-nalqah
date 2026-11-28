import { zodResolver } from '@hookform/resolvers/zod'
import { Check, Loader2, ShoppingBag, Store } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { ROUTES, safeRedirect } from '@/config/routes'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { getErrorMessage } from '@/lib/api-error'
import { cn } from '@/lib/cn'
import { toast } from '@/lib/toast-store'
import type { UserRole } from '@/types/account'
import { Button } from '@/components/ui/Button'
import { TextField } from '@/components/ui/TextField'
import { AuthLayout } from '../components/AuthLayout'
import { useRegister, useSession } from '../hooks/useSession'
import { passwordStrength, registerSchema, type RegisterValues } from '../lib/auth-schemas'

const ROLES: { value: UserRole; title: string; description: string; icon: typeof Store }[] = [
  { value: 'customer', title: 'I want to shop', description: 'Order products and book services', icon: ShoppingBag },
  { value: 'seller', title: 'I want to sell', description: 'Open a shop and reach local customers', icon: Store },
]

const STRENGTH = [
  { label: 'Too weak', className: 'bg-red-500' },
  { label: 'Weak', className: 'bg-red-400' },
  { label: 'Fair', className: 'bg-amber' },
  { label: 'Good', className: 'bg-turquoise' },
  { label: 'Strong', className: 'bg-turquoise-700' },
]

export function RegisterPage() {
  useDocumentTitle('Create an account')
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { isAuthenticated } = useSession()
  const registerMutation = useRegister()

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: params.get('role') === 'seller' ? 'seller' : 'customer', name: '', email: '', password: '' },
  })
  const role = useWatch({ control, name: 'role' })
  const password = useWatch({ control, name: 'password' }) ?? ''
  const strength = passwordStrength(password)

  if (isAuthenticated && !registerMutation.isSuccess) return <Navigate to={ROUTES.account} replace />

  const onSubmit = handleSubmit(({ name, email, password: secret, role: accountRole }) =>
    registerMutation.mutate({ name, email, password: secret, role: accountRole }, {
      onSuccess: (user) => {
        toast({ title: `Welcome to Win Nal9ah, ${user.name.split(' ')[0]}!`, description: 'Your account is ready.' })
        navigate(user.role === 'seller' ? ROUTES.sellerOnboarding : safeRedirect(params.get('redirect')), { replace: true })
      },
    }),
  )

  return (
    <AuthLayout
      title="Create your account"
      subtitle={
        <>
          Already have one?{' '}
          <Link to={ROUTES.login} className="font-semibold text-turquoise-700 hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <fieldset>
          <legend className="mb-2 text-sm font-semibold text-ink">Account type</legend>
          <div className="grid grid-cols-2 gap-3">
            {ROLES.map((option) => {
              const isSelected = role === option.value
              return (
                <label
                  key={option.value}
                  className={cn(
                    'relative flex cursor-pointer flex-col gap-2 rounded-xl border-2 bg-white p-4 transition-all',
                    'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-turquoise',
                    isSelected ? 'border-navy shadow-card' : 'border-line hover:border-navy/30',
                  )}
                >
                  <input
                    type="radio"
                    value={option.value}
                    checked={isSelected}
                    onChange={() => setValue('role', option.value)}
                    className="sr-only"
                  />
                  <span
                    className={cn(
                      'flex size-9 items-center justify-center rounded-lg transition-colors',
                      isSelected ? 'bg-navy text-amber' : 'bg-beige text-brown',
                    )}
                  >
                    <option.icon className="size-4.5" aria-hidden="true" />
                  </span>
                  <span className="font-semibold text-navy">{option.title}</span>
                  <span className="text-xs leading-snug text-muted">{option.description}</span>
                  {isSelected && (
                    <span className="absolute top-3 right-3 flex size-5 items-center justify-center rounded-full bg-turquoise text-navy">
                      <Check className="size-3.5" aria-hidden="true" />
                    </span>
                  )}
                </label>
              )
            })}
          </div>
        </fieldset>

        {registerMutation.isError && (
          <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-800 ring-1 ring-red-200">
            {getErrorMessage(registerMutation.error)}
          </p>
        )}

        <TextField label="Full name" autoComplete="name" error={errors.name?.message} {...register('name')} />
        <TextField label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
        <TextField
          label="Password"
          type="password"
          autoComplete="new-password"
          error={errors.password?.message}
          hint={
            password ? (
              <span className="flex items-center gap-3">
                <span className="flex flex-1 gap-1" aria-hidden="true">
                  {Array.from({ length: 4 }, (_, index) => (
                    <span
                      key={index}
                      className={cn(
                        'h-1.5 flex-1 rounded-full transition-colors',
                        index < Math.max(strength, 1) ? STRENGTH[strength].className : 'bg-line',
                      )}
                    />
                  ))}
                </span>
                <span className="w-16 text-right text-xs font-semibold">{STRENGTH[strength].label}</span>
              </span>
            ) : (
              'At least 8 characters, with a letter and a number.'
            )
          }
          {...register('password')}
        />

        <div>
          <label className="flex items-start gap-3 text-sm text-ink">
            <input
              type="checkbox"
              className="mt-0.5 size-4.5 rounded border-line accent-navy"
              aria-invalid={Boolean(errors.terms)}
              {...register('terms')}
            />
            <span>I agree to the Win Nal9ah terms of use and privacy policy.</span>
          </label>
          {errors.terms && <p className="mt-1.5 text-sm font-medium text-red-700">{errors.terms.message}</p>}
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={registerMutation.isPending}>
          {registerMutation.isPending && <Loader2 className="size-5 animate-spin" aria-hidden="true" />}
          {registerMutation.isPending ? 'Creating account…' : role === 'seller' ? 'Create seller account' : 'Create account'}
        </Button>
      </form>
    </AuthLayout>
  )
}
