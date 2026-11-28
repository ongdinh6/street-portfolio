import { AnimatePresence, motion } from 'motion/react'
import { useI18n } from '../../i18n/LanguageProvider'
import { useTheme } from '../../theme/ThemeProvider'
import { Icon } from '../Icon'

/** Sun / moon toggle. Shows the icon of the theme you would switch to. */
export function ThemeSwitch() {
  const { theme, toggleTheme } = useTheme()
  const { t } = useI18n()
  const label = theme === 'dark' ? t('theme.toLight') : t('theme.toDark')
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-ink-line text-paper-dim transition-colors hover:text-paper"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={theme}
          initial={{ opacity: 0, rotate: -90, scale: 0.6 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          exit={{ opacity: 0, rotate: 90, scale: 0.6 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} className="h-4 w-4" />
        </motion.span>
      </AnimatePresence>
    </button>
  )
}
