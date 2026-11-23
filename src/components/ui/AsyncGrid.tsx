import type { ReactNode } from 'react'
import { ErrorState } from './ErrorState'

interface AsyncGridProps<T> {
  items: T[] | undefined
  isPending: boolean
  isError: boolean
  onRetry: () => void
  renderItem: (item: T) => ReactNode
  getKey: (item: T) => string
  skeleton: ReactNode
  skeletonCount?: number
  emptyMessage: string
  /** Replaces the default empty message, e.g. with actions to clear filters. */
  emptyState?: ReactNode
  className: string
}

/** Renders a grid of query results with consistent loading, error and empty states. */
export function AsyncGrid<T>({
  items,
  isPending,
  isError,
  onRetry,
  renderItem,
  getKey,
  skeleton,
  skeletonCount = 4,
  emptyMessage,
  emptyState,
  className,
}: AsyncGridProps<T>) {
  if (isError) return <ErrorState onRetry={onRetry} />

  if (isPending) {
    return (
      <div className={className} aria-busy="true" aria-label="Loading">
        {Array.from({ length: skeletonCount }, (_, index) => (
          <div key={index}>{skeleton}</div>
        ))}
      </div>
    )
  }

  if (!items?.length) {
    if (emptyState) return emptyState
    return <p className="rounded-lg border border-dashed border-line p-6 text-muted">{emptyMessage}</p>
  }

  return (
    <ul className={className}>
      {items.map((item) => (
        <li key={getKey(item)}>{renderItem(item)}</li>
      ))}
    </ul>
  )
}
