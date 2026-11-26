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
  - `content/` controller → service → repository; `domain/` holds `LocalizedText` (en, vi) records; `dto/` holds language-resolved records. Domain objects never leave the service layer.
  - `contact/` validated POST form, in-memory inbox.
  - `common/` `Lang`, `LocalizedText`, `GlobalExceptionHandler` (extends `ResponseEntityExceptionHandler`, returns RFC 9457 ProblemDetail).
  - `web/SpaForwardController` forwards extension-less non-API paths to `index.html`.
- `frontend/src/`
  - `components/motion/` scroll-animation primitives (`Reveal`, `RevealGroup/RevealItem`, `SplitText`, `CountUp`, `ParallaxImage`). Build new sections from these.
  - `components/sections/` one file per landing section; `components/layout/` chrome.
  - `i18n/translations.js` static UI strings; `i18n/LanguageProvider.jsx` exposes `useI18n()` → `{ lang, setLang, t }`.
  - `hooks/useLandingData.js` fetches `/api/v1/landing?lang=` once per language.
- `docs/` architecture (Mermaid + `architecture.svg`), API, frontend, development guides.

## Rules

- **Every user-visible string exists in both languages.** Content → `LocalizedText.of(en, vi)` in `ContentRepository`. UI chrome → both `translations.en` and `translations.vi`.
- Language resolution order on the backend: `?lang` › `Accept-Language` › `en`. Don't add per-endpoint variations.
- The landing page uses the single `/landing` aggregate. Add new landing data to `LandingDto`, not as an extra request.
- Animations: `once: true`, animate only transform/opacity/clip-path, ease `[0.22, 1, 0.36, 1]`. Respect reduced motion (global `MotionConfig`).
- `SplitText` splits by **word** and pads its mask (`pt-[0.25em] -mt-[0.25em]`) so Vietnamese uppercase diacritics are not clipped. Keep both.
- Tailwind v4: tokens live in `@theme` in `src/index.css` (`ink`, `paper`, `accent`, `film`, `font-display`…). No `tailwind.config.js`.
- Spring Boot 4 uses Jackson 3 — avoid importing `com.fasterxml.jackson.databind` directly.
- Add or adjust tests in `backend/src/test` when changing API behaviour (`ContentApiTest` uses MockMvc via `webAppContextSetup`).

## Skills

See `.claude/skills/`: `run-dev`, `add-portfolio-content`, `add-landing-section`, `i18n-sync`, `build-release`.
