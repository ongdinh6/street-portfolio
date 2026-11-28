import { motion } from 'motion/react'

/**
 * Splits text into words that rise out of a mask one after another when scrolled into view.
 * Word-level (not letter-level) so Vietnamese diacritics stay attached to their glyphs.
 */
export function SplitText({ text, as = 'span', className, wordClassName = '', delay = 0, stagger = 0.06, animateOnMount = false }) {
  const Tag = motion[as] ?? motion.span
  const words = String(text ?? '').split(' ')
  const trigger = animateOnMount ? { animate: 'show' } : { whileInView: 'show', viewport: { once: true, amount: 0.5 } }
  return (
    // Keyed by text: a language switch remounts the heading so the new words replay their reveal.
    // Without it, words mounted under an already-revealed (`once`) parent stay stuck in "hidden".
    <Tag
      key={text}
      className={className}
      initial="hidden"
      {...trigger}
      variants={{ hidden: {}, show: { transition: { staggerChildren: stagger, delayChildren: delay } } }}
      aria-label={text}
    >
      {words.map((word, i) => (
        // Top padding + negative margin give uppercase Vietnamese diacritics (Ấ, Ờ, Ữ…) room inside the mask.
        <span key={`${word}-${i}`} className="-mt-[0.25em] inline-block overflow-hidden pt-[0.25em] pb-[0.12em] align-bottom" aria-hidden="true">
          <motion.span
            className={`inline-block ${wordClassName}`}
            variants={{
              hidden: { y: '110%', rotate: 4 },
              show: { y: '0%', rotate: 0, transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] } },
            }}
          >
            {word}
            {i < words.length - 1 ? ' ' : ''}
          </motion.span>
        </span>
      ))}
    </Tag>
  )
}
