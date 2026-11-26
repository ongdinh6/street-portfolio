import { AnimatePresence } from 'motion/react'
import { useI18n } from './i18n/LanguageProvider'
import { useLandingData } from './hooks/useLandingData'
import { useSmoothScroll } from './hooks/useSmoothScroll'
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
  const { lang, t } = useI18n()
  const { data, loading, error, retry } = useLandingData(lang)
  useSmoothScroll()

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
        <>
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
        </>
      )}
    </div>
  )
}
