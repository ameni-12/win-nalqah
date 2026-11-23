import { cn } from '@/lib/cn'

interface ShopAvatarProps {
  name: string
  logoUrl?: string
  size?: 'md' | 'lg'
  className?: string
}

const sizes = {
  md: 'size-12 rounded-md border-2 text-base',
  lg: 'size-20 rounded-lg border-4 text-2xl sm:size-24 sm:text-3xl',
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join('')
    .toUpperCase()
}

/** Shop logo, or a monogram of the shop name when no logo has been uploaded. */
export function ShopAvatar({ name, logoUrl, size = 'md', className }: ShopAvatarProps) {
  const base = cn('flex shrink-0 items-center justify-center overflow-hidden border-white bg-navy', sizes[size])

  if (logoUrl) {
    return <img src={logoUrl} alt="" className={cn(base, 'object-cover', className)} />
  }

  return (
    <span aria-hidden="true" className={cn(base, 'font-display font-semibold text-amber', className)}>
      {initials(name)}
    </span>
  )
}
