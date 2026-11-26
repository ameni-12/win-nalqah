import { useSyncExternalStore } from 'react'

export type ToastTone = 'success' | 'info' | 'error'

export interface Toast {
  id: number
  title: string
  description?: string
  tone: ToastTone
  action?: { label: string; onClick: () => void }
}

const DURATION_MS = 4500
let toasts: Toast[] = []
let nextId = 1
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((listener) => listener())

export function dismissToast(id: number) {
  toasts = toasts.filter((toast) => toast.id !== id)
  emit()
}

/** Shows a short notification; usable outside React (e.g. in mutation callbacks). */
export function toast(input: Omit<Toast, 'id' | 'tone'> & { tone?: ToastTone }) {
  const item: Toast = { tone: 'success', ...input, id: nextId++ }
  toasts = [...toasts.slice(-2), item]
  emit()
  window.setTimeout(() => dismissToast(item.id), DURATION_MS)
}

export function useToasts() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    () => toasts,
  )
}
