import { createContext, useContext } from 'react'

/** { api, draft, update(path, valueOrFn), errors } for every dashboard field. */
export const AdminContext = createContext(null)

export function useAdmin() {
  const ctx = useContext(AdminContext)
  if (!ctx) throw new Error('useAdmin must be used inside the dashboard')
  return ctx
}

export function getIn(obj, path) {
  return path.reduce((node, key) => (node == null ? undefined : node[key]), obj)
}

/** Immutable set: returns a copy of `obj` with `value` at `path` (an array of keys / indices). */
export function setIn(obj, path, value) {
  if (path.length === 0) return value
  const [key, ...rest] = path
  const copy = Array.isArray(obj) ? [...obj] : { ...obj }
  copy[key] = setIn(obj?.[key] ?? (typeof rest[0] === 'number' ? [] : {}), rest, value)
  return copy
}

/** ['photos', 2, 'title', 'vi'] → 'photos[2].title.vi' (the backend's error-path format). */
export function pathKey(path) {
  return path.reduce((s, k) => (typeof k === 'number' ? `${s}[${k}]` : s ? `${s}.${k}` : k), '')
}

/** True if `key` is `prefix` itself or a field nested under it. */
export function isUnder(key, prefix) {
  if (!prefix) return true
  return key === prefix || key.startsWith(`${prefix}.`) || key.startsWith(`${prefix}[`)
}

export function countErrorsUnder(errors, prefix) {
  return Object.keys(errors).filter((k) => isUnder(k, prefix)).length
}

export function newId(prefix) {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
}

export const emptyText = () => ({ en: '', vi: '' })

/** "Chân dung đêm" → "chan-dung-dem" (category keys are URL-safe ASCII). */
export function slugify(value) {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+/, '')
    .slice(0, 40)
}

/** Guesses PORTRAIT / LANDSCAPE / SQUARE from an image's pixel size (null if it cannot load). */
export function detectOrientation(src) {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      const ratio = img.naturalWidth / img.naturalHeight
      resolve(ratio > 1.15 ? 'LANDSCAPE' : ratio < 0.87 ? 'PORTRAIT' : 'SQUARE')
    }
    img.onerror = () => resolve(null)
    img.src = src
  })
}

/** Minimal `{name}` interpolation for translated strings. */
export function fmt(template, values) {
  return Object.entries(values).reduce((s, [k, v]) => s.replaceAll(`{${k}}`, String(v)), template)
}
