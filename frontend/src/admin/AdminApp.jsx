import { useCallback, useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useI18n } from '../i18n/LanguageProvider'
import { LanguageSwitch } from '../components/layout/LanguageSwitch'
import { ThemeSwitch } from '../components/layout/ThemeSwitch'
import { createAdminApi, TOKEN_KEY } from './adminApi'
import { AdminContext, countErrorsUnder, fmt, getIn, isUnder, pathKey, setIn } from './draft'
import { LoginScreen } from './LoginScreen'
import { PreviewPanel } from './PreviewPanel'
import { BusinessCardEditor } from './BusinessCardEditor'
import { HeadingsEditor } from './HeadingsEditor'
import { CategoriesEditor, EventsEditor, PhotosEditor, ProfileEditor, ServicesEditor, TestimonialsEditor } from './editors'

const TABS = [
  { id: 'profile', Editor: ProfileEditor },
  { id: 'headings', Editor: HeadingsEditor },
  { id: 'categories', Editor: CategoriesEditor },
  { id: 'photos', Editor: PhotosEditor },
  { id: 'events', Editor: EventsEditor },
  { id: 'services', Editor: ServicesEditor },
  { id: 'testimonials', Editor: TestimonialsEditor },
  { id: 'card', Editor: BusinessCardEditor },
]

function readToken() {
  try {
    return window.sessionStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

function writeToken(token) {
  try {
    if (token) window.sessionStorage.setItem(TOKEN_KEY, token)
    else window.sessionStorage.removeItem(TOKEN_KEY)
  } catch {
    /* storage unavailable: the session just won't survive a reload */
  }
}

/** /admin: edit the bilingual content document, preview the draft, then save. */
export default function AdminApp() {
  const { t } = useI18n()
  const [token, setToken] = useState(readToken)
  const [notice, setNotice] = useState(null)

  useEffect(() => {
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow'
    document.head.appendChild(meta)
    return () => meta.remove()
  }, [])

  const login = (value) => {
    writeToken(value)
    setNotice(null)
    setToken(value)
  }
  const logout = useCallback((message = null) => {
    writeToken(null)
    setNotice(message)
    setToken(null)
  }, [])

  if (!token) return <LoginScreen onLogin={login} notice={notice} />
  return <Dashboard token={token} onLogout={logout} />
}

function Dashboard({ token, onLogout }) {
  const { t, lang } = useI18n()
  const api = useMemo(() => createAdminApi(token), [token])
  const [stored, setStored] = useState(null)
  const [draft, setDraft] = useState(null)
  const [loadError, setLoadError] = useState(null)
  const [errors, setErrors] = useState({})
  const [tab, setTab] = useState('profile')
  const [busy, setBusy] = useState(null) // 'preview' | 'save' | null
  const [preview, setPreview] = useState(null) // { en, vi }
  const [toast, setToast] = useState(null) // { kind, text, action? }

  const handleAuthError = useCallback(
    (err) => {
      if (err.status === 401) {
        onLogout(t('admin.toast.sessionExpired'))
        return true
      }
      return false
    },
    [onLogout, t],
  )

  const load = useCallback(async () => {
    setLoadError(null)
    try {
      const result = await api.content()
      setStored(result)
      setDraft(result.content)
      setErrors({})
    } catch (err) {
      if (!handleAuthError(err)) setLoadError(err.message)
    }
  }, [api, handleAuthError])

  useEffect(() => {
    load()
  }, [load])

  // Tab title: "Quản trị · Quốc Bảo" (saved name, so it matches what visitors see).
  const savedName = stored?.content?.profile?.name
  useEffect(() => {
    document.title = savedName ? `${t('admin.title')} · ${savedName}` : t('admin.title')
  }, [savedName, t])

  const dirty = useMemo(() => stored && draft && JSON.stringify(stored.content) !== JSON.stringify(draft), [stored, draft])

  useEffect(() => {
    if (!dirty) return
    const warn = (e) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  /** Writes `value` (or `fn(current)`) at `path` and clears the errors that edit could have fixed. */
  const update = useCallback((path, valueOrFn, clearPath = path) => {
    setDraft((d) => setIn(d, path, typeof valueOrFn === 'function' ? valueOrFn(getIn(d, path)) : valueOrFn))
    const prefix = pathKey(clearPath)
    setErrors((errs) => {
      const keys = Object.keys(errs).filter((k) => isUnder(k, prefix))
      if (!keys.length) return errs
      const next = { ...errs }
      keys.forEach((k) => delete next[k])
      return next
    })
  }, [])

  const showValidation = (problemErrors) => {
    setErrors(problemErrors)
    const first = Object.keys(problemErrors)[0]?.split(/[.[]/)[0]
    if (TABS.some((x) => x.id === first)) setTab(first)
    setToast({ kind: 'error', text: fmt(t('admin.errors.summary'), { n: Object.keys(problemErrors).length }) })
  }

  const handleFailure = (err, fallbackKey) => {
    if (handleAuthError(err)) return
    if (err.status === 400 && err.problem?.errors) showValidation(err.problem.errors)
    else if (err.status === 409) setToast({ kind: 'error', text: t('admin.toast.conflict'), action: { label: t('admin.toast.reload'), run: load } })
    else setToast({ kind: 'error', text: fmt(t(fallbackKey), { msg: err.message }) })
  }

  const openPreview = async () => {
    setBusy('preview')
    setToast(null)
    try {
      const [en, vi] = await Promise.all([api.preview(draft, 'en'), api.preview(draft, 'vi')])
      setErrors({})
      setPreview({ en, vi })
    } catch (err) {
      handleFailure(err, 'admin.toast.previewError')
    } finally {
      setBusy(null)
    }
  }

  const save = async () => {
    setBusy('save')
    try {
      const result = await api.save(stored.version, draft)
      setStored(result)
      setDraft(result.content)
      setErrors({})
      setPreview(null)
      setToast({ kind: 'success', text: t('admin.toast.saved'), action: { label: t('admin.toast.open'), href: '/' } })
    } catch (err) {
      setPreview(null)
      handleFailure(err, 'admin.toast.saveError')
    } finally {
      setBusy(null)
    }
  }

  const discard = () => {
    if (window.confirm(t('admin.toast.discardConfirm'))) {
      setDraft(stored.content)
      setErrors({})
    }
  }

  if (loadError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
        <p className="font-display text-2xl uppercase">{t('admin.toast.loadError')}</p>
        <p className="text-sm text-paper-dim">{loadError}</p>
        <button onClick={load} className="rounded-full border border-paper px-6 py-2 text-sm hover:bg-paper hover:text-ink">
          {t('state.retry')}
        </button>
      </div>
    )
  }
  if (!draft) {
    return <div className="flex min-h-screen items-center justify-center text-xs uppercase tracking-[0.4em] text-paper-dim">{t('state.loading')}</div>
  }

  const current = TABS.find((x) => x.id === tab) ?? TABS[0]
  const lastSaved = stored.updatedAt
    ? `${t('admin.toolbar.lastSaved')} ${new Date(stored.updatedAt).toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-GB')} · v${stored.version}`
    : t('admin.toolbar.never')

  return (
    <AdminContext.Provider value={{ api, draft, update, errors }}>
      <div className="min-h-screen">
        <header className="sticky top-0 z-40 border-b border-ink-line bg-ink/90 backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3 md:px-8">
            <div className="mr-auto min-w-0">
              <p className="font-display text-xl uppercase tracking-wider">
                {t('admin.title')}
                <span className="text-accent">.</span>
              </p>
              <p className="flex items-center gap-2 truncate text-xs text-paper-dim">
                <span className={`inline-block h-1.5 w-1.5 shrink-0 rounded-full ${dirty ? 'bg-accent' : 'bg-film/70'}`} />
                {dirty ? t('admin.toolbar.unsaved') : lastSaved}
              </p>
            </div>
            <ThemeSwitch />
            <LanguageSwitch />
            <a href="/" target="_blank" rel="noreferrer" className="hidden text-sm text-paper-dim hover:text-paper sm:inline">
              {t('admin.toolbar.viewSite')} ↗
            </a>
            <button type="button" onClick={discard} disabled={!dirty || busy} className="rounded-full px-4 py-2 text-sm text-paper-dim hover:text-paper disabled:opacity-30">
              {t('admin.toolbar.discard')}
            </button>
            <button
              type="button"
              onClick={save}
              disabled={!dirty || busy}
              className="rounded-full border border-ink-line px-4 py-2 text-sm transition-colors hover:border-paper disabled:opacity-30"
            >
              {busy === 'save' ? t('admin.toolbar.saving') : t('admin.toolbar.save')}
            </button>
            <button
              type="button"
              onClick={openPreview}
              disabled={Boolean(busy)}
              className="rounded-full bg-paper px-5 py-2 text-sm font-medium text-ink transition-colors hover:bg-accent hover:text-on-accent disabled:opacity-60"
            >
              {busy === 'preview' ? t('admin.toolbar.previewing') : t('admin.toolbar.preview')}
            </button>
            <button type="button" onClick={() => onLogout()} className="text-xs text-paper-dim hover:text-paper">
              {t('admin.toolbar.logout')}
            </button>
          </div>
        </header>

        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 md:flex-row md:px-8 md:py-10">
          <nav className="-mx-4 flex shrink-0 gap-1 overflow-x-auto px-4 md:mx-0 md:w-52 md:flex-col md:px-0" aria-label={t('admin.title')}>
            {TABS.map(({ id }) => {
              const count = countErrorsUnder(errors, id)
              const size = Array.isArray(draft[id]) ? draft[id].length : null
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  aria-current={tab === id ? 'page' : undefined}
                  className={`flex shrink-0 items-center justify-between gap-3 rounded-md px-3 py-2.5 text-left text-sm transition-colors ${
                    tab === id ? 'bg-paper text-ink' : 'text-paper-dim hover:bg-ink-soft hover:text-paper'
                  }`}
                >
                  <span>{t(`admin.tabs.${id}`)}</span>
                  {count > 0 ? (
                    <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-medium text-on-accent">{count}</span>
                  ) : (
                    size !== null && <span className="text-xs opacity-50">{size}</span>
                  )}
                </button>
              )
            })}
          </nav>

          <main className="min-w-0 flex-1">
            <div className="mb-6">
              <h1 className="font-display text-4xl uppercase tracking-wide">{t(`admin.tabs.${current.id}`)}</h1>
              <p className="mt-1 text-sm text-paper-dim">{t(`admin.tabHints.${current.id}`)}</p>
            </div>
            <current.Editor />
          </main>
        </div>

        <AnimatePresence>
          {toast && (
            <motion.div
              role="status"
              className={`fixed bottom-5 left-1/2 z-[95] flex w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 items-start gap-3 rounded-lg border p-4 text-sm shadow-2xl ${
                toast.kind === 'success' ? 'border-film/40 bg-ink-soft' : 'border-accent/60 bg-ink-soft'
              }`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className={toast.kind === 'success' ? 'text-film' : 'text-accent'}>{toast.kind === 'success' ? '✓' : '!'}</span>
              <p className="flex-1 leading-relaxed">{toast.text}</p>
              {toast.action?.href && (
                <a href={toast.action.href} target="_blank" rel="noreferrer" className="shrink-0 font-medium underline underline-offset-4">
                  {toast.action.label} ↗
                </a>
              )}
              {toast.action?.run && (
                <button
                  type="button"
                  className="shrink-0 font-medium underline underline-offset-4"
                  onClick={() => {
                    setToast(null)
                    toast.action.run()
                  }}
                >
                  {toast.action.label}
                </button>
              )}
              <button type="button" aria-label={t('gallery.close')} onClick={() => setToast(null)} className="shrink-0 text-paper-dim hover:text-paper">
                ✕
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {preview && <PreviewPanel data={preview} saving={busy === 'save'} onClose={() => setPreview(null)} onSave={save} />}
        </AnimatePresence>
      </div>
    </AdminContext.Provider>
  )
}
