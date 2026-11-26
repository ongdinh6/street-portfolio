---
name: add-landing-section
description: Add a new section to the landing page (e.g. Press, Exhibitions, Gear, Clients logos, FAQ) with scroll-triggered reveal animations and EN/VI support, wiring data through the BFF /landing endpoint when it is content. Use when the user wants a new block, section or page area on the landing page, or wants to change how a section animates on scroll.
---

# Add a landing section

## 1. Decide where its data lives
- **Static UI copy only** (headings, labels) → `frontend/src/i18n/translations.js`, both `en` and `vi`.
- **Content** (list items, images, bios) → backend, so it is localized server-side:
  1. Domain record in `content/domain/` using `LocalizedText` for text fields.
  2. Seed data in `ContentRepository` (both languages).
  3. DTO record in `content/dto/` with plain `String` fields.
  4. Mapping method in `ContentService` (`x.resolve(lang)`), and add the list to `LandingDto` + `ContentService.landing()`.
  5. Optionally a standalone `GET /api/v1/<name>` in `ContentController`.
  6. Extend `ContentServiceTest` / `ContentApiTest`.

## 2. Build the component — `frontend/src/components/sections/<Name>.jsx`

Compose the existing primitives instead of hand-writing motion code:

```jsx
import { useI18n } from '../../i18n/LanguageProvider'
import { SectionHeading } from './SectionHeading'
import { RevealGroup, RevealItem, Reveal } from '../motion/Reveal'

export function Press({ items }) {
  const { t } = useI18n()
  return (
    <section id="press" className="mx-auto max-w-7xl px-5 py-28 md:px-10 md:py-40">
      <SectionHeading eyebrow={t('press.eyebrow')} title={t('press.title')} />
      <RevealGroup className="mt-14 grid gap-4 md:grid-cols-3" stagger={0.12}>
        {items.map((p) => (
          <RevealItem key={p.id} className="rounded-sm border border-ink-line bg-ink-soft p-6">…</RevealItem>
        ))}
      </RevealGroup>
    </section>
  )
}
```

Primitive cheat-sheet (see `docs/FRONTEND.md`):
- `Reveal direction="up|left|right"` — single element fade/slide.
- `RevealGroup` + `RevealItem` — staggered lists (custom `variants` allowed on `RevealItem` / `motion.*` children).
- `SplitText` — word-by-word headline rise.
- `CountUp` — numbers; `ParallaxImage` — images that "develop" and drift.
- Scroll-linked effects: `useScroll({ target: ref, offset: ['start end', 'end start'] })` + `useTransform`.

Rules: `viewport once: true`; animate only transform/opacity/clip-path; ease `[0.22, 1, 0.36, 1]`; tokens `bg-ink`, `bg-ink-soft`, `border-ink-line`, `text-paper(-dim)`, `text-accent`, `text-film`, `font-display` (uppercase titles), `font-serif italic` (accents). Alternate `bg-ink` / `bg-ink-soft` between neighbouring sections.

## 3. Wire it up
- Render it in `frontend/src/App.jsx` in the desired order, passing `data.<field>`.
- If it should appear in the nav, add its id to `SECTIONS` in `components/layout/Navbar.jsx` and a `nav.<id>` key in both dictionaries. Renumber section eyebrows (`01 —`, `02 —`, …) if order changed.

## 4. Verify
- `node .claude/skills/i18n-sync/check-i18n.mjs` (key parity), `npm run build`, `./mvnw test`.
- Run the app (skill `run-dev`) and scroll to the section in both languages, desktop and ~390 px width. Check Vietnamese uppercase diacritics are not clipped.
