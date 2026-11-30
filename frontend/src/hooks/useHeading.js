import { createContext, useCallback, useContext } from 'react'
import { useI18n } from '../i18n/LanguageProvider'

/** `section → field → text` from the landing data (`LandingDto.headings`), already in the page language. */
export const HeadingsContext = createContext(null)

/**
 * `h('gallery.title')`: the heading edited in the dashboard, falling back to the built-in
 * translation (same key) when the landing data has none.
 */
export function useHeading() {
  const headings = useContext(HeadingsContext)
  const { t } = useI18n()
  return useCallback(
    (key) => {
      const [section, field] = key.split('.')
      const value = headings?.[section]?.[field]
      return typeof value === 'string' && value.trim() ? value : t(key)
    },
    [headings, t],
  )
}
