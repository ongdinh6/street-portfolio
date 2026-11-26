# Frontend — Animation, i18n, Design

## 1. Hệ thống animation theo cuộn

Mọi animation dựa trên thư viện **Motion** (`motion/react`). Có 2 loại:

| Loại | Cơ chế | Dùng cho |
|---|---|---|
| **Trigger theo viewport** | `whileInView` + `viewport={{ once: true, amount }}` (IntersectionObserver) — chạy **một lần** khi phần tử vào khung nhìn | Reveal, SplitText, CountUp, thẻ Services, ô Gallery |
| **Liên kết với tiến độ cuộn** | `useScroll({ target, offset })` → `useTransform` / `useSpring` — giá trị chạy liên tục theo vị trí cuộn | Hero parallax, ParallaxImage, timeline Journey, Marquee hàng 2, ScrollProgress |

Lenis (`hooks/useSmoothScroll.js`) làm mượt cuộn chuột; bị tắt nếu người dùng bật *reduced motion*.

### Primitives — `src/components/motion/`

| Component | Props chính | Hiệu ứng |
|---|---|---|
| `<Reveal>` | `direction="up\|down\|left\|right\|none"`, `delay`, `duration`, `amount`, `as` | Fade + trượt vào |
| `<RevealGroup>` + `<RevealItem>` | `stagger`, `delay` | Con xuất hiện lần lượt |
| `<SplitText>` | `text`, `delay`, `stagger`, `animateOnMount` | Từng **từ** trồi lên khỏi mask (theo từ, không theo ký tự, để giữ dấu tiếng Việt) |
| `<CountUp>` | `to`, `suffix`, `duration` | Đếm số 0 → `to` khi vào viewport |
| `<ParallaxImage>` | `src`, `strength` | Ảnh "tráng" từ `clip-path` + trôi ngược chiều cuộn |

Ví dụ thêm section mới:

```jsx
<section id="press" className="mx-auto max-w-7xl px-5 py-28 md:px-10">
  <SectionHeading eyebrow="06 — Press" title="Featured in" />
  <RevealGroup className="mt-12 grid grid-cols-3 gap-6" stagger={0.1}>
    {logos.map((l) => <RevealItem key={l.id}><img src={l.src} alt={l.name} /></RevealItem>)}
  </RevealGroup>
</section>
```

### Quy ước

- Easing chuẩn: `[0.22, 1, 0.36, 1]` (ease-out-quint); thời lượng 0.8–1.2s.
- Luôn `once: true` cho reveal — tránh nội dung "nhấp nháy" khi cuộn lên xuống.
- Chỉ animate `transform`, `opacity`, `clip-path` (GPU-friendly). Không animate `width/height/top`.
- `MotionConfig reducedMotion="user"` ở `main.jsx` tự tắt transform khi OS bật reduced motion; CSS cũng tắt grain & marquee.
- Dấu tiếng Việt viết hoa (Ấ, Ờ, Ữ) cao hơn chữ Latin: mask của `SplitText` có `pt-[0.25em] -mt-[0.25em]` để không bị cắt — giữ nguyên khi chỉnh.

## 2. Đa ngôn ngữ (EN / VI)

```
detectInitialLang():  ?lang=  →  localStorage("portfolio.lang")  →  navigator.language  →  "en"
```

- `LanguageProvider` cung cấp `{ lang, setLang, toggleLang, t }`, cập nhật `<html lang>` và lưu localStorage.
- `t('hero.cta')` tra `translations[lang]`, fallback sang `en`, cuối cùng trả lại key.
- Nội dung động **không** dịch ở client: `useLandingData(lang)` gọi `/api/v1/landing?lang=…`, cache theo ngôn ngữ, giữ dữ liệu cũ trên màn hình trong lúc tải ngôn ngữ mới (không nháy preloader).

Thêm chuỗi UI: thêm key vào **cả** `translations.en` và `translations.vi`.
Thêm ngôn ngữ thứ 3: thêm vào `SUPPORTED_LANGS`, dictionary, nút trong `LanguageSwitch`, và enum `Lang` + field trong `LocalizedText` ở backend.

## 3. Design tokens (Tailwind v4 `@theme` trong `src/index.css`)

| Token | Giá trị | Class |
|---|---|---|
| `--color-ink` | `#0c0c0b` | `bg-ink` — nền |
| `--color-ink-soft` | `#161614` | `bg-ink-soft` — section xen kẽ, thẻ |
| `--color-ink-line` | `#2a2a27` | `border-ink-line` |
| `--color-paper` | `#ece6d8` | `text-paper` — chữ chính |
| `--color-paper-dim` | `#a39e92` | `text-paper-dim` — chữ phụ |
| `--color-accent` | `#d9472b` | `bg-accent` — đỏ đèn tín hiệu |
| `--color-film` | `#e8d9b5` | `text-film` — vàng phim |
| `--font-display` | Anton | `font-display` — tiêu đề in hoa |
| `--font-serif` | Playfair Display italic | `font-serif` — điểm nhấn |
| `--font-sans` | Be Vietnam Pro | mặc định — hỗ trợ tiếng Việt tốt |

Tiện ích: `.grain` (lớp nhiễu phim), `.text-outline` (chữ viền), `animate-marquee`.
