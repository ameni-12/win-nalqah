import { useEffect, useState } from 'react'

/** Current time, refreshed on an interval so time-relative labels ("Today 14:30") stay accurate. */
export function useNow(intervalMs = 60_000) {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), intervalMs)
    return () => window.clearInterval(id)
  }, [intervalMs])

  return now
}
