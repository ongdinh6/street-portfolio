import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../i18n/LanguageProvider'
import { translations } from '../i18n/translations'
import { ImageInput, LocalizedInput, TextInput } from './fields'
import { emptyText, fmt, getIn, pathKey, useAdmin } from './draft'
import {
  DEFAULT_OVERLAY,
  MAX_OVERLAY,
  absoluteUrl,
  overlayOf,
  canEncode,
  downloadText,
  downloadUrl,
  fileSlug,
  qrPng,
  qrSvg,
  renderCardPng,
  toVCard,
} from './businessCard'

const CARD_PATH = ['card']

function Section({ title, hint, children }) {
  return (
    <section className="flex flex-col gap-5 rounded-lg border border-ink-line bg-ink-soft p-4 md:p-6">
      {title && (
        <div>
          <h3 className="font-display text-xl uppercase tracking-wide">{title}</h3>
          {hint && <p className="mt-1 text-xs text-paper-dim">{hint}</p>}
        </div>
      )}
      {children}
    </section>
  )
}

const pillButton =
  'rounded-full border border-ink-line px-4 py-1.5 text-xs transition-colors hover:border-paper disabled:opacity-40 disabled:hover:border-ink-line'

function fromProfile(profile, card) {
  return {
    organization: '',
    website: '',
    signatureUrl: '',
    frontBackgroundUrl: '',
    backBackgroundUrl: '',
    backgroundOverlay: DEFAULT_OVERLAY,
    ...card,
    fullName: profile.name ?? '',
    title: { ...emptyText(), ...profile.role },
    phone: profile.phone ?? '',
    email: profile.email ?? '',
    address: { ...emptyText(), ...profile.location },
  }
}

function cssToken(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim()
}

/** Dashboard tab: edit the visiting card, preview both sides with a live vCard QR code, export it. */
export function BusinessCardEditor() {
  const { draft, update } = useAdmin()
  const { t, lang } = useI18n()
  const c = (k) => t(`admin.card.${k}`)
  const f = (k) => t(`admin.fields.${k}`)
  const card = draft.card

  if (!card) {
    return (
      <Section>
        <p className="text-sm text-paper-dim">{c('empty')}</p>
        <div>
          <button
            type="button"
            onClick={() => update(CARD_PATH, fromProfile(draft.profile, {}))}
            className="rounded-full bg-paper px-5 py-2 text-sm font-medium text-ink transition-colors hover:bg-accent hover:text-on-accent"
          >
            {c('create')}
          </button>
        </div>
      </Section>
    )
  }

  const fill = () => {
    if (window.confirm(c('fillConfirm'))) update(CARD_PATH, (current) => fromProfile(draft.profile, current))
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
      <div className="flex min-w-0 flex-col gap-6">
        <Section title={c('details')}>
          <div>
            <button type="button" onClick={fill} className={pillButton}>
              ↻ {c('fillFromProfile')}
            </button>
          </div>
          <TextInput path={['card', 'fullName']} label={f('fullName')} />
          <LocalizedInput path={['card', 'title']} label={f('cardTitle')} />
          <TextInput path={['card', 'organization']} label={f('organization')} />
          <div className="grid gap-5 md:grid-cols-2">
            <TextInput path={['card', 'phone']} label={f('phone')} type="tel" placeholder="+84 900 000 000" />
            <TextInput path={['card', 'email']} label={f('email')} type="email" />
          </div>
          <TextInput path={['card', 'website']} label={f('website')} type="url" placeholder="https://…" />
          <LocalizedInput path={['card', 'address']} label={f('address')} />
        </Section>

        <Section title={c('signature')} hint={c('signatureHint')}>
          <SignaturePad />
          <ImageInput path={['card', 'signatureUrl']} label={f('signatureImage')} aspect="aspect-[2/1]" />
          {card.signatureUrl && (
            <div>
              <button type="button" onClick={() => update(['card', 'signatureUrl'], '')} className={pillButton}>
                {c('removeSignature')}
              </button>
            </div>
          )}
        </Section>

        <Section title={c('background')} hint={c('backgroundHint')}>
          <div className="grid gap-5 md:grid-cols-2">
            {[
              ['frontBackgroundUrl', 'frontBackground'],
              ['backBackgroundUrl', 'backBackground'],
            ].map(([key, label]) => (
              <div key={key} className="flex flex-col gap-2">
                <ImageInput path={['card', key]} label={f(label)} aspect="aspect-[7/4]" />
                {card[key] && (
                  <div>
                    <button type="button" onClick={() => update(['card', key], '')} className={pillButton}>
                      {c('removeBackground')}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
          <OverlayInput path={['card', 'backgroundOverlay']} label={f('backgroundOverlay')} hint={c('overlayHint')} />
        </Section>
      </div>

      <div className="min-w-0">
        <div className="xl:sticky xl:top-24">
          <CardPreview card={card} initialLang={lang} />
        </div>
      </div>
    </div>
  )
}

/** Range slider for the veil laid over background images (0 = photo as is). */
function OverlayInput({ path, label, hint }) {
  const { draft, update, errors } = useAdmin()
  const { t } = useI18n()
  const value = overlayOf({ backgroundOverlay: getIn(draft, path) })
  const error = errors[pathKey(path)]
  return (
    <div className="flex flex-col gap-1.5">
      <label className="flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-paper-dim">
        <span>{label}</span>
        <span className="tabular-nums text-paper">{value}%</span>
      </label>
      <input
        type="range"
        min={0}
        max={MAX_OVERLAY}
        step={5}
        value={value}
        onChange={(e) => update(path, Number(e.target.value))}
        className="w-full accent-[var(--color-accent)]"
      />
      {error ? <p className="text-xs text-accent">{t(`admin.errors.${error}`)}</p> : <p className="text-xs text-paper-dim/70">{hint}</p>}
    </div>
  )
}

// ---------------------------------------------------------------- Preview

function CardPreview({ card, initialLang }) {
  const { t } = useI18n()
  const c = (k) => t(`admin.card.${k}`)
  const [cardLang, setCardLang] = useState(initialLang)
  const [qr, setQr] = useState({ svg: null, error: null })
  const [exporting, setExporting] = useState(false)
  const labels = translations[cardLang].admin.card
  const encodable = canEncode(card)
  const vcard = encodable ? toVCard(card, cardLang) : null

  useEffect(() => {
    if (!vcard) {
      setQr({ svg: null, error: null })
      return undefined
    }
    let cancelled = false
    const timer = setTimeout(() => {
      qrSvg(vcard)
        .then((svg) => !cancelled && setQr({ svg, error: null }))
        .catch(() => !cancelled && setQr({ svg: null, error: 'qrTooLong' }))
    }, 120)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [vcard])

  const base = `${fileSlug(card.fullName)}-${cardLang}`
  const ready = Boolean(qr.svg)

  const exportCard = async () => {
    setExporting(true)
    try {
      const colors = {
        card: cssToken('--color-card'),
        ink: cssToken('--color-card-ink'),
        muted: cssToken('--color-card-muted'),
        accent: cssToken('--color-accent'),
      }
      downloadUrl(await renderCardPng(card, cardLang, { colors, labels }), `${base}-card.png`)
    } catch (err) {
      window.alert(fmt(c('exportError'), { msg: err.message }))
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="flex flex-col gap-4 rounded-lg border border-ink-line bg-ink-soft p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-display text-xl uppercase tracking-wide">{c('preview')}</h3>
        <div className="flex items-center gap-1 rounded-full border border-ink-line p-1" role="group" aria-label={c('cardLang')}>
          {['en', 'vi'].map((code) => (
            <button
              key={code}
              type="button"
              aria-pressed={cardLang === code}
              onClick={() => setCardLang(code)}
              className={`rounded-full px-3 py-1 text-[11px] font-medium uppercase transition-colors ${
                cardLang === code ? 'bg-paper text-ink' : 'text-paper-dim hover:text-paper'
              }`}
            >
              {code}
            </button>
          ))}
        </div>
      </div>
      <p className="text-xs leading-relaxed text-paper-dim">{c('previewHint')}</p>

      <span className="text-[11px] uppercase tracking-[0.2em] text-paper-dim">{c('front')}</span>
      <CardFront card={card} lang={cardLang} />
      <span className="text-[11px] uppercase tracking-[0.2em] text-paper-dim">{c('back')}</span>
      <CardBack card={card} qrSvg={qr.svg} message={qr.error ? c(qr.error) : encodable ? null : c('qrEmpty')} scanLabel={labels.scan} />

      <div className="flex flex-col gap-2 border-t border-ink-line pt-4">
        <span className="text-[11px] uppercase tracking-[0.2em] text-paper-dim">{c('download')}</span>
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={!ready || exporting} onClick={exportCard} className={pillButton}>
            {exporting ? c('exporting') : `↓ ${c('downloadCard')}`}
          </button>
          <button type="button" disabled={!ready} onClick={async () => downloadUrl(await qrPng(vcard), `${base}-qr.png`)} className={pillButton}>
            ↓ {c('downloadQr')}
          </button>
          <button type="button" disabled={!ready} onClick={() => downloadText(qr.svg, `${base}-qr.svg`, 'image/svg+xml')} className={pillButton}>
            ↓ {c('downloadQrSvg')}
          </button>
          <button type="button" disabled={!ready} onClick={() => downloadText(vcard, `${base}.vcf`, 'text/vcard')} className={pillButton}>
            ↓ {c('downloadVcf')}
          </button>
        </div>
        <p className="text-xs text-paper-dim/80">{c('saveNote')}</p>
      </div>
    </div>
  )
}

/**
 * Standard 3.5 × 2 in card (names get top padding so uppercase Vietnamese diacritics are not
 * clipped); sizes use container units so the preview scales with its column. An optional
 * background image sits under a card-coloured veil of `overlay`% opacity.
 */
function CardFace({ children, background, overlay, className = '' }) {
  return (
    <div className="@container">
      <div className="relative aspect-[7/4] w-full overflow-hidden rounded-[3cqw] bg-card text-card-ink shadow-xl">
        {background && (
          <>
            <img src={background} alt="" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-card" style={{ opacity: overlay / 100 }} />
          </>
        )}
        <div className={`absolute inset-0 ${className}`}>{children}</div>
      </div>
    </div>
  )
}

function CardFront({ card, lang }) {
  const contacts = [card.phone, card.email, card.website, card.address?.[lang]].filter((v) => v && v.trim())
  return (
    <CardFace background={card.frontBackgroundUrl} overlay={overlayOf(card)} className="flex flex-col p-[6.5cqw]">
      <span className="block h-[0.8cqw] w-[5.5cqw] bg-accent" />
      <p className="mt-[2.5cqw] truncate pt-[0.3em] font-display text-[9cqw] uppercase leading-[1.1]">{card.fullName || '—'}</p>
      <p className="mt-[1.2cqw] truncate text-[2.9cqw] text-card-muted">{card.title?.[lang]}</p>
      {card.organization && <p className="truncate text-[2.5cqw] text-card-muted">{card.organization}</p>}
      <div className="mt-auto flex items-end justify-between gap-[3cqw]">
        <ul className="min-w-0 space-y-[0.6cqw] text-[2.5cqw] leading-tight">
          {contacts.map((line) => (
            <li key={line} className="truncate">
              {line}
            </li>
          ))}
        </ul>
        {card.signatureUrl && <img src={card.signatureUrl} alt="" className="max-h-[17cqw] max-w-[38cqw] shrink-0 object-contain" />}
      </div>
    </CardFace>
  )
}

function CardBack({ card, qrSvg: svg, message, scanLabel }) {
  return (
    <CardFace background={card.backBackgroundUrl} overlay={overlayOf(card)} className="flex items-center gap-[6cqw] p-[6.5cqw]">
      <div className="aspect-square h-full shrink-0 overflow-hidden rounded-[1cqw]">
        {svg ? (
          <img src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`} alt="QR" className="h-full w-full" />
        ) : (
          <div className="flex h-full w-full items-center justify-center border-[0.3cqw] border-dashed border-card-muted p-[3cqw] text-center text-[2.3cqw] text-card-muted">
            {message}
          </div>
        )}
      </div>
      <div className="min-w-0">
        <p className="truncate pt-[0.3em] font-display text-[6cqw] uppercase leading-[1.1]">{card.fullName || '—'}</p>
        <span className="mt-[2.5cqw] block h-[0.8cqw] w-[5.5cqw] bg-accent" />
        <p className="mt-[2.5cqw] text-[2.5cqw] text-card-muted">{scanLabel}</p>
        {card.website && <p className="mt-[1cqw] truncate text-[2.5cqw]">{absoluteUrl(card.website).replace(/^https?:\/\//, '').replace(/\/$/, '')}</p>}
      </div>
    </CardFace>
  )
}

// ---------------------------------------------------------------- Signature pad

/** Draw a signature with mouse, finger or stylus; it is trimmed, uploaded as a PNG and used on the card. */
function SignaturePad() {
  const { api, update } = useAdmin()
  const { t } = useI18n()
  const c = (k) => t(`admin.card.${k}`)
  const canvasRef = useRef(null)
  const drawing = useRef(null)
  const [hasInk, setHasInk] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ratio = window.devicePixelRatio || 1
    canvas.width = canvas.offsetWidth * ratio
    canvas.height = canvas.offsetHeight * ratio
    const ctx = canvas.getContext('2d')
    ctx.scale(ratio, ratio)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.lineWidth = 2.6
    ctx.strokeStyle = cssToken('--color-card-ink')
  }, [])

  const point = (e) => {
    const rect = canvasRef.current.getBoundingClientRect()
    return { x: e.clientX - rect.left, y: e.clientY - rect.top }
  }

  const down = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    const p = point(e)
    drawing.current = p
    const ctx = canvasRef.current.getContext('2d')
    ctx.beginPath()
    ctx.arc(p.x, p.y, 1.3, 0, Math.PI * 2)
    ctx.fillStyle = ctx.strokeStyle
    ctx.fill()
    setHasInk(true)
  }

  const move = (e) => {
    if (!drawing.current) return
    const p = point(e)
    const ctx = canvasRef.current.getContext('2d')
    ctx.beginPath()
    ctx.moveTo(drawing.current.x, drawing.current.y)
    ctx.lineTo(p.x, p.y)
    ctx.stroke()
    drawing.current = p
  }

  const up = () => {
    drawing.current = null
  }

  const clear = () => {
    const canvas = canvasRef.current
    canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height)
    setHasInk(false)
    setError(null)
  }

  const use = async () => {
    setSaving(true)
    setError(null)
    try {
      const blob = await trimmedPng(canvasRef.current)
      const { url } = await api.upload(new File([blob], 'signature.png', { type: 'image/png' }))
      update(['card', 'signatureUrl'], url)
      clear()
    } catch (err) {
      setError(`${t('admin.image.failed')}: ${err.message}`)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-[11px] uppercase tracking-[0.2em] text-paper-dim">{c('draw')}</span>
      <canvas
        ref={canvasRef}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        className="h-44 w-full cursor-crosshair touch-none rounded-md border border-ink-line bg-card"
        aria-label={c('draw')}
      />
      {error && <p className="text-xs text-accent">{error}</p>}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={clear} disabled={!hasInk || saving} className={pillButton}>
          {c('clear')}
        </button>
        <button
          type="button"
          onClick={use}
          disabled={!hasInk || saving}
          className="rounded-full bg-paper px-4 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-accent hover:text-on-accent disabled:opacity-40"
        >
          {saving ? c('saving') : c('useDrawing')}
        </button>
      </div>
    </div>
  )
}

/** Crops the canvas to the drawn strokes (plus a small margin) and encodes a transparent PNG. */
function trimmedPng(canvas) {
  const ctx = canvas.getContext('2d')
  const { width, height } = canvas
  const data = ctx.getImageData(0, 0, width, height).data
  let minX = width
  let minY = height
  let maxX = -1
  let maxY = -1
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] > 0) {
        if (x < minX) minX = x
        if (x > maxX) maxX = x
        if (y < minY) minY = y
        if (y > maxY) maxY = y
      }
    }
  }
  const out = document.createElement('canvas')
  if (maxX < 0) {
    out.width = width
    out.height = height
  } else {
    const margin = Math.round(8 * (window.devicePixelRatio || 1))
    minX = Math.max(0, minX - margin)
    minY = Math.max(0, minY - margin)
    maxX = Math.min(width - 1, maxX + margin)
    maxY = Math.min(height - 1, maxY + margin)
    out.width = maxX - minX + 1
    out.height = maxY - minY + 1
    out.getContext('2d').drawImage(canvas, minX, minY, out.width, out.height, 0, 0, out.width, out.height)
  }
  return new Promise((resolve, reject) => out.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG encoding failed'))), 'image/png'))
}
