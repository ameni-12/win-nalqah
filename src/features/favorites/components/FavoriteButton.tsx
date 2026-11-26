import { useState } from 'react'
import { Heart } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { paths, ROUTES } from '@/config/routes'
import { cn } from '@/lib/cn'
import { toast } from '@/lib/toast-store'
import type { FavoriteKind } from '@/types/account'
import { useSession } from '@/features/auth/hooks/useSession'
import { useIsFavorite, useSetFavorite } from '../hooks/useFavorites'

interface FavoriteButtonProps {
  kind: FavoriteKind
  id: string
  /** Used in the accessible label, e.g. the product name. */
  name: string
  /** "overlay" sits on images; "outline" is a standalone button. */
  variant?: 'overlay' | 'outline'
  className?: string
}

export function FavoriteButton({ kind, id, name, variant = 'overlay', className }: FavoriteButtonProps) {
  const { isAuthenticated } = useSession()
  const isSaved = useIsFavorite(kind, id)
  const setFavorite = useSetFavorite()
  const navigate = useNavigate()
  const location = useLocation()
  const [burst, setBurst] = useState(0)

  const toggle = () => {
    if (!isAuthenticated) {
      toast({
        tone: 'info',
        title: 'Log in to save favorites',
        description: 'Keep track of shops, products and services you love.',
        action: { label: 'Log in', onClick: () => navigate(paths.login(location.pathname + location.search)) },
      })
      return
    }
    const saved = !isSaved
    if (saved) setBurst((value) => value + 1)
    setFavorite.mutate(
      { kind, id, saved },
      {
        onSuccess: () =>
          saved &&
          toast({
            title: 'Saved to favorites',
            description: name,
            action: { label: 'View favorites', onClick: () => navigate(ROUTES.favorites) },
          }),
        onError: () => toast({ tone: 'error', title: 'Couldn’t update favorites', description: 'Please try again.' }),
      },
    )
  }

  return (
    <button
      type="button"
      onClick={(event) => {
        // Cards use stretched links; keep the click on the heart.
        event.preventDefault()
        event.stopPropagation()
        toggle()
      }}
      aria-pressed={isSaved}
      aria-label={isSaved ? `Remove ${name} from favorites` : `Save ${name} to favorites`}
      className={cn(
        'z-10 flex items-center justify-center rounded-full transition-all active:scale-90',
        variant === 'overlay'
          ? 'size-9 bg-white/90 shadow-sm backdrop-blur hover:bg-white'
          : 'relative size-11 border border-line bg-white hover:border-navy/30',
        className,
      )}
    >
      <Heart
        key={burst}
        className={cn(
          'size-4.5 transition-colors',
          isSaved ? 'fill-red-500 text-red-500 motion-safe:animate-[heart-pop_400ms_ease-out]' : 'text-navy',
        )}
        aria-hidden="true"
      />
    </button>
  )
}
