---
name: add-portfolio-content
description: Add or edit portfolio content — photos, photo categories, freelance event/media projects, services, testimonials, profile bio or stats — in both English and Vietnamese. Use when the user wants to add a photo, a new event project, change the bio, replace placeholder images, or update any text that comes from the backend.
---

# Add / edit bilingual content

All content lives in one file:
`backend/src/main/java/com/streetlens/portfolio/content/ContentRepository.java`

Every visible string is `of("English", "Tiếng Việt")` (static import of `LocalizedText.of`). **Always supply both languages.** If the user gives only one, translate it yourself into natural, idiomatic text (Vietnamese with full diacritics) and tell the user so they can review it.

## Recipes

### Photo
```java
new Photo("p13", "/photos/cho-lon-dusk.jpg", PhotoCategory.STREET,
        of("Dusk in Cholon", "Hoàng hôn Chợ Lớn"), of("District 5, Saigon", "Quận 5, Sài Gòn"),
        2025, "Leica Q3", Orientation.PORTRAIT),
```
- `id` must be unique (`p` + next number).
- `Orientation` drives the Gallery grid: `PORTRAIT` = 2 rows tall, `LANDSCAPE` = 2 columns wide (md+), `SQUARE` = 1 cell. Mix them so the grid has no holes.
- Real images: put files under `frontend/public/photos/` and reference `/photos/<file>`; or use a CDN URL. The `img(seed, w, h)` helper only produces picsum placeholders.

### New photo category
Add a constant to `content/domain/PhotoCategory.java` with `LocalizedText.of(en, vi)`. Category keys are the lowercase enum name and appear automatically as Gallery filters with counts.

### Freelance event / media project (Journey timeline)
```java
new EventProject("e05", "2025",
        of(title_en, title_vi), of(client_en, client_vi), of(role_en, role_vi), of(summary_en, summary_vi),
        List.of(of(h1_en, h1_vi), of(h2_en, h2_vi), of(h3_en, h3_vi)),   // 2–4 short highlight chips
        coverUrl),
```
Keep the list ordered newest → oldest; the timeline alternates sides automatically.

### Service
`new ServiceOffering(id, icon, of(...), of(...))` — `icon` must be one of the names in `frontend/src/components/Icon.jsx` (`camera`, `calendar`, `megaphone`, `users`, …). Add a new path there if needed.

## After editing

1. `cd backend && ./mvnw test` — `ContentApiTest.photosCanBeFiltered` asserts 2 `event` photos; update the expected count if you changed event photos. `categoryCountsMatchPhotos` guards totals.
2. Restart the backend (content is compiled in) and reload the page in both `?lang=en` and `?lang=vi`.
