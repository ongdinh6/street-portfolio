import { useId } from 'react'
import { useI18n } from '../i18n/LanguageProvider'
import { translations } from '../i18n/translations'
import { fmt, getIn, pathKey, useAdmin } from './draft'

/** Mirrors the backend `Headings.SCHEMA`: section → editable fields, in page order. */
export const HEADING_SCHEMA = {
  nav: ['about', 'work', 'journey', 'services', 'contact'],
  hero: ['eyebrow', 'line1', 'line2', 'line3'],
  about: ['eyebrow', 'title', 'titleAccent'],
  gallery: ['eyebrow', 'title'],
  journey: ['eyebrow', 'title', 'subtitle'],
  services: ['eyebrow', 'title'],
  testimonials: ['eyebrow'],
  contact: ['eyebrow', 'title', 'titleAccent'],
}

const LONG_FIELDS = new Set(['subtitle'])

/** The built-in text (same as the backend default), used until a heading is edited. */
const defaultOf = (section, field) => ({ en: translations.en[section][field], vi: translations.vi[section][field] })

const inputBase =
  'w-full rounded-md border bg-ink px-3 py-2 pr-10 text-sm text-paper placeholder:text-paper-dim/50 outline-none transition-colors focus:border-paper'

/** Dashboard tab: rename menu items and rewrite each landing section's eyebrow / title, in EN and VI. */
export function HeadingsEditor() {
  const { draft, update } = useAdmin()
  const { t } = useI18n()
  const edited = Object.values(draft.headings ?? {}).reduce((n, fields) => n + Object.keys(fields ?? {}).length, 0)

  const resetAll = () => {
    if (window.confirm(t('admin.headings.resetAllConfirm'))) update(['headings'], {})
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3 text-xs text-paper-dim">
        <span>{edited > 0 ? fmt(t('admin.headings.editedCount'), { n: edited }) : t('admin.headings.allDefault')}</span>
        {edited > 0 && (
          <button type="button" onClick={resetAll} className="rounded-full border border-ink-line px-4 py-1.5 transition-colors hover:border-paper hover:text-paper">
            {t('admin.headings.resetAll')}
          </button>
        )}
      </div>
      {Object.entries(HEADING_SCHEMA).map(([section, fields]) => (
        <section key={section} className="flex flex-col gap-5 rounded-lg border border-ink-line bg-ink-soft p-4 md:p-6">
          <div>
            <h3 className="font-display text-xl uppercase tracking-wide">{t(`admin.headings.sections.${section}`)}</h3>
            <p className="mt-1 text-xs text-paper-dim">{t(`admin.headings.hints.${section}`)}</p>
          </div>
          {fields.map((field) => (
            <HeadingField key={field} section={section} field={field} />
          ))}
        </section>
      ))}
    </div>
  )
}

/**
 * One heading in both languages. Until edited it shows the built-in text; the first edit stores
 * both languages (so the other one is never left empty), and "Reset" goes back to the default.
 */
function HeadingField({ section, field }) {
  const { draft, update, errors } = useAdmin()
  const { t } = useI18n()
  const id = useId()
  const path = ['headings', section, field]
  const saved = getIn(draft, path)
  const fallback = defaultOf(section, field)
  const value = saved ?? fallback
  const customized = saved != null
  const label = section === 'nav' ? t(`admin.headings.navItems.${field}`) : t(`admin.headings.fields.${field}`)
  const multiline = LONG_FIELDS.has(field)

  const change = (code, text) => update(path, { ...value, [code]: text })
  const reset = () =>
    update(['headings', section], (fields) => {
      const next = { ...fields }
      delete next[field]
      return next
    })

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-paper-dim">
          {label}
          {customized && <span className="h-1.5 w-1.5 rounded-full bg-accent" title={t('admin.headings.edited')} />}
        </span>
        {customized && (
          <button type="button" onClick={reset} className="text-xs text-paper-dim underline-offset-4 hover:text-paper hover:underline">
            {t('admin.headings.reset')}
          </button>
        )}
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {['en', 'vi'].map((code) => {
          const error = errors[pathKey([...path, code])]
          const props = {
            id: `${id}-${code}`,
            'aria-label': `${label} (${code.toUpperCase()})`,
            value: value[code] ?? '',
            placeholder: fallback[code],
            onChange: (e) => change(code, e.target.value),
            className: `${inputBase} ${error ? 'border-accent' : 'border-ink-line'} ${customized ? '' : 'text-paper-dim'}`,
          }
          return (
            <div key={code} className="flex flex-col gap-1">
              <div className="relative">
                <span className="pointer-events-none absolute right-2 top-2 z-10 rounded bg-ink-line px-1.5 py-0.5 text-[10px] font-medium uppercase text-paper-dim">
                  {code}
                </span>
                {multiline ? <textarea rows={3} {...props} className={`${props.className} resize-y leading-relaxed`} /> : <input {...props} />}
              </div>
              {error && <p className="text-xs text-accent">{t(`admin.errors.${error}`)}</p>}
            </div>
          )
        })}
      </div>
    </div>
  )
}
