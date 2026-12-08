import { useCallback, useEffect, useRef, useState } from 'react'
import { api } from './api'

/** Loads a GET endpoint; `reload` refetches while the old data stays on screen. */
export function useResource<T>(path: string) {
  const [state, setState] = useState<{ data: T | null; error: string | null }>({ data: null, error: null })
  const latest = useRef(0)

  const reload = useCallback(async () => {
    const request = ++latest.current

    try {
      const data = await api<T>(path)
      // A slower, older request must not overwrite a newer one.
      if (request === latest.current) setState({ data, error: null })
    } catch (e) {
      if (request === latest.current) setState((s) => ({ ...s, error: (e as Error).message }))
    }
  }, [path])

  useEffect(() => {
    void reload()
  }, [reload])

  return { ...state, reload }
}
