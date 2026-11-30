import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { useI18n } from '../../i18n/LanguageProvider'
import { useHeading } from '../../hooks/useHeading'
import { SplitText } from '../motion/SplitText'
import { Icon } from '../Icon'
import { scrollToId } from '../../hooks/useSmoothScroll'

export function Hero({ profile }) {
  const { t, lang } = useI18n()
  const h = useHeading()
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  // Scroll-linked: background zooms & drifts, headline lifts and fades as the hero leaves.
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '30%'])
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.1, 1.3])
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', '-40%'])
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0])

  return (
    <section id="top" ref={ref} className="relative h-[100svh] min-h-[640px] overflow-hidden">
      <motion.div className="absolute inset-0" style={{ y: bgY, scale: bgScale }}>
        <img src={profile.heroImageUrl} alt="" className="h-full w-full object-cover opacity-55" />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/40 via-ink/30 to-ink" />
      </motion.div>

      <motion.div style={{ y: textY, opacity }} className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-end px-5 pb-24 md:px-10 md:pb-28">
        <motion.p
          key={`eyebrow-${lang}`}
          className="mb-6 flex items-center gap-3 text-xs uppercase tracking-[0.35em] text-film"
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <span className="h-px w-10 bg-accent" />
          {h('hero.eyebrow')}
        </motion.p>

        <h1 key={`title-${lang}`} className="font-display uppercase leading-[0.9] tracking-tight text-[clamp(3.2rem,11vw,10rem)]">
          <SplitText text={h('hero.line1')} className="block" animateOnMount delay={0.3} />
          <SplitText text={h('hero.line2')} className="block font-serif normal-case italic text-film text-[0.7em]" animateOnMount delay={0.45} />
          <SplitText text={h('hero.line3')} className="block text-outline" animateOnMount delay={0.6} />
        </h1>

        <motion.div
          className="mt-10 flex flex-wrap items-center gap-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1 }}
        >
          <button
            onClick={() => scrollToId('work')}
            className="group flex items-center gap-3 rounded-full bg-paper px-7 py-3.5 text-sm font-medium text-ink transition-colors hover:bg-accent hover:text-on-accent"
          >
            {t('hero.cta')}
            <Icon name="arrow" className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>
          <p className="max-w-sm text-sm leading-relaxed text-paper-dim">
            <span className="text-paper">{profile.name}</span> — {profile.role}
          </p>
        </motion.div>
      </motion.div>

      <motion.div
        className="absolute bottom-8 right-5 z-10 hidden flex-col items-center gap-3 text-[10px] uppercase tracking-[0.3em] text-paper-dim md:right-10 md:flex"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4 }}
      >
        <span className="[writing-mode:vertical-rl]">{t('hero.scroll')}</span>
        <motion.span animate={{ y: [0, 8, 0] }} transition={{ duration: 1.6, repeat: Infinity }}>
          <Icon name="arrowDown" className="h-4 w-4" />
        </motion.span>
      </motion.div>
    </section>
  )
}
