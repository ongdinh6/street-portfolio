import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { SUPPORTED_LANGS, translations } from './translations'

const STORAGE_KEY = 'portfolio.lang'
const LanguageContext = createContext(null)

function detectInitialLang() {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get('lang')
    if (SUPPORTED_LANGS.includes(fromUrl)) return fromUrl
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (SUPPORTED_LANGS.includes(stored)) return stored
  } catch {
    /* storage may be unavailable (private mode) */
  }
  return navigator.language?.toLowerCase().startsWith('vi') ? 'vi' : 'en'
}

/** Resolves a dotted key ("hero.cta") against the active dictionary, falling back to English. */
function lookup(dict, key) {
  return key.split('.').reduce((node, part) => (node == null ? node : node[part]), dict)
}

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(detectInitialLang)

  useEffect(() => {
    document.documentElement.lang = lang
    try {
      window.localStorage.setItem(STORAGE_KEY, lang)
    } catch {
      /* ignore */
    }
  }, [lang])

  const setLang = useCallback((next) => {
    if (SUPPORTED_LANGS.includes(next)) setLangState(next)
  }, [])

  const toggleLang = useCallback(() => setLangState((l) => (l === 'en' ? 'vi' : 'en')), [])

  const t = useCallback(
    (key) => lookup(translations[lang], key) ?? lookup(translations.en, key) ?? key,
    [lang],
  )

  const value = useMemo(() => ({ lang, setLang, toggleLang, t }), [lang, setLang, toggleLang, t])
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useI18n() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useI18n must be used inside <LanguageProvider>')
  return ctx
}
