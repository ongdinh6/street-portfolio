import { useI18n } from '../../i18n/LanguageProvider'
import { useHeading } from '../../hooks/useHeading'
import { CountUp } from '../motion/CountUp'
import { ParallaxImage } from '../motion/ParallaxImage'
import { Reveal, RevealGroup, RevealItem } from '../motion/Reveal'
import { SectionHeading } from './SectionHeading'
import { Icon } from '../Icon'

export function About({ profile }) {
  const { t } = useI18n()
  const h = useHeading()
  return (
    <section id="about" className="mx-auto max-w-7xl px-5 py-28 md:px-10 md:py-40">
      <SectionHeading eyebrow={h('about.eyebrow')} title={h('about.title')} accent={h('about.titleAccent')} />

      <div className="mt-16 grid gap-12 md:grid-cols-12 md:gap-16">
        <div className="md:col-span-5">
          <ParallaxImage src={profile.avatarUrl} alt={profile.name} className="aspect-[4/5] rounded-sm" strength={8} />
          <Reveal delay={0.2} className="mt-4 flex items-center gap-2 text-sm text-paper-dim">
            <Icon name="pin" className="h-4 w-4 text-accent" />
            {t('about.based')} {profile.location}
          </Reveal>
        </div>

        <div className="flex flex-col justify-between gap-12 md:col-span-7">
          <Reveal direction="left" className="space-y-6">
            <p className="font-serif text-2xl italic leading-snug text-film md:text-3xl">“{profile.tagline}”</p>
            <p className="text-base leading-relaxed text-paper-dim md:text-lg">{profile.bio}</p>
          </Reveal>

          <RevealGroup className="grid grid-cols-2 gap-px overflow-hidden rounded-sm border border-ink-line bg-ink-line">
            {/* Index key: labels change with the language, and a remounted item would stay hidden. */}
            {profile.stats.map((s, i) => (
              <RevealItem key={i} className="bg-ink p-6 md:p-8">
                <CountUp to={s.value} suffix={s.suffix} className="font-display text-5xl text-paper md:text-6xl" />
                <p className="mt-2 text-xs uppercase tracking-[0.2em] text-paper-dim">{s.label}</p>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </div>
    </section>
  )
}
