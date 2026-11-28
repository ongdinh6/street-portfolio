---
name: add-portfolio-content
description: Add or edit portfolio content — photos, photo categories, freelance event/media projects, services, testimonials, profile bio or stats — in both English and Vietnamese. Use when the user wants to add a photo, a new event project, change the bio, replace placeholder images, or update any text that comes from the backend.
---

# Add / edit bilingual content

Content is one bilingual JSON document. There are two places it can come from:

| Where | When it applies |
|---|---|
| Database table `content_revision` (highest `version` row; PostgreSQL in production, H2 file `backend/data/portfolio.mv.db` in dev) | Once anything has been saved from the dashboard. **The database wins.** |
| `backend/src/main/java/com/streetlens/portfolio/content/DefaultContent.java` | Seed served only while the table is empty, plus the fixture for tests. |

**The owner's normal path is the dashboard at `/admin`** (password = `ADMIN_PASSWORD`): edit → Preview → Save. Point the user there for routine edits. Edit files directly only when asked, or to change the seed.

Every visible string is `{ "en": "...", "vi": "..." }` (in Java: `of("English", "Tiếng Việt")`). **Always supply both languages.** If the user gives only one, translate it yourself into natural, idiomatic text (Vietnamese with full diacritics) and tell the user so they can review it. `ContentValidator` rejects any blank language.

## Editing saved content directly

- Prefer the dashboard. If you must: `GET /api/v1/admin/content`, edit the JSON, `PUT` it back with the same `version` (both need `Authorization: Bearer <ADMIN_PASSWORD>`).
- Don't `UPDATE` rows in `content_revision` while the backend runs: it caches the live document in memory and won't see the change.

## Recipes (shape is identical in JSON and `DefaultContent`)

### Photo
```java
new Photo("p13", "/uploads/<uuid>.jpg", "street",
        of("Dusk in Cholon", "Hoàng hôn Chợ Lớn"), of("District 5, Saigon", "Quận 5, Sài Gòn"),
        2025, "Leica Q3", Orientation.PORTRAIT),
```
- `id` must be unique. `category` must be the `key` of an existing category.
- `Orientation` drives the Gallery grid: `PORTRAIT` = 2 rows tall, `LANDSCAPE` = 2 columns wide (md+), `SQUARE` = 1 cell. Mix them so the grid has no holes.
- Image URLs: `http(s)://…` or a same-origin path. Dashboard uploads are stored in the `uploaded_image` table and served at `/uploads/<file>`; static files in `frontend/public/photos/` are served at `/photos/<file>`.

### Photo category
`new PhotoCategory("film", of("Film", "Phim"))`. The key is lowercase `a-z0-9-` and not `all`. Categories show up as Gallery filters in list order, with counts. A category that still has photos cannot be deleted in the dashboard.

### Freelance event / media project (Journey timeline)
```java
new EventProject("e05", "2025",
        of(title_en, title_vi), of(client_en, client_vi), of(role_en, role_vi), of(summary_en, summary_vi),
        List.of(of(h1_en, h1_vi), of(h2_en, h2_vi), of(h3_en, h3_vi)),   // 2–4 short highlight chips
        coverUrl),
```
Keep the list ordered newest → oldest; the timeline alternates sides automatically.

### Service
`new ServiceOffering(id, icon, of(...), of(...))`. `icon` must be in `SERVICE_ICONS` in `frontend/src/components/Icon.jsx`. Add a path there (and to the list) for a new one.

## Adding a new content *field*

Touch all of: domain record → DTO + `ContentService` mapping → `ContentValidator` rule → dashboard field in `frontend/src/admin/editors.jsx` (+ `admin.fields.*` in both languages) → `DefaultContent`. Already-saved documents in the database won't have the field, so a missing value must deserialize to something sensible.

## After editing

1. `cd backend && ./mvnw test`. `ContentApiTest.photosCanBeFiltered` asserts 2 `event` photos in the seed; update it if you change seed event photos.
2. Reload the page in both `?lang=en` and `?lang=vi`.
