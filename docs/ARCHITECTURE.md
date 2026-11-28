# Kiến trúc hệ thống — Street Portfolio

> Monolith theo mô hình **BFF (Backend-for-Frontend)**: một ứng dụng Spring Boot duy nhất vừa cung cấp
> REST API được "may đo" cho giao diện, vừa phục vụ bundle React tĩnh. Một artifact (`.jar`), một
> origin, không cần CORS.

Sơ đồ dạng ảnh: [architecture.svg](architecture.svg) · Các sơ đồ Mermaid bên dưới render được trên GitHub/GitLab/VS Code.

---

## 1. Bối cảnh (C4 — Level 1: System Context)

```mermaid
flowchart LR
    visitor([👤 Khách truy cập<br/>khách hàng · nhà báo · đối tác])
    owner([📷 Nhiếp ảnh gia<br/>chủ portfolio])
    sys[[Street Portfolio<br/>Spring Boot BFF + React SPA]]
    picsum[(Image CDN<br/>picsum.photos — placeholder)]
    fonts[(Google Fonts)]

    visitor -- "Xem landing page EN/VI,<br/>gửi form liên hệ" --> sys
    owner -- "Đọc enquiry qua log<br/>(sau này: email/CRM)" --> sys
    visitor -. "tải ảnh" .-> picsum
    visitor -. "tải font" .-> fonts
```

## 2. Container (C4 — Level 2)

```mermaid
flowchart TB
    subgraph Browser["🌐 Trình duyệt"]
        spa["React 19 SPA<br/>Vite · Tailwind v4 · Motion · Lenis"]
    end

    subgraph JVM["☕ Spring Boot 4 (Java 21) — 1 process, port 8080"]
        static["Static resources<br/>/index.html, /assets/*<br/>(build của frontend)"]
        spaFwd["SpaForwardController<br/>deep-link → index.html"]
        api["REST API /api/v1/*<br/>ContentController · ContactController"]
        svc["Service layer<br/>ContentService · ContactService"]
        repo["ContentRepository · UploadService<br/>(JDBC, song ngữ)"]
        db[("PostgreSQL<br/>(H2 khi dev/test)<br/>content_revision · uploaded_image · contact_message")]
        act["Actuator<br/>/actuator/health, /info"]
    end

    spa -- "GET /, /assets/*" --> static
    spa -- "GET /api/v1/landing?lang=vi" --> api
    spa -- "POST /api/v1/contact" --> api
    api --> svc --> repo --> db
    svc --> db
```

**Dev mode**: Vite dev server (`:5173`) phục vụ SPA với HMR và proxy `/api`, `/actuator` → `:8080`.
**Prod mode**: `./mvnw -Pfullstack package` build frontend, copy `frontend/dist` vào `classpath:/static`, đóng gói thành một jar.

## 3. Component — Backend (C4 — Level 3)

```mermaid
flowchart LR
    subgraph web["web"]
        SPA[SpaForwardController]
    end
    subgraph content["content"]
        CC[ContentController] --> CS[ContentService]
        CS --> CR[ContentRepository]
        CR --> DOM["domain/*<br/>Profile · Photo · EventProject<br/>ServiceOffering · Testimonial<br/>(LocalizedText en/vi)"]
        CS --> DTO["dto/*<br/>LandingDto · PhotoDto · ...<br/>(chuỗi đã resolve theo ngôn ngữ)"]
    end
    subgraph contact["contact"]
        KC[ContactController] --> KS[ContactService]
        KC --> KR["ContactRequest<br/>(Bean Validation)"]
    end
    subgraph common["common"]
        L[Lang] 
        LT[LocalizedText]
        GEH["GlobalExceptionHandler<br/>RFC 9457 ProblemDetail"]
    end
    CC --> L
    DOM --> LT
```

Quy tắc phụ thuộc: `controller → service → repository → domain`. DTO chỉ được tạo trong service;
domain không bao giờ rời khỏi backend. `common` không phụ thuộc vào package nào khác.

## 4. Component — Frontend

```mermaid
flowchart TB
    main[main.jsx<br/>MotionConfig reducedMotion=user] --> LP[LanguageProvider<br/>lang · t() · localStorage · ?lang=]
    LP --> App
    App --> hook[useLandingData lang<br/>cache theo ngôn ngữ, abort, retry]
    hook --> client[api/client.js<br/>fetch + ApiError]
    App --> smooth[useSmoothScroll<br/>Lenis]
    App --> layout["layout/<br/>Navbar · LanguageSwitch · ScrollProgress<br/>Preloader · Footer"]
    App --> sections["sections/<br/>Hero · Marquee · About · Gallery + Lightbox<br/>Journey · Services · Testimonials · Contact"]
    sections --> motion["motion/<br/>Reveal · RevealGroup · SplitText<br/>CountUp · ParallaxImage"]
```

Hai nguồn chữ song ngữ:

| Loại | Ở đâu | Ví dụ |
|---|---|---|
| Chuỗi UI tĩnh | `frontend/src/i18n/translations.js` | nhãn menu, nút, placeholder form |
| Nội dung | Backend, bảng `content_revision` qua `ContentRepository` (`LocalizedText`), sửa ở `/admin` | bio, tiêu đề ảnh, dự án sự kiện |

## 5. Luồng chính

### 5.1 Tải landing page & đổi ngôn ngữ

```mermaid
sequenceDiagram
    autonumber
    actor U as Người dùng
    participant S as React SPA
    participant B as Spring Boot BFF
    U->>S: Mở trang (?lang=vi | localStorage | navigator.language)
    S->>S: Hiện Preloader (hiệu ứng màn trập)
    S->>B: GET /api/v1/landing?lang=vi
    B->>B: ContentService.landing(VI) — resolve LocalizedText
    B-->>S: 200 LandingDto (profile, categories, photos, events, services, testimonials)
    S->>S: Cache[vi] = data, ẩn Preloader, render sections
    U->>S: Cuộn trang
    S->>S: IntersectionObserver (whileInView) → chạy animation từng section
    U->>S: Bấm EN
    S->>B: GET /api/v1/landing?lang=en (giữ nội dung VI trên màn hình trong lúc chờ)
    B-->>S: 200 LandingDto (EN)
    U->>S: Bấm VI lần nữa → lấy từ cache, không gọi API
```

### 5.2 Gửi form liên hệ

```mermaid
sequenceDiagram
    participant S as Contact.jsx
    participant C as ContactController
    participant V as Bean Validation
    participant K as ContactService
    S->>C: POST /api/v1/contact {name,email,projectType,message}
    C->>V: @Valid
    alt không hợp lệ
        V-->>S: 400 ProblemDetail { errors: { field: message } }
        S->>S: Hiển thị lỗi dưới từng ô
    else hợp lệ
        C->>K: submit()
        K->>K: INSERT contact_message, log INFO
        C-->>S: 201 { id, receivedAt }
        S->>S: Thông báo thành công, reset form
    end
```

## 6. Triển khai

```mermaid
flowchart LR
    dev["Dev máy local"] -->|"./mvnw -Pfullstack package"| jar["portfolio-0.0.1-SNAPSHOT.jar<br/>(API + SPA)"]
    jar -->|"java -jar"| host["VM / container / PaaS<br/>PORT env → server.port"]
    host -->|"health probe"| probe["/actuator/health/liveness<br/>/actuator/health/readiness"]
    cdn["Reverse proxy / CDN (tùy chọn)<br/>TLS, cache /assets/*"] --> host
```

## 7. Quyết định kiến trúc (ADR rút gọn)

| # | Quyết định | Lý do | Đánh đổi |
|---|---|---|---|
| 1 | Monolith BFF thay vì tách FE/BE | 1 deploy, 1 origin, không CORS; API thiết kế đúng theo màn hình | FE và BE release cùng nhau |
| 2 | Endpoint tổng hợp `/landing` | 1 round-trip cho cả trang → preloader ngắn, animation không bị "giật" khi dữ liệu về lẻ tẻ | Payload lớn hơn; các endpoint lẻ vẫn giữ cho tái sử dụng |
| 3 | Backend resolve ngôn ngữ (`?lang` > `Accept-Language` > EN) | Client không phải biết cấu trúc song ngữ; dễ thêm ngôn ngữ | Mỗi ngôn ngữ là 1 request (đã cache ở client) |
| 4 | Nội dung là một tài liệu JSON, mỗi lần lưu là một dòng mới trong `content_revision` (PostgreSQL), seed từ `DefaultContent`, sửa qua dashboard `/admin` | Portfolio ít thay đổi, một người sửa; lưu cả tài liệu giữ API dashboard đơn giản; PK `version` chính là khoá lạc quan; có lịch sử 50 bản | Không truy vấn được từng trường bằng SQL; bản live được cache trong RAM nên chỉ đúng với 1 instance |
| 4b | JDBC + Flyway, không JPA; H2 (chế độ PostgreSQL) khi không có `DATABASE_URL` | Ít phụ thuộc, khởi động nhanh trên 512 MB; dev/test không cần cài Postgres | Migration phải viết SQL chạy được trên cả hai |
| 4c | Ảnh upload lưu `BYTEA` trong DB | Render free không có disk bền vững; một nơi để backup | DB phình theo ảnh (gói free 1 GB) — nhiều ảnh thì chuyển sang object storage (S3/R2/Cloudinary) |
| 5 | Motion (`whileInView`) + Lenis | Animation khai báo, dựa trên IntersectionObserver, tôn trọng `prefers-reduced-motion` | ~130 KB gzip JS |
| 6 | Lỗi theo RFC 9457 `ProblemDetail` | Một định dạng lỗi thống nhất cho SPA | — |
| 7 | i18n tự viết (context + dictionary) | 2 ngôn ngữ, ~60 chuỗi — không cần thư viện | Không có pluralization/ICU |

## 8. Hướng mở rộng

- **CMS/DB**: thay `ContentRepository` bằng Spring Data JPA (PostgreSQL) hoặc headless CMS; giữ nguyên `ContentService`.
- **Ảnh thật**: lưu trên S3/Cloudinary, thêm `srcset`/AVIF; thay `img()` helper.
- **Thông báo liên hệ**: `ContactService` → Spring Mail / webhook Slack / CRM; thêm rate-limit (Bucket4j) và captcha.
- **SEO**: pre-render (vite-plugin-ssg) hoặc server-side render meta theo ngôn ngữ trong `SpaForwardController`.
- **Cache**: `@Cacheable` trên `ContentService.landing`, `ETag` cho `/landing`.
