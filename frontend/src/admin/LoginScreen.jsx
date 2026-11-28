import { useEffect, useState } from 'react'
import { useI18n } from '../i18n/LanguageProvider'
import { LanguageSwitch } from '../components/layout/LanguageSwitch'
import { ThemeSwitch } from '../components/layout/ThemeSwitch'
import { createAdminApi } from './adminApi'

export function LoginScreen({ onLogin, notice }) {
  const { t } = useI18n()
  useEffect(() => {
    document.title = t('admin.title')
  }, [t])
  const [password, setPassword] = useState('')
  const [checking, setChecking] = useState(false)
  const [error, setError] = useState(null)

  const submit = async (e) => {
    e.preventDefault()
    if (!password) return
    setChecking(true)
    setError(null)
    try {
      await createAdminApi(password).session()
      onLogin(password)
    } catch (err) {
      setError(err.status === 401 ? t('admin.login.wrong') : err.message)
    } finally {
      setChecking(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-5">
      <div className="absolute right-5 top-5 flex items-center gap-3">
        <ThemeSwitch />
        <LanguageSwitch />
      </div>
      <form onSubmit={submit} className="flex w-full max-w-sm flex-col gap-5 rounded-lg border border-ink-line bg-ink-soft p-7">
        <div>
          <p className="font-display text-3xl uppercase tracking-wide">
            {t('admin.login.title')}
            <span className="text-accent">.</span>
          </p>
          <p className="mt-2 text-sm text-paper-dim">{t('admin.login.subtitle')}</p>
        </div>
        {notice && <p className="rounded-md border border-film/40 bg-film/10 p-3 text-xs text-film">{notice}</p>}
        <label className="flex flex-col gap-1.5">
          <span className="text-[11px] uppercase tracking-[0.2em] text-paper-dim">{t('admin.login.password')}</span>
          <input
            type="password"
            autoFocus
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={`rounded-md border bg-ink px-3 py-2.5 text-sm outline-none focus:border-paper ${error ? 'border-accent' : 'border-ink-line'}`}
          />
          {error && <span className="text-xs text-accent">{error}</span>}
        </label>
        <button
          type="submit"
          disabled={checking || !password}
          className="rounded-full bg-paper py-3 text-sm font-medium text-ink transition-colors hover:bg-accent hover:text-on-accent disabled:opacity-50"
        >
          {checking ? t('admin.login.checking') : t('admin.login.submit')}
        </button>
        <p className="text-xs leading-relaxed text-paper-dim/70">{t('admin.login.hint')}</p>
      </form>
    </div>
  )
}
