import { useId, type ReactNode, type Ref, type TextareaHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'
import { inputClassName } from './input-styles'

type TextAreaFieldProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string
  error?: string
  hint?: ReactNode
  /** Rendered at the right end of the label row, e.g. a character counter. */
  labelAside?: ReactNode
  ref?: Ref<HTMLTextAreaElement>
}

/** Labelled multi-line input; mirrors TextField so forms look and read the same. */
export function TextAreaField({ label, error, hint, labelAside, className, id, rows = 6, ref, ...props }: TextAreaFieldProps) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  const describedBy = [error && `${fieldId}-error`, hint && `${fieldId}-hint`].filter(Boolean).join(' ') || undefined

  return (
    <div className={className}>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <label htmlFor={fieldId} className="text-sm font-semibold text-ink">
          {label}
        </label>
        {labelAside}
      </div>
      <textarea
        ref={ref}
        id={fieldId}
        rows={rows}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        className={cn(inputClassName(Boolean(error)), 'h-auto resize-y py-3 leading-relaxed')}
        {...props}
      />
      {hint && !error && (
        <div id={`${fieldId}-hint`} className="mt-1.5 text-sm text-muted">
          {hint}
        </div>
      )}
      {error && (
        <p id={`${fieldId}-error`} className="mt-1.5 text-sm font-medium text-red-700">
          {error}
        </p>
      )}
    </div>
  )
}
