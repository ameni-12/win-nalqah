/** Per-device convenience only; storage may be unavailable (private mode), so every access is guarded. */
const STORAGE_KEY = 'wn:recent-searches'
const MAX_RECENT = 5

export function getRecentSearches(): string[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : []
  } catch {
    return []
  }
}

export function addRecentSearch(query: string): void {
  const value = query.trim()
  if (!value) return
  const next = [value, ...getRecentSearches().filter((item) => item.toLowerCase() !== value.toLowerCase())]
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next.slice(0, MAX_RECENT)))
  } catch {
    // Ignore: recent searches are optional.
  }
}

export function clearRecentSearches(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Ignore.
  }
}
