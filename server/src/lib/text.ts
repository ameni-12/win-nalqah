/** Lowercases and strips accents so "medenine" matches "Médenine" (same rule as the frontend). */
export function normalizeText(value: string): string {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()
}

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Case- and accent-insensitive "contains" match against a pre-normalised `searchText` field. */
export const searchPattern = (query: string) => new RegExp(escapeRegExp(normalizeText(query)))

/** Value stored in `searchText`: every searchable field, normalised, in one string. */
export const buildSearchText = (...parts: (string | null | undefined)[]) => normalizeText(parts.filter(Boolean).join(' '))
