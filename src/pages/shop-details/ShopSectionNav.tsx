import type { MouseEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useActiveSection } from '@/hooks/useActiveSection'
import { cn } from '@/lib/cn'
import { Container } from '@/components/ui/Container'

const SHOP_SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'products', label: 'Products' },
  { id: 'about', label: 'About' },
] as const

const SECTION_IDS = SHOP_SECTIONS.map((section) => section.id)

/** Sticky in-page navigation; sections must render with matching ids. */
export function ShopSectionNav({ productCount }: { productCount?: number }) {
  const [activeId, setActiveId] = useActiveSection(SECTION_IDS)
  const navigate = useNavigate()

  const handleClick = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    event.preventDefault()
    setActiveId(id)
    navigate({ hash: id }, { replace: true, preventScrollReset: true })
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById(id)?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
  }

  return (
    <nav aria-label="Shop sections" className="sticky top-18 z-30 border-y border-line bg-beige-50/95 backdrop-blur">
      <Container>
        <ul className="flex gap-1 overflow-x-auto">
          {SHOP_SECTIONS.map((section) => {
            const isActive = activeId === section.id
            return (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  onClick={(event) => handleClick(event, section.id)}
                  aria-current={isActive ? 'true' : undefined}
                  className={cn(
                    'inline-flex h-13 items-center gap-2 border-b-2 px-3 text-sm font-semibold whitespace-nowrap transition-colors sm:px-4',
                    isActive ? 'border-turquoise text-navy' : 'border-transparent text-muted hover:text-navy',
                  )}
                >
                  {section.label}
                  {section.id === 'products' && productCount !== undefined && (
                    <span className="rounded-full bg-navy/5 px-2 py-0.5 text-xs text-muted">{productCount}</span>
                  )}
                </a>
              </li>
            )
          })}
        </ul>
      </Container>
    </nav>
  )
}
