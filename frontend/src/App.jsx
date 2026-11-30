import { useEffect } from 'react'
import { AnimatePresence } from 'motion/react'
import { useI18n } from './i18n/LanguageProvider'
import { useLandingData } from './hooks/useLandingData'
import { IS_PREVIEW, usePreviewData } from './hooks/usePreviewData'
import { useSmoothScroll } from './hooks/useSmoothScroll'
import { HeadingsContext } from './hooks/useHeading'
import { Navbar } from './components/layout/Navbar'
import { Footer } from './components/layout/Footer'
import { Preloader } from './components/layout/Preloader'
import { ScrollProgress } from './components/layout/ScrollProgress'
import { Hero } from './components/sections/Hero'
import { Marquee } from './components/sections/Marquee'
import { About } from './components/sections/About'
import { Gallery } from './components/sections/Gallery'
import { Journey } from './components/sections/Journey'
import { Services } from './components/sections/Services'
import { Testimonials } from './components/sections/Testimonials'
import { Contact } from './components/sections/Contact'

export default function App() {
  const { lang, setLang, t } = useI18n()
  const live = useLandingData(lang, !IS_PREVIEW)
  const preview = usePreviewData()
  useSmoothScroll()

  // Dashboard preview: render the unsaved draft it posts to this iframe instead of the saved content.
  useEffect(() => {
    if (preview?.lang) setLang(preview.lang)
  }, [preview, setLang])
  const { data, loading, error, retry } = IS_PREVIEW
    ? { data: preview?.data?.[lang] ?? null, loading: !preview, error: null, retry: () => {} }
    : live

  // Browser tab title comes from the saved profile, e.g. "Quốc Bảo — Street Photographer & …".
  const name = data?.profile?.name
  const role = data?.profile?.role
  useEffect(() => {
    if (name) document.title = role ? `${name} — ${role}` : name
  }, [name, role])

  return (
    <div className="grain">
      <AnimatePresence>{loading && !data && <Preloader key="preloader" label={t('state.loading')} />}</AnimatePresence>

      {error && !data && (
        <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
          <p className="font-display text-3xl uppercase">{t('state.error')}</p>
          <p className="text-sm text-paper-dim">{error.message}</p>
          <button onClick={retry} className="rounded-full border border-paper px-6 py-2 text-sm hover:bg-paper hover:text-ink">
            {t('state.retry')}
          </button>
        </div>
      )}

      {data && (
        <HeadingsContext.Provider value={data.headings}>
          <ScrollProgress />
          <Navbar name={data.profile.name} />
          <main>
            <Hero profile={data.profile} />
            <Marquee />
            <About profile={data.profile} />
            <Gallery photos={data.photos} categories={data.categories} />
            <Journey events={data.events} />
            <Services services={data.services} />
            <Testimonials items={data.testimonials} />
            <Contact profile={data.profile} />
          </main>
          <Footer profile={data.profile} />
        </HeadingsContext.Provider>
      )}
    </div>
  )
}
