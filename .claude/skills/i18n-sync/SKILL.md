---
name: i18n-sync
description: Check and fix English/Vietnamese translation parity — finds UI keys missing in either language, and reviews backend LocalizedText content for empty or untranslated strings. Use after adding UI text, when the user reports text appearing in the wrong language, or when asked to add/translate copy or add a new language.
---

# Keep EN and VI in sync

## 1. UI dictionary parity
```bash
node .claude/skills/i18n-sync/check-i18n.mjs
```
Prints keys missing from `en` or `vi` (and array length mismatches) in `frontend/src/i18n/translations.js`; exits 1 if any. Add the missing entries — never delete a key from one side to "fix" parity unless it is unused (`grep -r "t('the.key')" frontend/src`).

## 2. Backend content
In `backend/.../content/ContentRepository.java` and `content/domain/PhotoCategory.java` every `of(en, vi)` must have two **different, non-empty** strings, except proper nouns (brand names, people). Quick scan for identical pairs:
```bash
grep -nE 'of\("([^"]+)", "\1"\)' backend/src/main/java -r
```
Review each hit: legitimate for names like `"Saigon Design Collective"`, otherwise translate.

## 3. Translation guidance
- Vietnamese: full diacritics, natural phrasing, not word-for-word. Common terms used on this site: *Nhiếp ảnh đường phố* (street photography), *Tổ chức sự kiện* (event organisation), *Họp báo* (press conference), *Sự kiện ra mắt* (launch event), *Freelancer*, *Photo walk*, *Workshop* (kept in English, as used in Vietnam).
- Keep tone: calm, editorial, first person in the bio.
- Keep lengths similar to avoid layout jumps; Vietnamese is often ~15–25% longer — check headings at mobile width.

## 4. Adding a third language
Frontend: `SUPPORTED_LANGS`, a new dictionary, button in `LanguageSwitch.jsx`.
Backend: enum `Lang` (+ parsing in `Lang.from`), new field in `LocalizedText` + `resolve`, every `of(...)` call (consider switching `LocalizedText` to a `Map<Lang,String>` at that point). Update `LangTest`.
