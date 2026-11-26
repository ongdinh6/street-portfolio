import { motion, useReducedMotion } from 'motion/react'

const offsets = {
  up: { y: 48 },
  down: { y: -48 },
  left: { x: 64 },
  right: { x: -64 },
  none: {},
}

/**
 * Scroll-triggered reveal: children fade/slide in the first time they enter the viewport.
 * Uses IntersectionObserver under the hood (motion's `whileInView`).
 */
export function Reveal({ as = 'div', direction = 'up', delay = 0, duration = 0.9, amount = 0.25, className, children, ...rest }) {
  const reduce = useReducedMotion()
  const Tag = motion[as] ?? motion.div
  return (
    <Tag
      className={className}
      initial={reduce ? { opacity: 0 } : { opacity: 0, ...offsets[direction] }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount }}
      transition={{ duration, delay, ease: [0.22, 1, 0.36, 1] }}
      {...rest}
    >
      {children}
    </Tag>
  )
}

/** Parent that staggers its <RevealItem> children as the group scrolls into view. */
export function RevealGroup({ as = 'div', stagger = 0.12, delay = 0, amount = 0.2, className, children, ...rest }) {
  const Tag = motion[as] ?? motion.div
  return (
    <Tag
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: stagger, delayChildren: delay } } }}
      {...rest}
    >
      {children}
    </Tag>
  )
}

export const itemVariants = {
  hidden: { opacity: 0, y: 40 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } },
}

export function RevealItem({ as = 'div', className, children, variants = itemVariants, ...rest }) {
  const Tag = motion[as] ?? motion.div
  return (
    <Tag className={className} variants={variants} {...rest}>
      {children}
    </Tag>
  )
}
