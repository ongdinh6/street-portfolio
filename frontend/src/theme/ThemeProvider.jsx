import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

export const THEMES = ['dark', 'light']
const STORAGE_KEY = 'portfolio.theme'
const META_COLORS = { dark: '#0c0c0b', light: '#f3eee3' }
const ThemeContext = createContext(null)

function readStored() {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY)
    return THEMES.includes(value) ? value : null
  } catch {
    return null
  }
}

const lightQuery = () => window.matchMedia('(prefers-color-scheme: light)')

/**
 * Dark / light theme. Until the visitor picks one, the OS preference is followed (and tracked live).
 * The choice is shared across tabs and with the dashboard's preview iframe via the `storage` event.
 */
export function ThemeProvider({ children }) {
  const [choice, setChoice] = useState(readStored)
  const [system, setSystem] = useState(() => (lightQuery().matches ? 'light' : 'dark'))

  useEffect(() => {
    const mq = lightQuery()
    const onChange = (e) => setSystem(e.matches ? 'light' : 'dark')
    mq.addEventListener('change', onChange)
    const onStorage = (e) => e.key === STORAGE_KEY && setChoice(readStored())
    window.addEventListener('storage', onStorage)
    return () => {
      mq.removeEventListener('change', onChange)
      window.removeEventListener('storage', onStorage)
    }
  }, [])

  const theme = choice ?? system

  useEffect(() => {
    const root = document.documentElement
    root.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', META_COLORS[theme])
  }, [theme])

  const setTheme = useCallback((next) => {
    if (!THEMES.includes(next)) return
    setChoice(next)
    try {
      window.localStorage.setItem(STORAGE_KEY, next)
    } catch {
      /* storage unavailable: the choice lasts for this page only */
    }
  }, [])

  const toggleTheme = useCallback(() => setTheme(theme === 'dark' ? 'light' : 'dark'), [theme, setTheme])

  const value = useMemo(() => ({ theme, setTheme, toggleTheme }), [theme, setTheme, toggleTheme])
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>')
  return ctx
}
