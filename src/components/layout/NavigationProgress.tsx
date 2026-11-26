import { useNavigation } from 'react-router-dom'

/** Thin top bar shown while a route (or its code chunk) is loading. */
export function NavigationProgress() {
  const { state } = useNavigation()
  if (state === 'idle') return null

  return (
    <div role="progressbar" aria-label="Loading page" className="fixed inset-x-0 top-0 z-[60] h-0.5 overflow-hidden">
      <div className="h-full w-full origin-left bg-gradient-to-r from-turquoise via-amber to-turquoise motion-safe:animate-[progress-indeterminate_1s_ease-in-out_infinite]" />
    </div>
  )
}
