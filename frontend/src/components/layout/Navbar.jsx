import { useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react'
import { useI18n } from '../../i18n/LanguageProvider'
import { scrollToId } from '../../hooks/useSmoothScroll'
import { LanguageSwitch } from './LanguageSwitch'
import { ThemeSwitch } from './ThemeSwitch'

const SECTIONS = ['about', 'work', 'journey', 'services', 'contact']

export function Navbar({ name }) {
  const { t } = useI18n()
  const { scrollY } = useScroll()
  const [hidden, setHidden] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  // Hide on scroll down, reveal on scroll up.
  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0
    setHidden(y > prev && y > 240 && !open)
    setScrolled(y > 40)
  })

  const go = (id) => {
    setOpen(false)
    scrollToId(id)
  }

  return (
    <motion.header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${
        scrolled || open ? 'bg-ink/80 backdrop-blur-md border-b border-ink-line' : 'bg-transparent'
      }`}
      animate={{ y: hidden ? '-100%' : '0%' }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:px-10">
        <button onClick={() => go('top')} className="font-display text-xl tracking-wider uppercase">
          {name?.split(' ').slice(-1)[0] ?? 'Khoa'}
          <span className="text-accent">.</span>
        </button>

        <ul className="hidden items-center gap-8 md:flex">
          {SECTIONS.map((id) => (
            <li key={id}>
              <button
                onClick={() => go(id)}
                className="group relative text-sm tracking-wide text-paper-dim transition-colors hover:text-paper"
              >
                {t(`nav.${id}`)}
                <span className="absolute -bottom-1 left-0 h-px w-0 bg-accent transition-all duration-300 group-hover:w-full" />
              </button>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3">
          <ThemeSwitch />
          <LanguageSwitch />
          <button
            className="flex h-10 w-10 flex-col items-center justify-center gap-1.5 md:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-label="Menu"
            aria-expanded={open}
          >
            <span className={`h-px w-6 bg-paper transition-transform ${open ? 'translate-y-[3.5px] rotate-45' : ''}`} />
            <span className={`h-px w-6 bg-paper transition-transform ${open ? '-translate-y-[3.5px] -rotate-45' : ''}`} />
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.ul
            className="flex flex-col gap-1 px-5 pb-6 md:hidden"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            {SECTIONS.map((id, i) => (
              <motion.li key={id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
                <button onClick={() => go(id)} className="w-full py-3 text-left font-display text-3xl uppercase">
                  {t(`nav.${id}`)}
                </button>
              </motion.li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </motion.header>
  )
}
