import { Button } from './Button'

interface ErrorStateProps {
  message?: string
  onRetry: () => void
}

/** Inline, retryable error block; `role="alert"` announces it to screen readers. */
export function ErrorState({
  message = 'We couldn’t load this section. Please check your connection and try again.',
  onRetry,
}: ErrorStateProps) {
  return (
    <div role="alert" className="flex flex-col items-start gap-3 rounded-lg border border-line bg-white p-6">
      <p className="text-muted">{message}</p>
      <Button variant="outline" size="sm" onClick={onRetry}>
        Try again
      </Button>
    </div>
  )
}
