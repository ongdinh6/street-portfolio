import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { useI18n } from '../../i18n/LanguageProvider'

/** Infinite keyword ticker; the second row is skewed by scroll velocity for a film-strip feel. */
export function Marquee() {
  const { t } = useI18n()
  const words = t('marquee')
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const x = useTransform(scrollYProgress, [0, 1], ['10%', '-30%'])
  const items = Array.isArray(words) ? words : []

  return (
    <section ref={ref} aria-hidden="true" className="relative overflow-hidden border-y border-ink-line py-6">
      <div className="flex w-max animate-marquee gap-12 whitespace-nowrap">
        {[...items, ...items].map((w, i) => (
          <span key={i} className="flex items-center gap-12 font-display text-4xl uppercase md:text-6xl">
            {w}
            <span className="h-3 w-3 rounded-full bg-accent" />
          </span>
        ))}
      </div>
      <motion.div style={{ x }} className="mt-4 flex w-max gap-12 whitespace-nowrap">
        {[...items, ...items].map((w, i) => (
          <span key={i} className="font-serif text-2xl italic text-paper-dim md:text-3xl">
            {w} ·
          </span>
        ))}
      </motion.div>
    </section>
  )
}
