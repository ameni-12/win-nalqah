import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'

/**
 * String state stored in URL search params, e.g. listing filters.
 * `paramNames` maps state keys to URL names; `defaults` values are omitted from the URL.
 * Both objects must be stable (module-level constants).
 */
export function useSearchParamsState<K extends string>(
  paramNames: Readonly<Record<K, string>>,
  defaults?: Readonly<Partial<Record<K, string>>>,
) {
  const [params, setParams] = useSearchParams()

  const values = useMemo(() => {
    const entries = (Object.keys(paramNames) as K[]).map((key) => [key, params.get(paramNames[key]) ?? defaults?.[key] ?? ''])
    return Object.fromEntries(entries) as Record<K, string>
  }, [params, paramNames, defaults])

  const setValue = useCallback(
    (key: K, value: string) => {
      setParams(
        (current) => {
          const next = new URLSearchParams(current)
          if (!value || value === defaults?.[key]) next.delete(paramNames[key])
          else next.set(paramNames[key], value)
          return next
        },
        { replace: true },
      )
    },
    [setParams, paramNames, defaults],
  )

  /** Removes every managed param except those listed in `keep`. */
  const clear = useCallback(
    (keep: K[] = []) => {
      setParams(
        (current) => {
          const next = new URLSearchParams(current)
          ;(Object.keys(paramNames) as K[]).forEach((key) => {
            if (!keep.includes(key)) next.delete(paramNames[key])
          })
          return next
        },
        { replace: true },
      )
    },
    [setParams, paramNames],
  )

  return { values, setValue, clear }
}
