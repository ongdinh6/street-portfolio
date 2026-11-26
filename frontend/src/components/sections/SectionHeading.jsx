import { Reveal } from '../motion/Reveal'
import { SplitText } from '../motion/SplitText'

export function SectionHeading({ eyebrow, title, accent, align = 'left', className = '' }) {
  const alignment = align === 'center' ? 'items-center text-center' : 'items-start'
  return (
    <div className={`flex flex-col gap-5 ${alignment} ${className}`}>
      <Reveal direction="right" className="flex items-center gap-3 text-xs uppercase tracking-[0.35em] text-film">
        <span className="h-px w-10 bg-accent" />
        {eyebrow}
      </Reveal>
      <h2 className="font-display text-[clamp(2.4rem,6vw,5rem)] uppercase leading-[0.95]">
        <SplitText text={title} className="block" />
        {accent && <SplitText text={accent} className="block font-serif normal-case italic text-film" delay={0.15} />}
      </h2>
    </div>
  )
}
