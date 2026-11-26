import { motion } from 'motion/react'
import { useI18n } from '../../i18n/LanguageProvider'
import { SectionHeading } from './SectionHeading'
import { RevealGroup } from '../motion/Reveal'
import { Icon } from '../Icon'

const card = {
  hidden: { opacity: 0, y: 60, rotateX: -15 },
  show: { opacity: 1, y: 0, rotateX: 0, transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] } },
}

export function Services({ services }) {
  const { t } = useI18n()
  return (
    <section id="services" className="mx-auto max-w-7xl px-5 py-28 md:px-10 md:py-40">
      <SectionHeading eyebrow={t('services.eyebrow')} title={t('services.title')} />
      <RevealGroup className="mt-16 grid gap-4 [perspective:1200px] sm:grid-cols-2 lg:grid-cols-4" stagger={0.15}>
        {services.map((s, i) => (
          <motion.article
            key={s.id}
            variants={card}
            whileHover={{ y: -8 }}
            className="group relative flex min-h-[320px] flex-col justify-between overflow-hidden rounded-sm border border-ink-line bg-ink-soft p-7"
          >
            <span className="absolute -right-4 -top-6 font-display text-[9rem] leading-none text-ink-line transition-colors duration-500 group-hover:text-accent/20">
              0{i + 1}
            </span>
            <span className="relative flex h-12 w-12 items-center justify-center rounded-full border border-ink-line text-film transition-colors group-hover:border-accent group-hover:text-accent">
              <Icon name={s.icon} className="h-6 w-6" />
            </span>
            <div className="relative">
              <h3 className="font-display text-2xl uppercase">{s.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-paper-dim">{s.description}</p>
            </div>
            <span className="absolute bottom-0 left-0 h-[2px] w-0 bg-accent transition-all duration-500 group-hover:w-full" />
          </motion.article>
        ))}
      </RevealGroup>
    </section>
  )
}
