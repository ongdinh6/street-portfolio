import { useRef, useState } from 'react'
import { useI18n } from '../i18n/LanguageProvider'
import { Icon, SERVICE_ICONS } from '../components/Icon'
import { InlineList, ListEditor } from './ListEditor'
import { ImageInput, LocalizedInput, NumberInput, SelectInput, TextInput } from './fields'
import { detectOrientation, emptyText, fmt, newId, slugify, useAdmin } from './draft'

function Section({ title, children }) {
  return (
    <section className="flex flex-col gap-5 rounded-lg border border-ink-line bg-ink-soft p-4 md:p-6">
      {title && <h3 className="font-display text-xl uppercase tracking-wide">{title}</h3>}
      {children}
    </section>
  )
}

function Summary({ title, meta, thumb }) {
  const { t } = useI18n()
  return (
    <div className="flex min-w-0 items-center gap-3">
      {thumb !== undefined && (
        <div className="h-11 w-11 shrink-0 overflow-hidden rounded bg-ink">{thumb && <img src={thumb} alt="" className="h-full w-full object-cover" />}</div>
      )}
      <div className="min-w-0">
        <p className={`truncate text-sm ${title ? '' : 'italic text-paper-dim'}`}>{title || t('admin.list.untitled')}</p>
        {meta && <p className="truncate text-xs text-paper-dim">{meta}</p>}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- Profile

export function ProfileEditor() {
  const { t } = useI18n()
  const f = (k) => t(`admin.fields.${k}`)
  return (
    <div className="flex flex-col gap-6">
      <Section>
        <TextInput path={['profile', 'name']} label={f('name')} />
        <LocalizedInput path={['profile', 'role']} label={f('role')} />
        <LocalizedInput path={['profile', 'tagline']} label={f('tagline')} />
        <LocalizedInput path={['profile', 'bio']} label={f('bio')} multiline rows={7} />
        <LocalizedInput path={['profile', 'location']} label={f('location')} />
      </Section>

      <Section title={f('images')}>
        <div className="grid gap-5 md:grid-cols-2">
          <ImageInput path={['profile', 'heroImageUrl']} label={f('hero')} aspect="aspect-[3/2]" />
          <ImageInput path={['profile', 'avatarUrl']} label={f('avatar')} aspect="aspect-[4/5]" />
        </div>
      </Section>

      <Section title={f('contact')}>
        <div className="grid gap-5 md:grid-cols-2">
          <TextInput path={['profile', 'email']} label={f('email')} type="email" />
          <TextInput path={['profile', 'phone']} label={f('phone')} />
        </div>
        <span className="text-[11px] uppercase tracking-[0.2em] text-paper-dim">{f('socials')}</span>
        <InlineList
          path={['profile', 'socials']}
          addLabel={t('admin.profile.addSocial')}
          newItem={() => ({ label: '', url: 'https://' })}
          renderRow={(_, i, p) => (
            <div className="grid gap-3 md:grid-cols-[12rem_1fr]">
              <TextInput path={[...p, 'label']} placeholder={f('socialLabel')} />
              <TextInput path={[...p, 'url']} placeholder="https://…" />
            </div>
          )}
        />
      </Section>

      <Section title={f('stats')}>
        <InlineList
          path={['profile', 'stats']}
          addLabel={t('admin.profile.addStat')}
          newItem={() => ({ value: 0, suffix: '', label: emptyText() })}
          renderRow={(_, i, p) => (
            <div className="grid gap-3 rounded-md border border-ink-line p-3 md:grid-cols-[6rem_5rem_1fr]">
              <NumberInput path={[...p, 'value']} label={f('statValue')} min={0} />
              <TextInput path={[...p, 'suffix']} label={f('statSuffix')} placeholder="+" />
              <LocalizedInput path={[...p, 'label']} label={f('statLabel')} />
            </div>
          )}
        />
      </Section>
    </div>
  )
}

// ---------------------------------------------------------------- Categories

export function CategoriesEditor() {
  const { draft, update } = useAdmin()
  const { t, lang } = useI18n()
  const f = (k) => t(`admin.fields.${k}`)
  const countFor = (key) => draft.photos.filter((p) => p.category === key).length

  // Renaming a key also moves every photo that used the old key, so nothing is orphaned.
  const renameKey = (index, raw) => {
    const next = slugify(raw)
    update(
      [],
      (d) => {
        const old = d.categories[index].key
        return {
          ...d,
          categories: d.categories.map((c, i) => (i === index ? { ...c, key: next } : c)),
          photos: old ? d.photos.map((p) => (p.category === old ? { ...p, category: next } : p)) : d.photos,
        }
      },
      ['categories', index, 'key'],
    )
  }

  return (
    <ListEditor
      path={['categories']}
      addLabel={t('admin.categories.add')}
      newItem={() => ({ key: `category-${draft.categories.length + 1}`, label: emptyText() })}
      canRemove={(c) => {
        const n = countFor(c.key)
        return n === 0 ? true : fmt(t('admin.categories.inUse'), { n })
      }}
      renderSummary={(c) => <Summary title={c.label?.[lang] || c.label?.en} meta={`${c.key} · ${countFor(c.key)} ${t('admin.categories.photos')}`} />}
      renderItem={(c, i, p) => (
        <>
          <LocalizedInput path={[...p, 'label']} label={f('label')} />
          <TextInput
            path={[...p, 'key']}
            label={f('key')}
            hint={t('admin.categories.keyHint')}
            onValueChange={(v) => renameKey(i, v)}
            className="md:max-w-xs"
          />
        </>
      )}
    />
  )
}

// ---------------------------------------------------------------- Photos

export function PhotosEditor() {
  const { draft, update, api } = useAdmin()
  const { t, lang } = useI18n()
  const f = (k) => t(`admin.fields.${k}`)
  const [filter, setFilter] = useState('all')
  const [progress, setProgress] = useState(null)
  const fileRef = useRef(null)

  const categoryOptions = draft.categories.map((c) => ({ value: c.key, label: c.label?.[lang] || c.key }))
  const categoryLabel = (key) => categoryOptions.find((o) => o.value === key)?.label ?? key
  const orientationOptions = ['PORTRAIT', 'LANDSCAPE', 'SQUARE'].map((o) => ({ value: o, label: t(`admin.orientation.${o}`) }))
  const defaultCategory = () => (filter !== 'all' ? filter : draft.categories[0]?.key ?? '')

  const blankPhoto = (imageUrl = '', orientation = 'LANDSCAPE') => ({
    id: newId('p'),
    imageUrl,
    category: defaultCategory(),
    title: emptyText(),
    location: emptyText(),
    year: new Date().getFullYear(),
    camera: '',
    orientation,
  })

  const bulkUpload = async (e) => {
    const files = [...(e.target.files ?? [])]
    e.target.value = ''
    if (!files.length) return
    const failures = []
    for (let i = 0; i < files.length; i++) {
      setProgress({ done: i, total: files.length })
      const local = URL.createObjectURL(files[i])
      try {
        const orientation = (await detectOrientation(local)) ?? 'LANDSCAPE'
        const { url } = await api.upload(files[i])
        update(['photos'], (list) => [...list, blankPhoto(url, orientation)])
      } catch (err) {
        failures.push(`${files[i].name}: ${err.problem?.errors?.file ? t(`admin.errors.${err.problem.errors.file}`) : err.message}`)
      } finally {
        URL.revokeObjectURL(local)
      }
    }
    setProgress(null)
    if (failures.length) window.alert(`${t('admin.image.failed')}\n\n${failures.join('\n')}`)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="rounded-full border border-ink-line bg-ink px-4 py-2 text-sm">
          <option value="all">{t('admin.photos.filterAll')}</option>
          {categoryOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <span className="text-xs text-paper-dim">
          {draft.photos.length} {t('admin.categories.photos')}
          {filter !== 'all' && ` · ${t('admin.photos.reorderHint')}`}
        </span>
      </div>

      <ListEditor
        path={['photos']}
        addLabel={t('admin.photos.add')}
        newItem={() => blankPhoto()}
        visible={filter === 'all' ? undefined : (p) => p.category === filter}
        renderSummary={(p) => <Summary thumb={p.imageUrl || null} title={p.title?.[lang] || p.title?.en} meta={`${categoryLabel(p.category)} · ${p.year}`} />}
        extraActions={
          <>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={Boolean(progress)}
              className="rounded-full bg-paper px-5 py-2 text-sm font-medium text-ink transition-colors hover:bg-accent hover:text-on-accent disabled:opacity-60"
            >
              {progress ? fmt(t('admin.photos.bulkProgress'), { done: progress.done + 1, total: progress.total }) : `↑ ${t('admin.photos.bulk')}`}
            </button>
            <input ref={fileRef} type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif,image/avif" className="hidden" onChange={bulkUpload} />
          </>
        }
        renderItem={(photo, i, p) => (
          <>
            <ImageInput
              path={[...p, 'imageUrl']}
              label={f('image')}
              onUploaded={async (url) => {
                const o = await detectOrientation(url)
                if (o) update([...p, 'orientation'], o)
              }}
            />
            <div className="grid gap-4 md:grid-cols-4">
              <SelectInput path={[...p, 'category']} label={f('category')} options={categoryOptions} />
              <SelectInput path={[...p, 'orientation']} label={f('orientation')} options={orientationOptions} />
              <NumberInput path={[...p, 'year']} label={f('year')} min={1900} max={2100} />
              <TextInput path={[...p, 'camera']} label={f('camera')} placeholder="Leica Q2" />
            </div>
            <LocalizedInput path={[...p, 'title']} label={f('title')} />
            <LocalizedInput path={[...p, 'location']} label={f('location')} />
          </>
        )}
      />
    </div>
  )
}

// ---------------------------------------------------------------- Events

export function EventsEditor() {
  const { t, lang } = useI18n()
  const f = (k) => t(`admin.fields.${k}`)
  return (
    <ListEditor
      path={['events']}
      addLabel={t('admin.events.add')}
      newItem={() => ({
        id: newId('e'),
        year: String(new Date().getFullYear()),
        title: emptyText(),
        client: emptyText(),
        role: emptyText(),
        summary: emptyText(),
        highlights: [],
        coverUrl: '',
      })}
      renderSummary={(e) => <Summary thumb={e.coverUrl || null} title={e.title?.[lang] || e.title?.en} meta={`${e.year} · ${e.client?.[lang] || ''}`} />}
      renderItem={(e, i, p) => (
        <>
          <div className="grid gap-4 md:grid-cols-[8rem_1fr]">
            <TextInput path={[...p, 'year']} label={f('year')} />
            <LocalizedInput path={[...p, 'title']} label={f('title')} />
          </div>
          <LocalizedInput path={[...p, 'client']} label={f('client')} />
          <LocalizedInput path={[...p, 'role']} label={f('eventRole')} />
          <LocalizedInput path={[...p, 'summary']} label={f('summary')} multiline />
          <div className="flex flex-col gap-2">
            <span className="text-[11px] uppercase tracking-[0.2em] text-paper-dim">{f('highlights')}</span>
            <InlineList
              path={[...p, 'highlights']}
              addLabel={t('admin.events.addHighlight')}
              newItem={emptyText}
              renderRow={(_, k, hp) => <LocalizedInput path={hp} label={`#${k + 1}`} />}
            />
          </div>
          <ImageInput path={[...p, 'coverUrl']} label={f('cover')} aspect="aspect-[3/2]" />
        </>
      )}
    />
  )
}

// ---------------------------------------------------------------- Services

export function ServicesEditor() {
  const { draft, update } = useAdmin()
  const { t, lang } = useI18n()
  const f = (k) => t(`admin.fields.${k}`)
  return (
    <ListEditor
      path={['services']}
      addLabel={t('admin.services.add')}
      newItem={() => ({ id: newId('s'), icon: 'camera', title: emptyText(), description: emptyText() })}
      renderSummary={(s) => (
        <div className="flex items-center gap-3">
          <Icon name={s.icon} className="h-5 w-5 text-film" />
          <Summary title={s.title?.[lang] || s.title?.en} />
        </div>
      )}
      renderItem={(s, i, p) => (
        <>
          <div className="flex flex-col gap-1.5">
            <span className="text-[11px] uppercase tracking-[0.2em] text-paper-dim">{f('icon')}</span>
            <div className="flex flex-wrap gap-2">
              {SERVICE_ICONS.map((name) => (
                <button
                  type="button"
                  key={name}
                  title={name}
                  aria-pressed={draft.services[i]?.icon === name}
                  onClick={() => update([...p, 'icon'], name)}
                  className={`flex h-11 w-11 items-center justify-center rounded-md border transition-colors ${
                    s.icon === name ? 'border-paper bg-paper text-ink' : 'border-ink-line text-paper-dim hover:text-paper'
                  }`}
                >
                  <Icon name={name} />
                </button>
              ))}
            </div>
          </div>
          <LocalizedInput path={[...p, 'title']} label={f('title')} />
          <LocalizedInput path={[...p, 'description']} label={f('description')} multiline />
        </>
      )}
    />
  )
}

// ---------------------------------------------------------------- Testimonials

export function TestimonialsEditor() {
  const { t, lang } = useI18n()
  const f = (k) => t(`admin.fields.${k}`)
  return (
    <ListEditor
      path={['testimonials']}
      addLabel={t('admin.testimonials.add')}
      newItem={() => ({ author: '', company: emptyText(), quote: emptyText() })}
      renderSummary={(x) => <Summary title={x.author} meta={x.company?.[lang]} />}
      renderItem={(x, i, p) => (
        <>
          <TextInput path={[...p, 'author']} label={f('author')} className="md:max-w-sm" />
          <LocalizedInput path={[...p, 'company']} label={f('company')} />
          <LocalizedInput path={[...p, 'quote']} label={f('quote')} multiline />
        </>
      )}
    />
  )
}
