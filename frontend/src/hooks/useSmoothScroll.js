import { useEffect } from 'react'
import Lenis from 'lenis'

let lenisInstance = null

/** Enables Lenis inertial scrolling (skipped when the user prefers reduced motion). */
export function useSmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true })
    lenisInstance = lenis
    let frame
    const raf = (time) => {
      lenis.raf(time)
      frame = requestAnimationFrame(raf)
    }
    frame = requestAnimationFrame(raf)
    return () => {
      cancelAnimationFrame(frame)
      lenis.destroy()
      lenisInstance = null
    }
  }, [])
}

/** Smoothly scrolls to a section id, falling back to native scrolling. */
export function scrollToId(id) {
  const el = document.getElementById(id)
  if (!el) return
  if (lenisInstance) lenisInstance.scrollTo(el, { offset: -72 })
  else el.scrollIntoView({ behavior: 'smooth' })
}

export function lockScroll(locked) {
  if (!lenisInstance) {
    document.body.style.overflow = locked ? 'hidden' : ''
    return
  }
  if (locked) lenisInstance.stop()
  else lenisInstance.start()
}
