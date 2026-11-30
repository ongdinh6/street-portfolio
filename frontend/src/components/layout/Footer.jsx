import { useLayoutEffect, useRef, useState } from 'react'
import { useI18n } from '../../i18n/LanguageProvider'
import { scrollToId } from '../../hooks/useSmoothScroll'
import { SplitText } from '../motion/SplitText'

const MAX_FONT_PX = 256 // 16rem

/**
 * Font size (px) at which the text inside `textRef` fills `boxRef`'s width on one line, capped at
 * MAX_FONT_PX. The text is measured at a fixed reference size, so the result does not depend on the
 * current size and stays stable while the word reveal animates (transforms do not affect layout).
 */
function useFitToWidth(text) {
  const boxRef = useRef(null)
  const textRef = useRef(null)
  const [size, setSize] = useState(null)

  useLayoutEffect(() => {
    const box = boxRef.current
    const el = textRef.current
    if (!box || !el) return undefined
    const fit = () => {
      const previous = el.style.fontSize
      el.style.fontSize = '100px'
      const natural = el.scrollWidth
      el.style.fontSize = previous
      if (!natural) return
      const style = getComputedStyle(box)
      const width = box.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
      setSize(Math.min(MAX_FONT_PX, Math.floor((width / natural) * 100 * 0.98)))
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(box)
    // Re-measure once the display font has loaded (fallback glyphs have different widths).
    document.fonts?.ready.then(fit)
    return () => observer.disconnect()
  }, [text])

  return { boxRef, textRef, size }
}

export function Footer({ profile }) {
  const { t } = useI18n()
  const { boxRef, textRef, size } = useFitToWidth(profile.name)
  return (
    <footer className="overflow-hidden border-t border-ink-line">
      <div ref={boxRef} className="mx-auto max-w-7xl px-5 pt-20 md:px-10">
        {/* The inline size (once measured) overrides the clamp() fallback; the name inherits it. */}
        <div ref={textRef} className="w-max whitespace-nowrap text-[clamp(3rem,12vw,16rem)]" style={size ? { fontSize: `${size}px` } : undefined}>
          <SplitText text={profile.name} as="p" className="block font-display uppercase leading-[0.85] text-ink-line" stagger={0.1} />
        </div>
      </div>
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-8 text-xs text-paper-dim md:flex-row md:items-center md:justify-between md:px-10">
        <p>
          © {new Date().getFullYear()} {profile.name}. {t('footer.rights')}
        </p>
        <button onClick={() => scrollToId('top')} className="self-start uppercase tracking-[0.3em] hover:text-paper md:self-auto">
          ↑ {t('footer.top')}
        </button>
      </div>
    </footer>
  )
}
