import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { useI18n } from '../i18n/LanguageProvider'
import { PREVIEW_MESSAGE, PREVIEW_READY } from '../hooks/usePreviewData'
import { ThemeSwitch } from '../components/layout/ThemeSwitch'

const DEVICES = { desktop: '100%', tablet: '820px', mobile: '390px' }

/**
 * Full-screen preview of the unsaved draft. It loads the real landing page in an iframe (`/?preview`)
 * and posts the draft's resolved landing data into it, so what you see is exactly what visitors get.
 */
export function PreviewPanel({ data, saving, onClose, onSave }) {
  const { t, lang: uiLang } = useI18n()
  const frame = useRef(null)
  const [ready, setReady] = useState(false)
  const [lang, setLang] = useState(uiLang)
  const [device, setDevice] = useState('desktop')

  const push = useCallback(() => {
    frame.current?.contentWindow?.postMessage({ type: PREVIEW_MESSAGE, data, lang }, window.location.origin)
  }, [data, lang])

  useEffect(() => {
    const onMessage = (e) => {
      if (e.origin === window.location.origin && e.data?.type === PREVIEW_READY && e.source === frame.current?.contentWindow) setReady(true)
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  useEffect(() => {
    if (ready) push()
  }, [ready, push])

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
    }
  }, [onClose])

  const pill = (active) =>
    `rounded-full px-3 py-1.5 text-xs uppercase tracking-wider transition-colors ${active ? 'bg-paper text-ink' : 'text-paper-dim hover:text-paper'}`

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={t('admin.preview.title')}
      className="fixed inset-0 z-[90] flex flex-col bg-ink"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 24 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      <header className="flex flex-wrap items-center gap-3 border-b border-ink-line px-4 py-3 md:px-6">
        <div className="mr-auto min-w-0">
          <p className="font-display text-lg uppercase tracking-wide">
            {t('admin.preview.title')} <span className="ml-1 rounded bg-accent px-1.5 py-0.5 align-middle font-sans text-on-accent text-[10px] tracking-widest">DRAFT</span>
          </p>
          <p className="truncate text-xs text-paper-dim">{t('admin.preview.subtitle')}</p>
        </div>

        <ThemeSwitch />
        <div className="flex rounded-full border border-ink-line p-1" role="group" aria-label={t('lang.label')}>
          {['en', 'vi'].map((code) => (
            <button key={code} type="button" className={pill(lang === code)} aria-pressed={lang === code} onClick={() => setLang(code)}>
              {code}
            </button>
          ))}
        </div>
        <div className="hidden rounded-full border border-ink-line p-1 sm:flex" role="group">
          {Object.keys(DEVICES).map((d) => (
            <button key={d} type="button" className={pill(device === d)} aria-pressed={device === d} onClick={() => setDevice(d)}>
              {t(`admin.preview.${d}`)}
            </button>
          ))}
        </div>

        <button type="button" onClick={onClose} className="rounded-full border border-ink-line px-4 py-2 text-sm hover:border-paper">
          {t('admin.preview.close')}
        </button>
        <button
          type="button"
          onClick={onSave}
          disabled={saving}
          className="rounded-full bg-accent px-5 py-2 text-sm font-medium text-on-accent transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {saving ? t('admin.toolbar.saving') : t('admin.preview.save')}
        </button>
      </header>

      <div className="flex flex-1 justify-center overflow-hidden bg-ink-soft p-0 sm:p-4">
        <iframe
          ref={frame}
          title={t('admin.preview.title')}
          src="/?preview"
          style={{ width: DEVICES[device] }}
          className="h-full max-w-full border-0 bg-ink shadow-2xl transition-[width] duration-500 sm:rounded-md"
        />
      </div>
    </motion.div>
  )
}
