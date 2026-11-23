import { useEffect } from 'react'

const APP_NAME = 'Win Nal9ah'

/** Sets the browser tab title and restores the previous one on unmount. */
export function useDocumentTitle(title: string | undefined) {
  useEffect(() => {
    if (!title) return
    const previous = document.title
    document.title = `${title} — ${APP_NAME}`
    return () => {
      document.title = previous
    }
  }, [title])
}
