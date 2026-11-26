import { createContext, useContext } from 'react'

export interface CommandPaletteApi {
  /** Opens the palette, optionally prefilled with a query. */
  open: (initialQuery?: string) => void
}

export const CommandPaletteContext = createContext<CommandPaletteApi | null>(null)

export function useCommandPalette(): CommandPaletteApi {
  const api = useContext(CommandPaletteContext)
  if (!api) throw new Error('useCommandPalette must be used inside CommandPaletteProvider')
  return api
}

export const IS_MAC = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.userAgent)

/** Label for the keyboard shortcut, e.g. "⌘K" or "Ctrl K". */
export const SHORTCUT_LABEL = IS_MAC ? '⌘K' : 'Ctrl K'

/** Suggestions shown before the user types anything. */
export const POPULAR_SEARCHES = ['Pottery', 'Henna', 'Harissa', 'Chechia', 'Tailor', 'Perfume'] as const
