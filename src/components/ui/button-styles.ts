import { cn } from '@/lib/cn'

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'inverse'
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon'

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-turquoise text-navy hover:bg-turquoise/90',
  secondary: 'bg-navy text-white hover:bg-navy-700',
  outline: 'border border-navy/15 bg-white text-navy hover:border-navy/30 hover:bg-beige-50',
  ghost: 'text-navy hover:bg-navy/5',
  /** Ghost button for dark (navy) backgrounds. */
  inverse: 'text-beige hover:bg-white/10',
}

const sizes: Record<ButtonSize, string> = {
  sm: 'h-9 px-3.5 text-sm',
  md: 'h-11 px-5 text-sm',
  lg: 'h-13 px-7 text-base',
  icon: 'size-10',
}

export function buttonStyles(
  { variant = 'primary', size = 'md' }: { variant?: ButtonVariant; size?: ButtonSize } = {},
  className?: string,
): string {
  return cn(
    'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition duration-200 active:scale-[0.97]',
    'disabled:pointer-events-none disabled:opacity-50',
    variants[variant],
    sizes[size],
    className,
  )
}
