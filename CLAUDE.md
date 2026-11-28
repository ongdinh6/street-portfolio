# CLAUDE.md

Bilingual (EN/VI) portfolio for a street photographer who previously freelanced in media & event production.
Monolith **BFF**: Spring Boot 4 (Java 21) in `backend/` serves `/api/v1/*` and the built React SPA from `frontend/`.

## Commands

| Task | Command (from repo root) |
|---|---|
| Backend dev (:8080) | `cd backend && ./mvnw spring-boot:run` (Windows: `.\mvnw.cmd`) |
| Frontend dev (:5173, proxies /api) | `cd frontend && npm run dev` |
| Backend tests | `cd backend && ./mvnw test` |
| Frontend build check | `cd frontend && npm run build` |
| Single deployable jar | `cd backend && ./mvnw -Pfullstack package` |
| i18n key parity check | `node .claude/skills/i18n-sync/check-i18n.mjs` |

## Layout

- `backend/src/main/java/com/streetlens/portfolio/`
  - `content/` controller → service → repository; `domain/` holds `LocalizedText` (en, vi) records; `dto/` holds language-resolved records. Domain objects never leave the service layer, except the bilingual `PortfolioContent` document exchanged by the authenticated admin API.
  - Persistence is JDBC (`JdbcClient`) + Flyway (`src/main/resources/db/migration`). PostgreSQL in production via `DATABASE_URL` (Render style `postgresql://…`, converted by `common/DatabaseUrlEnvironmentPostProcessor`); H2 in PostgreSQL mode when unset (dev file DB in `<portfolio.data-dir>`, in-memory in tests). Migrations must run on both. Never edit an applied migration — add `V<n>__*.sql`.
  - `content/ContentRepository` stores the document as JSON rows in `content_revision` (highest version is live, cached in memory, last 50 kept; seeded from `DefaultContent`, imports a legacy `content.json` once). Categories are data (`PhotoCategory(key, label)`); photos reference them by key.
  - `admin/` dashboard API `/api/v1/admin/*` (bearer `ADMIN_PASSWORD` via `AdminAuthInterceptor`): read, draft preview, versioned save, image upload (`uploaded_image` table, served by `UploadController` at `/uploads/**`), contact messages. `ContentValidator` enforces EN+VI for every visitor-facing string.
  - `contact/` validated POST form, stored in `contact_message`.
  - `common/` `Lang`, `LocalizedText`, `GlobalExceptionHandler` (extends `ResponseEntityExceptionHandler`, returns RFC 9457 ProblemDetail).
  - `web/SpaForwardController` serves `index.html` for `/` and extension-less non-API paths, with `<title>`/description/Open Graph filled from the saved profile (`SocialMeta`) for link previews.
- `frontend/src/`
  - `components/motion/` scroll-animation primitives (`Reveal`, `RevealGroup/RevealItem`, `SplitText`, `CountUp`, `ParallaxImage`). Build new sections from these.
  - `components/sections/` one file per landing section; `components/layout/` chrome.
  - `i18n/translations.js` static UI strings; `i18n/LanguageProvider.jsx` exposes `useI18n()` → `{ lang, setLang, t }`.
  - `hooks/useLandingData.js` fetches `/api/v1/landing?lang=` once per language; `hooks/usePreviewData.js` feeds draft data into `/?preview` (the dashboard's iframe).
  - `admin/` lazy-loaded dashboard at `/admin` (`AdminApp`, `editors.jsx`, `fields.jsx` fields bound to the draft by path).
- `docs/` architecture (Mermaid + `architecture.svg`), API, frontend, development guides.

## Rules

- **Every user-visible string exists in both languages.** Content → `LocalizedText` in the content document (edited at `/admin`; seed in `DefaultContent`). A new content field needs a `ContentValidator` rule and a dashboard field. UI chrome → both `translations.en` and `translations.vi`.
- Language resolution order on the backend: `?lang` › `Accept-Language` › `en`. Don't add per-endpoint variations.
- The landing page uses the single `/landing` aggregate. Add new landing data to `LandingDto`, not as an extra request.
- Animations: `once: true`, animate only transform/opacity/clip-path, ease `[0.22, 1, 0.36, 1]`. Respect reduced motion (global `MotionConfig`).
- `SplitText` splits by **word** and pads its mask (`pt-[0.25em] -mt-[0.25em]`) so Vietnamese uppercase diacritics are not clipped. Keep both.
- Themes: dark = `@theme` values, light = overrides under `:root[data-theme="light"]` (`theme/ThemeProvider.jsx`). Use tokens only, never raw colors; text on `bg-accent` uses `text-on-accent`.
- Tailwind v4: tokens live in `@theme` in `src/index.css` (`ink`, `paper`, `accent`, `film`, `font-display`…). No `tailwind.config.js`.
- Spring Boot 4 uses Jackson 3 — avoid importing `com.fasterxml.jackson.databind` directly.
- Add or adjust tests in `backend/src/test` when changing API behaviour (`ContentApiTest` uses MockMvc via `webAppContextSetup`).

## Skills

See `.claude/skills/`: `run-dev`, `add-portfolio-content`, `add-landing-section`, `i18n-sync`, `build-release`.
