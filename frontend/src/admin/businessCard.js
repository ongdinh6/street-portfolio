import QRCode from 'qrcode'

/** vCard 3.0 text escaping: backslash, comma, semicolon and newlines. */
function esc(value) {
  return String(value ?? '')
    .trim()
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;')
}

const has = (v) => typeof v === 'string' && v.trim() !== ''

export const DEFAULT_OVERLAY = 60
export const MAX_OVERLAY = 90

/** Background veil opacity in % (cards saved before backgrounds existed get the default). */
export function overlayOf(card) {
  const v = card?.backgroundOverlay
  return typeof v === 'number' && Number.isFinite(v) ? Math.min(MAX_OVERLAY, Math.max(0, v)) : DEFAULT_OVERLAY
}

/** Absolute URL for a same-origin path such as /uploads/x.png (QR codes and exports need full URLs). */
export function absoluteUrl(url) {
  if (!has(url)) return ''
  try {
    return new URL(url, window.location.origin).href
  } catch {
    return url
  }
}

/** True once the card holds enough to be worth encoding: a name and a phone or email. */
export function canEncode(card) {
  return Boolean(card && has(card.fullName) && (has(card.phone) || has(card.email)))
}

/**
 * The card as a vCard 3.0 contact in `lang` (title and address are bilingual). Phones import it
 * straight from the QR code. The signature is an image, so it is printed on the card, not encoded.
 */
export function toVCard(card, lang) {
  const title = card.title?.[lang] || card.title?.en
  const address = card.address?.[lang] || card.address?.en
  const lines = ['BEGIN:VCARD', 'VERSION:3.0', `N:;${esc(card.fullName)};;;`, `FN:${esc(card.fullName)}`]
  if (has(card.organization)) lines.push(`ORG:${esc(card.organization)}`)
  if (has(title)) lines.push(`TITLE:${esc(title)}`)
  if (has(card.phone)) lines.push(`TEL;TYPE=CELL:${esc(card.phone)}`)
  if (has(card.email)) lines.push(`EMAIL;TYPE=INTERNET:${esc(card.email)}`)
  if (has(card.website)) lines.push(`URL:${esc(card.website)}`)
  if (has(address)) lines.push(`ADR;TYPE=WORK:;;${esc(address)};;;;`)
  lines.push('END:VCARD')
  return lines.join('\r\n')
}

// Black on white with a quiet zone scans most reliably, whatever theme the dashboard uses.
const QR_OPTIONS = { errorCorrectionLevel: 'M', margin: 2, color: { dark: '#000000', light: '#ffffff' } }

export const qrSvg = (text) => QRCode.toString(text, { ...QR_OPTIONS, type: 'svg' })
export const qrPng = (text, width = 1024) => QRCode.toDataURL(text, { ...QR_OPTIONS, width })

export function downloadUrl(href, filename) {
  const a = document.createElement('a')
  a.href = href
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
}

export function downloadText(text, filename, type) {
  const url = URL.createObjectURL(new Blob([text], { type }))
  downloadUrl(url, filename)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** "Quốc Bảo" → "quoc-bao" for download file names. */
export function fileSlug(name) {
  const slug = String(name ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return slug || 'business-card'
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error(`cannot load ${src}`))
    img.src = src
  })
}

/** Shrinks the font until `text` fits `maxWidth`, then draws it. */
function fitText(ctx, text, x, y, maxWidth, size, font) {
  let s = size
  ctx.font = `${s}px ${font}`
  while (s > 10 && ctx.measureText(text).width > maxWidth) {
    s -= 2
    ctx.font = `${s}px ${font}`
  }
  ctx.fillText(text, x, y)
}

/**
 * Renders both sides of the card (front above back) to a PNG data URL at print resolution:
 * 3.5 × 2 in at 300 dpi per side. `colors` comes from the card's CSS tokens so the export
 * matches the preview; `labels` are in the card's language.
 */
export async function renderCardPng(card, lang, { colors, labels }) {
  await document.fonts?.ready
  const W = 1050
  const H = 600
  const GAP = 40
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H * 2 + GAP
  const ctx = canvas.getContext('2d')
  const display = '"Anton", "Be Vietnam Pro", sans-serif'
  const sans = '"Be Vietnam Pro", system-ui, sans-serif'
  const pad = 70

  const overlay = overlayOf(card) / 100
  const side = async (top, background) => {
    ctx.save()
    ctx.beginPath()
    ctx.roundRect(0, top, W, H, 28)
    ctx.clip()
    ctx.fillStyle = colors.card
    ctx.fillRect(0, top, W, H)
    if (has(background)) {
      try {
        const img = await loadImage(absoluteUrl(background))
        // object-fit: cover
        const scale = Math.max(W / img.naturalWidth, H / img.naturalHeight)
        const w = img.naturalWidth * scale
        const h = img.naturalHeight * scale
        ctx.drawImage(img, (W - w) / 2, top + (H - h) / 2, w, h)
        ctx.globalAlpha = overlay
        ctx.fillRect(0, top, W, H)
      } catch {
        /* an external image without CORS headers cannot be exported; keep the plain card colour */
      }
    }
    ctx.restore()
  }

  // ---- front
  await side(0, card.frontBackgroundUrl)
  ctx.fillStyle = colors.accent
  ctx.fillRect(pad, 70, 56, 8)
  ctx.fillStyle = colors.ink
  ctx.textBaseline = 'alphabetic'
  fitText(ctx, (card.fullName || '').toUpperCase(), pad, 190, W - pad * 2, 96, display)
  ctx.fillStyle = colors.muted
  fitText(ctx, card.title?.[lang] || '', pad, 240, W - pad * 2, 30, sans)
  if (card.organization) fitText(ctx, card.organization, pad, 282, W - pad * 2, 26, sans)

  ctx.fillStyle = colors.ink
  const contacts = [card.phone, card.email, card.website, card.address?.[lang]].filter((v) => v && v.trim())
  contacts.forEach((line, i) => fitText(ctx, line, pad, H - pad - (contacts.length - 1 - i) * 38, W / 2 - pad, 26, sans))

  if (card.signatureUrl) {
    try {
      const img = await loadImage(absoluteUrl(card.signatureUrl))
      const boxW = 380
      const boxH = 170
      const scale = Math.min(boxW / img.naturalWidth, boxH / img.naturalHeight)
      const w = img.naturalWidth * scale
      const h = img.naturalHeight * scale
      ctx.drawImage(img, W - pad - w, H - pad - h, w, h)
    } catch {
      /* an external image without CORS headers cannot be exported; the card still renders */
    }
  }

  // ---- back
  const top = H + GAP
  await side(top, card.backBackgroundUrl)
  const qrSize = 400
  if (canEncode(card)) {
    const qr = await loadImage(await qrPng(toVCard(card, lang), qrSize))
    ctx.drawImage(qr, pad, top + (H - qrSize) / 2, qrSize, qrSize)
  }
  const textX = pad + qrSize + 60
  const textW = W - textX - pad
  ctx.fillStyle = colors.ink
  fitText(ctx, (card.fullName || '').toUpperCase(), textX, top + 270, textW, 64, display)
  ctx.fillStyle = colors.accent
  ctx.fillRect(textX, top + 300, 56, 8)
  ctx.fillStyle = colors.muted
  fitText(ctx, labels.scan, textX, top + 360, textW, 26, sans)

  return canvas.toDataURL('image/png')
}
