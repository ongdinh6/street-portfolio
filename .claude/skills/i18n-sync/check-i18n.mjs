#!/usr/bin/env node
// Verifies that frontend/src/i18n/translations.js has the same key structure for every language.
import { fileURLToPath, pathToFileURL } from 'node:url'
import path from 'node:path'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..')
const file = path.join(root, 'frontend/src/i18n/translations.js')
const { translations, SUPPORTED_LANGS } = await import(pathToFileURL(file).href)

function flatten(obj, prefix = '', out = new Map()) {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k
    if (Array.isArray(v)) out.set(key, `array(${v.length})`)
    else if (v && typeof v === 'object') flatten(v, key, out)
    else out.set(key, typeof v === 'string' && v.trim() === '' ? 'EMPTY' : 'string')
  }
  return out
}

const maps = Object.fromEntries(SUPPORTED_LANGS.map((l) => [l, flatten(translations[l] ?? {})]))
const allKeys = new Set(Object.values(maps).flatMap((m) => [...m.keys()]))
const problems = []

for (const key of [...allKeys].sort()) {
  const kinds = SUPPORTED_LANGS.map((l) => maps[l].get(key))
  SUPPORTED_LANGS.forEach((l, i) => {
    if (kinds[i] === undefined) problems.push(`missing  [${l}] ${key}`)
    else if (kinds[i] === 'EMPTY') problems.push(`empty    [${l}] ${key}`)
  })
  const defined = kinds.filter(Boolean)
  if (defined.length > 1 && new Set(defined.filter((k) => k !== 'EMPTY')).size > 1) {
    problems.push(`mismatch ${key}: ${SUPPORTED_LANGS.map((l, i) => `${l}=${kinds[i]}`).join(' ')}`)
  }
}

if (problems.length) {
  console.error(`i18n check failed (${problems.length}):\n  ` + problems.join('\n  '))
  process.exit(1)
}
console.log(`i18n OK — ${allKeys.size} keys × ${SUPPORTED_LANGS.length} languages (${SUPPORTED_LANGS.join(', ')})`)
