import { CircleAlert, CircleCheck, Info, X } from 'lucide-react'
import { cn } from '@/lib/cn'
import { dismissToast, useToasts, type ToastTone } from '@/lib/toast-store'

const icons: Record<ToastTone, typeof Info> = { success: CircleCheck, info: Info, error: CircleAlert }
const iconColors: Record<ToastTone, string> = { success: 'text-turquoise', info: 'text-amber', error: 'text-red-400' }

export function Toaster() {
  const toasts = useToasts()

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-4 z-[70] flex flex-col items-center gap-2 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:items-end"
    >
      {toasts.map((item) => {
        const Icon = icons[item.tone]
        return (
          <div
            key={item.id}
            role={item.tone === 'error' ? 'alert' : 'status'}
            className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl bg-navy p-4 text-white shadow-2xl ring-1 ring-white/10 motion-safe:animate-[toast-in_220ms_ease-out]"
          >
            <Icon className={cn('mt-0.5 size-5 shrink-0', iconColors[item.tone])} aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{item.title}</p>
              {item.description && <p className="mt-0.5 text-sm text-white/70">{item.description}</p>}
              {item.action && (
                <button
                  type="button"
                  onClick={() => {
                    item.action?.onClick()
                    dismissToast(item.id)
                  }}
                  className="mt-2 text-sm font-semibold text-amber hover:underline"
                >
                  {item.action.label}
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(item.id)}
              aria-label="Dismiss notification"
              className="-mt-1 -mr-1 flex size-7 shrink-0 items-center justify-center rounded-md text-white/60 hover:bg-white/10 hover:text-white"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
