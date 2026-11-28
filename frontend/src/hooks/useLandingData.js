import { useCallback, useEffect, useRef, useState } from 'react'
import { api } from '../api/client'

/**
 * Loads the BFF landing aggregate for the active language. Results are cached per language so
 * toggling EN ⇄ VI after the first load is instant, and stale data stays on screen while refetching.
 * Pass `enabled = false` to skip fetching (the dashboard preview supplies its own data).
 */
export function useLandingData(lang, enabled = true) {
  const cache = useRef(new Map())
  const [state, setState] = useState({ data: null, loading: true, error: null })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!enabled) return
    if (cache.current.has(lang)) {
      setState({ data: cache.current.get(lang), loading: false, error: null })
      return
    }
    const controller = new AbortController()
    setState((s) => ({ ...s, loading: true, error: null }))
    api
      .landing(lang, controller.signal)
      .then((data) => {
        cache.current.set(lang, data)
        setState({ data, loading: false, error: null })
      })
      .catch((error) => {
        if (error.name !== 'AbortError') setState((s) => ({ ...s, loading: false, error }))
      })
    return () => controller.abort()
  }, [lang, attempt, enabled])

  const retry = useCallback(() => setAttempt((n) => n + 1), [])
  return { ...state, retry }
}
