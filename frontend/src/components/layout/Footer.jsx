import { useI18n } from '../../i18n/LanguageProvider'
import { scrollToId } from '../../hooks/useSmoothScroll'
import { SplitText } from '../motion/SplitText'

export function Footer({ profile }) {
  const { t } = useI18n()
  return (
    <footer className="overflow-hidden border-t border-ink-line">
      <div className="mx-auto max-w-7xl px-5 pt-20 md:px-10">
        <SplitText text={profile.name} as="p" className="block font-display text-[clamp(4rem,18vw,16rem)] uppercase leading-[0.85] text-ink-line" stagger={0.1} />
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
