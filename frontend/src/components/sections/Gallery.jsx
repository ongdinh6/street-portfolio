import { useMemo, useState } from 'react'
import { AnimatePresence, LayoutGroup, motion } from 'motion/react'
import { useI18n } from '../../i18n/LanguageProvider'
import { useHeading } from '../../hooks/useHeading'
import { SectionHeading } from './SectionHeading'
import { Reveal } from '../motion/Reveal'
import { Lightbox } from './Lightbox'

const spanFor = {
  portrait: 'row-span-2',
  landscape: 'md:col-span-2',
  square: '',
}

export function Gallery({ photos, categories }) {
  const { t } = useI18n()
  const h = useHeading()
  const [active, setActive] = useState('all')
  const [openIndex, setOpenIndex] = useState(null)

  const visible = useMemo(() => (active === 'all' ? photos : photos.filter((p) => p.category === active)), [photos, active])
  const filters = [{ key: 'all', label: t('gallery.all'), count: photos.length }, ...categories]

  return (
    <section id="work" className="mx-auto max-w-7xl px-5 py-28 md:px-10 md:py-40">
      <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
        <SectionHeading eyebrow={h('gallery.eyebrow')} title={h('gallery.title')} />
        <Reveal direction="left">
          <LayoutGroup id="gallery-filters">
            <div className="flex flex-wrap gap-2" role="tablist">
              {filters.map((f) => (
                <button
                  key={f.key}
                  role="tab"
                  aria-selected={active === f.key}
                  onClick={() => setActive(f.key)}
                  className={`relative rounded-full border px-4 py-2 text-sm transition-colors ${
                    active === f.key ? 'border-paper text-ink' : 'border-ink-line text-paper-dim hover:text-paper'
                  }`}
                >
                  {active === f.key && (
                    <motion.span layoutId="filter-pill" className="absolute inset-0 -z-0 rounded-full bg-paper" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />
                  )}
                  <span className="relative z-10">
                    {f.label} <sup className="opacity-60">{f.count}</sup>
                  </span>
                </button>
              ))}
            </div>
          </LayoutGroup>
        </Reveal>
      </div>

      <motion.ul layout className="mt-14 grid auto-rows-[200px] grid-cols-2 gap-3 md:auto-rows-[240px] md:grid-cols-4 md:gap-4">
        <AnimatePresence mode="popLayout">
          {visible.map((photo, i) => (
            <motion.li
              layout
              key={photo.id}
              className={`group relative cursor-pointer overflow-hidden rounded-sm bg-ink-soft ${spanFor[photo.orientation] ?? ''}`}
              initial={{ opacity: 0, y: 60, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.25 } }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.8, delay: (i % 4) * 0.08, ease: [0.22, 1, 0.36, 1] }}
              onClick={() => setOpenIndex(i)}
            >
              <img
                src={photo.imageUrl}
                alt={photo.title}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-110"
              />
              <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-ink/90 via-ink/10 to-transparent p-4 opacity-0 transition-opacity duration-500 group-hover:opacity-100 max-md:opacity-100">
                <p className="text-[10px] uppercase tracking-[0.3em] text-film">{photo.categoryLabel} · {photo.year}</p>
                <p className="mt-1 font-display text-xl uppercase md:text-2xl">{photo.title}</p>
                <p className="text-xs text-paper-dim">{photo.location}</p>
              </div>
              <button className="sr-only" onClick={() => setOpenIndex(i)}>
                {t('gallery.view')} {photo.title}
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>

      <Lightbox photos={visible} index={openIndex} onChange={setOpenIndex} />
    </section>
  )
}
