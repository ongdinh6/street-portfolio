import { motion } from 'motion/react'

/** Camera-shutter style intro: two panels part to reveal the page. */
export function Preloader({ label }) {
  return (
    <motion.div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-ink"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.6, delay: 0.5 } }}
    >
      <motion.div className="absolute inset-x-0 top-0 h-1/2 bg-ink-soft" exit={{ y: '-100%' }} transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }} />
      <motion.div className="absolute inset-x-0 bottom-0 h-1/2 bg-ink-soft" exit={{ y: '100%' }} transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }} />
      <div className="relative flex flex-col items-center gap-6">
        <motion.div
          className="h-16 w-16 rounded-full border-2 border-film"
          animate={{ scale: [1, 0.85, 1], borderWidth: [2, 6, 2] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
        />
        <p className="text-xs uppercase tracking-[0.4em] text-paper-dim">{label}</p>
      </div>
    </motion.div>
  )
}
