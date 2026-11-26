import { ImageOff, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/cn'

interface MediaImageProps {
  src?: string
  alt: string
  className?: string
  fallbackIcon?: LucideIcon
  /** Load immediately with high priority (above-the-fold hero images). */
  priority?: boolean
}

/** Cover image that falls back to a branded placeholder when no image is available. */
export function MediaImage({ src, alt, className, fallbackIcon: FallbackIcon = ImageOff, priority = false }: MediaImageProps) {
  if (!src) {
    return (
      <div className={cn('flex items-center justify-center bg-beige-200 text-brown/60', className)} role="img" aria-label={alt}>
        <FallbackIcon className="size-10" strokeWidth={1.5} aria-hidden="true" />
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
      className={cn('object-cover', className)}
    />
  )
}
