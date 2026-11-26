import { useState } from 'react'
import { Package } from 'lucide-react'
import { cn } from '@/lib/cn'
import { MediaImage } from '@/components/ui/MediaImage'

interface ProductGalleryProps {
  images: string[]
  name: string
  /** Main image aspect ratio class. */
  aspectClassName?: string
}

export function ProductGallery({ images, name, aspectClassName = 'aspect-square' }: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0)

  return (
    <div>
      <div className="overflow-hidden rounded-lg bg-beige-200">
        <MediaImage
          src={images[activeIndex]}
          alt={images.length ? `${name} — image ${activeIndex + 1} of ${images.length}` : name}
          fallbackIcon={Package}
          priority
          className={cn('w-full', aspectClassName)}
        />
      </div>

      {images.length > 1 && (
        <ul className="mt-3 grid grid-cols-5 gap-3" aria-label="Product images">
          {images.map((src, index) => (
            <li key={src}>
              <button
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`Show image ${index + 1}`}
                aria-current={index === activeIndex}
                className={cn(
                  'block w-full overflow-hidden rounded-md border-2 transition-colors',
                  index === activeIndex ? 'border-navy' : 'border-transparent hover:border-navy/30',
                )}
              >
                <img src={src} alt="" className="aspect-square w-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
