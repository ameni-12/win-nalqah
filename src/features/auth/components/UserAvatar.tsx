import { cn } from '@/lib/cn'

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase()

/** Monogram avatar (profile photos arrive with uploads in phase 6). */
export function UserAvatar({ name, size = 'sm', className }: { name: string; size?: 'sm' | 'lg'; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-turquoise to-turquoise-700 font-semibold text-white',
        size === 'sm' ? 'size-9 text-sm' : 'size-16 text-xl sm:size-20 sm:text-2xl',
        className,
      )}
    >
      {initials(name)}
    </span>
  )
}
