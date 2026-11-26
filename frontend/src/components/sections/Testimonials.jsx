import { useI18n } from '../../i18n/LanguageProvider'
import { Reveal } from '../motion/Reveal'
import { Icon } from '../Icon'

export function Testimonials({ items }) {
  const { t } = useI18n()
  return (
    <section className="border-y border-ink-line">
      <div className="mx-auto grid max-w-7xl gap-px bg-ink-line md:grid-cols-2">
        {items.map((q, i) => (
          <Reveal key={q.author} delay={i * 0.15} className="bg-ink px-5 py-16 md:px-12 md:py-20">
            <p className="mb-6 flex items-center gap-2 text-xs uppercase tracking-[0.35em] text-film">
              <Icon name="quote" className="h-5 w-5 text-accent" /> {t('testimonials.eyebrow')}
            </p>
            <blockquote className="font-serif text-2xl italic leading-snug md:text-3xl">“{q.quote}”</blockquote>
            <p className="mt-8 text-sm">
              <span className="font-medium">{q.author}</span>
              <span className="text-paper-dim"> — {q.company}</span>
            </p>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
