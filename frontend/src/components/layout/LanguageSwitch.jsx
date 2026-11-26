import { motion } from 'motion/react'
import { useI18n } from '../../i18n/LanguageProvider'

/** EN | VI pill toggle with a sliding indicator. */
export function LanguageSwitch() {
  const { lang, setLang, t } = useI18n()
  return (
    <div role="group" aria-label={t('lang.label')} className="relative flex rounded-full border border-ink-line p-1 text-xs font-medium">
      {['en', 'vi'].map((code) => (
        <button
          key={code}
          onClick={() => setLang(code)}
          aria-pressed={lang === code}
          className={`relative z-10 w-10 rounded-full py-1.5 uppercase transition-colors ${lang === code ? 'text-ink' : 'text-paper-dim hover:text-paper'}`}
        >
          {lang === code && (
            <motion.span
              layoutId="lang-pill"
              className="absolute inset-0 -z-10 rounded-full bg-paper"
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            />
          )}
          {code}
        </button>
      ))}
    </div>
  )
}
