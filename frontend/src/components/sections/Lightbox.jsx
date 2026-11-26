import { useCallback, useEffect } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useI18n } from '../../i18n/LanguageProvider'
import { lockScroll } from '../../hooks/useSmoothScroll'
import { Icon } from '../Icon'

export function Lightbox({ photos, index, onChange }) {
  const { t } = useI18n()
  const open = index !== null && photos[index]
  const photo = open ? photos[index] : null

  const close = useCallback(() => onChange(null), [onChange])
  const step = useCallback((d) => onChange((i) => (i === null ? i : (i + d + photos.length) % photos.length)), [onChange, photos.length])

  useEffect(() => {
    if (!open) return
    lockScroll(true)
    const onKey = (e) => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      lockScroll(false)
    }
  }, [open, close, step])

  return (
    <AnimatePresence>
      {photo && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={photo.title}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-ink/95 p-4 backdrop-blur-sm md:p-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={close}
        >
          <AnimatePresence mode="wait">
            <motion.figure
              key={photo.id}
              className="flex max-h-full max-w-5xl flex-col items-center"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.35 }}
              onClick={(e) => e.stopPropagation()}
            >
              <img src={photo.imageUrl} alt={photo.title} className="max-h-[75vh] w-auto rounded-sm object-contain" />
              <figcaption className="mt-5 flex w-full flex-wrap items-baseline justify-between gap-2 text-sm">
                <span className="font-display text-2xl uppercase">{photo.title}</span>
                <span className="text-paper-dim">
                  {photo.location} · {photo.year} · {photo.camera}
                </span>
              </figcaption>
            </motion.figure>
          </AnimatePresence>

          <button onClick={close} aria-label={t('gallery.close')} className="absolute right-4 top-4 rounded-full border border-ink-line p-3 hover:border-paper md:right-8 md:top-8">
            <Icon name="close" />
          </button>
          <button onClick={(e) => { e.stopPropagation(); step(-1) }} aria-label={t('gallery.prev')} className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full border border-ink-line p-3 hover:border-paper md:left-8">
            <Icon name="left" />
          </button>
          <button onClick={(e) => { e.stopPropagation(); step(1) }} aria-label={t('gallery.next')} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full border border-ink-line p-3 hover:border-paper md:right-8">
            <Icon name="right" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
