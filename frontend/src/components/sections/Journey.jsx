import { useRef } from 'react'
import { motion, useScroll, useSpring } from 'motion/react'
import { useI18n } from '../../i18n/LanguageProvider'
import { useHeading } from '../../hooks/useHeading'
import { SectionHeading } from './SectionHeading'
import { Reveal, RevealGroup, RevealItem } from '../motion/Reveal'
import { ParallaxImage } from '../motion/ParallaxImage'

/** Freelance media/event timeline. The vertical line draws itself as you scroll through it. */
export function Journey({ events }) {
  const { t } = useI18n()
  const h = useHeading()
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 60%'] })
  const scaleY = useSpring(scrollYProgress, { stiffness: 90, damping: 25 })

  return (
    <section id="journey" className="relative bg-ink-soft py-28 md:py-40">
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <SectionHeading eyebrow={h('journey.eyebrow')} title={h('journey.title')} />
        <Reveal delay={0.2} className="mt-6 max-w-2xl text-paper-dim md:text-lg">
          {h('journey.subtitle')}
        </Reveal>

        <div ref={ref} className="relative mt-20">
          <div className="absolute left-3 top-0 h-full w-px bg-ink-line md:left-1/2" />
          <motion.div style={{ scaleY }} className="absolute left-3 top-0 h-full w-px origin-top bg-accent md:left-1/2" />

          <ol className="space-y-24 md:space-y-32">
            {events.map((e, i) => {
              const flip = i % 2 === 1
              return (
                <li key={e.id} className="relative grid gap-8 pl-12 md:grid-cols-2 md:gap-20 md:pl-0">
                  <motion.span
                    className="absolute left-3 top-2 h-4 w-4 -translate-x-1/2 rounded-full border-2 border-accent bg-ink md:left-1/2"
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true, amount: 1 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                  />

                  <div className={flip ? 'md:order-2' : ''}>
                    <ParallaxImage src={e.coverUrl} alt={e.title} className="aspect-[3/2] rounded-sm" strength={10} />
                  </div>

                  <RevealGroup className={`flex flex-col justify-center ${flip ? 'md:order-1 md:items-end md:text-right' : ''}`}>
                    <RevealItem className="font-display text-6xl text-outline md:text-8xl">{e.year}</RevealItem>
                    <RevealItem as="h3" className="mt-2 font-display text-2xl uppercase md:text-4xl">{e.title}</RevealItem>
                    <RevealItem className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm">
                      <span><span className="text-paper-dim">{t('journey.client')}:</span> {e.client}</span>
                      <span><span className="text-paper-dim">{t('journey.role')}:</span> <span className="text-film">{e.role}</span></span>
                    </RevealItem>
                    <RevealItem as="p" className="mt-4 max-w-md leading-relaxed text-paper-dim">{e.summary}</RevealItem>
                    <RevealItem as="ul" className={`mt-6 flex flex-wrap gap-2 ${flip ? 'md:justify-end' : ''}`}>
                      {e.highlights.map((h) => (
                        <li key={h} className="rounded-full border border-ink-line px-3 py-1 text-xs text-paper">
                          {h}
                        </li>
                      ))}
                    </RevealItem>
                  </RevealGroup>
                </li>
              )
            })}
          </ol>
        </div>
      </div>
    </section>
  )
}
