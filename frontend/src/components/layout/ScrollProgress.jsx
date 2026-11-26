import { motion, useScroll, useSpring } from 'motion/react'

/** Thin accent bar at the top of the viewport that tracks page scroll progress. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 })
  return <motion.div className="fixed inset-x-0 top-0 z-[70] h-[2px] origin-left bg-accent" style={{ scaleX }} />
}
