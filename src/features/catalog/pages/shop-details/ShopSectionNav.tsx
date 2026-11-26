import { useMemo, type MouseEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useActiveSection } from '@/hooks/useActiveSection'
import { cn } from '@/lib/cn'
import { Container } from '@/components/ui/Container'

interface ShopSectionNavProps {
  productCount?: number
  /** Hide the Products tab, e.g. for service-only shops. */
  hideProducts?: boolean
  /** The Services tab is shown only when the shop offers services. */
  serviceCount?: number
}

/** Sticky in-page navigation; sections must render with matching ids. */
export function ShopSectionNav({ productCount, serviceCount, hideProducts = false }: ShopSectionNavProps) {
  const hasServices = Boolean(serviceCount)
  const sections = useMemo(
    () => [
      { id: 'overview', label: 'Overview', count: undefined },
      ...(hideProducts ? [] : [{ id: 'products', label: 'Products', count: productCount }]),
      ...(hasServices ? [{ id: 'services', label: 'Services', count: serviceCount }] : []),
      { id: 'about', label: 'About', count: undefined },
    ],
    [hasServices, hideProducts, productCount, serviceCount],
  )
  const sectionIds = useMemo(() => sections.map((section) => section.id), [sections])
  const [activeId, setActiveId] = useActiveSection(sectionIds)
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
          {sections.map((section) => {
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
                  {section.count !== undefined && (
                    <span className="rounded-full bg-navy/5 px-2 py-0.5 text-xs text-muted">{section.count}</span>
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
