import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useI18n } from '../../i18n/LanguageProvider'
import { useHeading } from '../../hooks/useHeading'
import { api } from '../../api/client'
import { SectionHeading } from './SectionHeading'
import { Reveal, RevealGroup, RevealItem } from '../motion/Reveal'
import { Icon } from '../Icon'

const EMPTY = { name: '', email: '', projectType: 'event', message: '' }

export function Contact({ profile }) {
  const { t } = useI18n()
  const h = useHeading()
  const [form, setForm] = useState(EMPTY)
  const [status, setStatus] = useState('idle') // idle | sending | success | error
  const [errors, setErrors] = useState({})

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    setStatus('sending')
    setErrors({})
    try {
      await api.sendContact(form)
      setStatus('success')
      setForm(EMPTY)
    } catch (err) {
      setErrors(err.problem?.errors ?? {})
      setStatus('error')
    }
  }

  const field = 'w-full border-b border-ink-line bg-transparent py-3 text-paper outline-none transition-colors placeholder:text-paper-dim/60 focus:border-accent'
  const types = t('contact.types')

  return (
    <section id="contact" className="mx-auto max-w-7xl px-5 py-28 md:px-10 md:py-40">
      <div className="grid gap-16 md:grid-cols-2">
        <div>
          <SectionHeading eyebrow={h('contact.eyebrow')} title={h('contact.title')} accent={h('contact.titleAccent')} />
          <Reveal delay={0.2} className="mt-10 space-y-3">
            <a href={`mailto:${profile.email}`} className="group flex items-center gap-3 text-xl md:text-2xl">
              {profile.email}
              <Icon name="arrow" className="h-5 w-5 -rotate-45 transition-transform group-hover:rotate-0" />
            </a>
            <p className="text-paper-dim">{profile.phone}</p>
            <div className="flex gap-5 pt-4">
              {profile.socials.map((s) => (
                <a key={s.label} href={s.url} target="_blank" rel="noreferrer" className="text-sm text-paper-dim underline-offset-4 hover:text-paper hover:underline">
                  {s.label}
                </a>
              ))}
            </div>
          </Reveal>
        </div>

        <RevealGroup as="form" onSubmit={submit} noValidate className="space-y-8" stagger={0.1}>
          <RevealItem>
            <input className={field} placeholder={t('contact.name')} value={form.name} onChange={update('name')} aria-invalid={!!errors.name} required maxLength={80} />
            {errors.name && <p className="mt-1 text-xs text-accent">{errors.name}</p>}
          </RevealItem>
          <RevealItem>
            <input className={field} type="email" placeholder={t('contact.email')} value={form.email} onChange={update('email')} aria-invalid={!!errors.email} required maxLength={120} />
            {errors.email && <p className="mt-1 text-xs text-accent">{errors.email}</p>}
          </RevealItem>
          <RevealItem>
            <label className="mb-1 block text-xs uppercase tracking-[0.2em] text-paper-dim">{t('contact.type')}</label>
            <select className={`${field} cursor-pointer`} value={form.projectType} onChange={update('projectType')}>
              {Object.entries(types).map(([key, label]) => (
                <option key={key} value={key} className="bg-ink">
                  {label}
                </option>
              ))}
            </select>
          </RevealItem>
          <RevealItem>
            <textarea className={`${field} min-h-32 resize-y`} placeholder={t('contact.message')} value={form.message} onChange={update('message')} aria-invalid={!!errors.message} required maxLength={2000} />
            {errors.message && <p className="mt-1 text-xs text-accent">{errors.message}</p>}
          </RevealItem>
          <RevealItem className="flex flex-wrap items-center gap-6">
            <motion.button
              type="submit"
              disabled={status === 'sending'}
              whileTap={{ scale: 0.97 }}
              className="group flex items-center gap-3 rounded-full bg-accent px-8 py-4 text-sm font-medium text-on-accent transition-colors hover:bg-paper hover:text-ink disabled:opacity-60"
            >
              {status === 'sending' ? t('contact.sending') : t('contact.send')}
              <Icon name="arrow" className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </motion.button>
            <AnimatePresence mode="wait">
              {(status === 'success' || status === 'error') && (
                <motion.p
                  key={status}
                  role="status"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className={`text-sm ${status === 'success' ? 'text-film' : 'text-accent'}`}
                >
                  {t(`contact.${status}`)}
                </motion.p>
              )}
            </AnimatePresence>
          </RevealItem>
        </RevealGroup>
      </div>
    </section>
  )
}
