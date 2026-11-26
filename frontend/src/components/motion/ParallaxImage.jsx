import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'

/**
 * Image that drifts vertically against the scroll direction and "develops" from a clipped,
 * blurred state into a sharp frame as it enters the viewport.
 */
export function ParallaxImage({ src, alt, className = '', strength = 12, imgClassName = '' }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [`-${strength}%`, `${strength}%`])

  return (
    <motion.div
      ref={ref}
      className={`relative overflow-hidden ${className}`}
      initial={{ clipPath: 'inset(12% 12% 12% 12%)', opacity: 0 }}
      whileInView={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.img
        src={src}
        alt={alt}
        loading="lazy"
        style={{ y, scale: 1 + strength / 50 }}
        className={`h-full w-full object-cover ${imgClassName}`}
      />
    </motion.div>
  )
}
