import { useId, useRef, useState } from 'react'
import { useI18n } from '../i18n/LanguageProvider'
import { getIn, pathKey, useAdmin } from './draft'

const inputBase =
  'w-full rounded-md border bg-ink px-3 py-2 text-sm text-paper placeholder:text-paper-dim/50 outline-none transition-colors focus:border-paper'

function inputClass(error) {
  return `${inputBase} ${error ? 'border-accent' : 'border-ink-line'}`
}

function useFieldError(path) {
  const { errors } = useAdmin()
  const { t } = useI18n()
  const code = errors[pathKey(path)]
  return code ? t(`admin.errors.${code}`) : null
}

export function FieldShell({ label, hint, error, htmlFor, children, className = '' }) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label htmlFor={htmlFor} className="text-[11px] uppercase tracking-[0.2em] text-paper-dim">
          {label}
        </label>
      )}
      {children}
      {error ? <p className="text-xs text-accent">{error}</p> : hint ? <p className="text-xs text-paper-dim/70">{hint}</p> : null}
    </div>
  )
}

/** `onValueChange` replaces the default "write to `path`" behaviour (e.g. to cascade a rename). */
export function TextInput({ path, label, hint, multiline = false, rows = 3, type = 'text', placeholder, onValueChange, className }) {
  const { draft, update } = useAdmin()
  const id = useId()
  const error = useFieldError(path)
  const value = getIn(draft, path) ?? ''
  const onChange = (e) => (onValueChange ? onValueChange(e.target.value) : update(path, e.target.value))
  return (
    <FieldShell label={label} hint={hint} error={error} htmlFor={id} className={className}>
      {multiline ? (
        <textarea id={id} rows={rows} value={value} onChange={onChange} placeholder={placeholder} className={`${inputClass(error)} resize-y leading-relaxed`} />
      ) : (
        <input id={id} type={type} value={value} onChange={onChange} placeholder={placeholder} className={inputClass(error)} />
      )}
    </FieldShell>
  )
}

export function NumberInput({ path, label, min, max, className }) {
  const { draft, update } = useAdmin()
  const id = useId()
  const error = useFieldError(path)
  const value = getIn(draft, path)
  return (
    <FieldShell label={label} error={error} htmlFor={id} className={className}>
      <input
        id={id}
        type="number"
        min={min}
        max={max}
        value={value ?? ''}
        onChange={(e) => update(path, e.target.value === '' ? 0 : Number(e.target.value))}
        className={inputClass(error)}
      />
    </FieldShell>
  )
}

export function SelectInput({ path, label, options, className }) {
  const { draft, update } = useAdmin()
  const id = useId()
  const error = useFieldError(path)
  return (
    <FieldShell label={label} error={error} htmlFor={id} className={className}>
      <select id={id} value={getIn(draft, path) ?? ''} onChange={(e) => update(path, e.target.value)} className={inputClass(error)}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </FieldShell>
  )
}

/** English and Vietnamese side by side: both are required for anything visitors see. */
export function LocalizedInput({ path, label, multiline = false, rows = 3, className = '' }) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <span className="text-[11px] uppercase tracking-[0.2em] text-paper-dim">{label}</span>
      <div className="grid gap-3 md:grid-cols-2">
        {['en', 'vi'].map((code) => (
          <div key={code} className="relative">
            <span className="pointer-events-none absolute right-2 top-2 z-10 rounded bg-ink-line px-1.5 py-0.5 text-[10px] font-medium uppercase text-paper-dim">
              {code}
            </span>
            <TextInput path={[...path, code]} multiline={multiline} rows={rows} />
          </div>
        ))}
      </div>
    </div>
  )
}

/** Image URL with thumbnail and upload. `onUploaded(url, file)` lets callers react (e.g. detect orientation). */
export function ImageInput({ path, label, onUploaded, aspect = 'aspect-[4/3]', className = '' }) {
  const { draft, update, api } = useAdmin()
  const { t } = useI18n()
  const fileRef = useRef(null)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState(null)
  const fieldError = useFieldError(path)
  const value = getIn(draft, path) ?? ''

  const onFile = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploading(true)
    setUploadError(null)
    try {
      const { url } = await api.upload(file)
      update(path, url)
      onUploaded?.(url, file)
    } catch (err) {
      const code = err.problem?.errors?.file
      setUploadError(code ? t(`admin.errors.${code}`) : `${t('admin.image.failed')}: ${err.message}`)
    } finally {
      setUploading(false)
    }
  }

  const error = uploadError || fieldError
  return (
    <FieldShell label={label} error={error} className={className}>
      <div className="flex gap-3">
        <div className={`relative w-28 shrink-0 overflow-hidden rounded-md border border-ink-line bg-ink ${aspect}`}>
          {value ? (
            <img src={value} alt="" className="h-full w-full object-cover" />
          ) : (
            <span className="absolute inset-0 flex items-center justify-center text-[10px] uppercase tracking-widest text-paper-dim/60">
              {t('admin.image.none')}
            </span>
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <input
            value={value}
            onChange={(e) => update(path, e.target.value)}
            placeholder={t('admin.image.urlPlaceholder')}
            className={inputClass(error)}
          />
          <div>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="rounded-full border border-ink-line px-4 py-1.5 text-xs transition-colors hover:border-paper disabled:opacity-50"
            >
              {uploading ? t('admin.image.uploading') : t('admin.image.upload')}
            </button>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" className="hidden" onChange={onFile} />
          </div>
        </div>
      </div>
    </FieldShell>
  )
}
