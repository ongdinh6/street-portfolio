import { useEffect, useState } from 'react'

export const PREVIEW_MESSAGE = 'portfolio-preview'
export const PREVIEW_READY = 'portfolio-preview-ready'

/** True when the landing page runs inside the dashboard's preview iframe (`/?preview`). */
export const IS_PREVIEW =
  typeof window !== 'undefined' &&
  window.parent !== window &&
  new URLSearchParams(window.location.search).has('preview')

/**
 * In preview mode, receives unsaved landing data from the dashboard via same-origin postMessage:
 * `{ type: 'portfolio-preview', data: { en: LandingDto, vi: LandingDto }, lang }`.
 * Returns `null` until the first message (or always, outside preview mode).
 */
export function usePreviewData() {
  const [payload, setPayload] = useState(null)

  useEffect(() => {
    if (!IS_PREVIEW) return
    const onMessage = (event) => {
      if (event.origin !== window.location.origin || event.data?.type !== PREVIEW_MESSAGE) return
      setPayload(event.data)
    }
    window.addEventListener('message', onMessage)
    window.parent.postMessage({ type: PREVIEW_READY }, window.location.origin)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  return payload
}
