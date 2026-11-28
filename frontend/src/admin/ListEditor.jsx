import { useState } from 'react'
import { useI18n } from '../i18n/LanguageProvider'
import { countErrorsUnder, getIn, pathKey, useAdmin } from './draft'

function IconButton({ label, onClick, disabled, children }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className="flex h-8 w-8 items-center justify-center rounded-full text-paper-dim transition-colors hover:bg-ink-line hover:text-paper disabled:pointer-events-none disabled:opacity-30"
    >
      {children}
    </button>
  )
}

/**
 * Collapsible, reorderable list of items at `path`. Items are addressed by index, which is also the
 * backend's error-path format, so error badges line up with the right card.
 *
 * - `renderSummary(item, index)` → header content
 * - `renderItem(item, index, itemPath)` → editor body
 * - `canRemove(item)` → `true` or a message explaining why not
 * - `visible(item)` → filter; reordering is disabled while filtering
 */
export function ListEditor({ path, newItem, addLabel, renderSummary, renderItem, canRemove, visible, defaultOpen = false, extraActions }) {
  const { draft, update, errors } = useAdmin()
  const { t } = useI18n()
  const items = getIn(draft, path) ?? []
  const [open, setOpen] = useState(() => new Set(defaultOpen ? items.map((_, i) => i) : []))
  const filtering = Boolean(visible)

  const toggle = (i) =>
    setOpen((s) => {
      const next = new Set(s)
      next.has(i) ? next.delete(i) : next.add(i)
      return next
    })

  const move = (i, dir) => {
    const j = i + dir
    update(path, (list) => {
      const next = [...list]
      ;[next[i], next[j]] = [next[j], next[i]]
      return next
    })
    setOpen((s) => {
      const next = new Set([...s].map((k) => (k === i ? j : k === j ? i : k)))
      return next
    })
  }

  const remove = (i) => {
    const allowed = canRemove ? canRemove(items[i]) : true
    if (allowed !== true) {
      window.alert(allowed)
      return
    }
    if (!window.confirm(t('admin.list.confirmRemove'))) return
    update(path, (list) => list.filter((_, k) => k !== i))
    setOpen((s) => new Set([...s].filter((k) => k !== i).map((k) => (k > i ? k - 1 : k))))
  }

  const add = () => {
    update(path, (list = []) => [...list, newItem()])
    setOpen((s) => new Set(s).add(items.length))
  }

  return (
    <div className="flex flex-col gap-3">
      {items.length === 0 && <p className="rounded-md border border-dashed border-ink-line p-6 text-center text-sm text-paper-dim">{t('admin.list.empty')}</p>}

      {items.map((item, i) => {
        if (visible && !visible(item)) return null
        const itemPath = [...path, i]
        const errorCount = countErrorsUnder(errors, pathKey(itemPath))
        const isOpen = open.has(i)
        return (
          <div key={i} className={`rounded-lg border bg-ink-soft ${errorCount ? 'border-accent/60' : 'border-ink-line'}`}>
            <div className="flex items-center gap-2 p-2 pl-3">
              <button type="button" onClick={() => toggle(i)} aria-expanded={isOpen} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                <span className={`text-paper-dim transition-transform ${isOpen ? 'rotate-90' : ''}`} aria-hidden>
                  ›
                </span>
                <div className="min-w-0 flex-1">{renderSummary(item, i)}</div>
                {errorCount > 0 && <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-medium text-on-accent">{errorCount}</span>}
              </button>
              <IconButton label={t('admin.list.moveUp')} onClick={() => move(i, -1)} disabled={filtering || i === 0}>
                ↑
              </IconButton>
              <IconButton label={t('admin.list.moveDown')} onClick={() => move(i, 1)} disabled={filtering || i === items.length - 1}>
                ↓
              </IconButton>
              <IconButton label={t('admin.list.remove')} onClick={() => remove(i)}>
                ✕
              </IconButton>
            </div>
            {isOpen && <div className="flex flex-col gap-5 border-t border-ink-line p-4 md:p-5">{renderItem(item, i, itemPath)}</div>}
          </div>
        )
      })}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={add}
          className="rounded-full border border-dashed border-paper-dim/60 px-5 py-2 text-sm text-paper-dim transition-colors hover:border-paper hover:text-paper"
        >
          + {addLabel}
        </button>
        {extraActions}
      </div>
    </div>
  )
}

/** Compact inline rows (socials, stats, highlights): no collapsing, just a remove button per row. */
export function InlineList({ path, newItem, addLabel, renderRow }) {
  const { draft, update } = useAdmin()
  const { t } = useI18n()
  const items = getIn(draft, path) ?? []
  return (
    <div className="flex flex-col gap-3">
      {items.map((item, i) => (
        <div key={i} className="flex items-start gap-2">
          <div className="min-w-0 flex-1">{renderRow(item, i, [...path, i])}</div>
          <IconButton label={t('admin.list.remove')} onClick={() => update(path, (list) => list.filter((_, k) => k !== i))}>
            ✕
          </IconButton>
        </div>
      ))}
      <div>
        <button
          type="button"
          onClick={() => update(path, (list = []) => [...list, newItem()])}
          className="rounded-full border border-dashed border-paper-dim/60 px-4 py-1.5 text-xs text-paper-dim transition-colors hover:border-paper hover:text-paper"
        >
          + {addLabel}
        </button>
      </div>
    </div>
  )
}
