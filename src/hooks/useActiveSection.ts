import { useEffect, useState } from 'react'

/**
 * Tracks which page section is currently in view, for highlighting in-page navigation.
 * `ids` must be a stable (module-level) array.
 */
export function useActiveSection(ids: readonly string[], topOffset = 160) {
  const [activeId, setActiveId] = useState(ids[0])

  useEffect(() => {
    const elements = ids.flatMap((id) => document.getElementById(id) ?? [])
    if (!elements.length) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActiveId(visible[0].target.id)
      },
      { rootMargin: `-${topOffset}px 0px -55% 0px` },
    )

    elements.forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [ids, topOffset])

  return [activeId, setActiveId] as const
}
