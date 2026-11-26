# REST API — `/api/v1`

Base URL: cùng origin với SPA (`http://localhost:8080` khi chạy jar; qua proxy Vite `http://localhost:5173` khi dev).

## Chọn ngôn ngữ

Mọi endpoint `GET` nhận ngôn ngữ theo thứ tự ưu tiên:

1. Query `?lang=en|vi`
2. Header `Accept-Language` (giá trị bắt đầu bằng `vi` → tiếng Việt)
3. Mặc định `en`

Giá trị không hỗ trợ (vd. `fr`) → `en`.

## Endpoints

| Method | Path | Mô tả | Response |
|---|---|---|---|
| GET | `/landing` | **BFF aggregate** — toàn bộ dữ liệu landing page trong 1 request | `LandingDto` |
| GET | `/profile` | Thông tin nhiếp ảnh gia + số liệu | `ProfileDto` |
| GET | `/photos?category=` | Danh sách ảnh; `category` = `street\|portrait\|night\|event\|all` | `PhotoDto[]` |
| GET | `/photos/{id}` | Một ảnh | `PhotoDto` · 404 |
| GET | `/categories` | Danh mục + số lượng ảnh | `CategoryDto[]` |
| GET | `/events` | Dự án freelance tổ chức sự kiện/truyền thông | `EventProjectDto[]` |
| GET | `/services` | Dịch vụ | `ServiceDto[]` |
| POST | `/contact` | Gửi enquiry | `201 ContactResponse` · 400 |
| GET | `/actuator/health` | Health (có `liveness`, `readiness`) | `{status:"UP"}` |

## Schemas

```ts
LandingDto {
  lang: "en" | "vi"
  profile: ProfileDto
  categories: CategoryDto[]
  photos: PhotoDto[]
  events: EventProjectDto[]
  services: ServiceDto[]
  testimonials: TestimonialDto[]
}

ProfileDto {
  name, role, tagline, bio, location: string
  avatarUrl, heroImageUrl, email, phone: string
  socials: { label: string, url: string }[]
  stats:   { value: number, suffix: string, label: string }[]
}

PhotoDto {
  id: string; imageUrl: string
  category: "street" | "portrait" | "night" | "event"; categoryLabel: string
  title, location: string; year: number; camera: string
  orientation: "portrait" | "landscape" | "square"   // quyết định ô lưới trong Gallery
}

CategoryDto     { key: string, label: string, count: number }
EventProjectDto { id, year, title, client, role, summary: string, highlights: string[], coverUrl: string }
ServiceDto      { id: string, icon: "camera"|"calendar"|"megaphone"|"users", title, description: string }
TestimonialDto  { author, company, quote: string }

ContactRequest {
  name: string          // bắt buộc, ≤ 80
  email: string         // bắt buộc, email hợp lệ, ≤ 120
  projectType?: string  // ≤ 40 (street | event | production | workshop)
  message: string       // bắt buộc, 10–2000
}
ContactResponse { id: string (UUID), receivedAt: string (ISO-8601) }
```

## Lỗi — RFC 9457 Problem Details

```json
// 400 POST /contact
{
  "type": "about:blank",
  "title": "Invalid request",
  "status": 400,
  "detail": "Validation failed",
  "instance": "/api/v1/contact",
  "errors": { "email": "must be a well-formed email address", "message": "size must be between 10 and 2000" }
}

// 404 GET /photos/zzz
{ "title": "Not found", "status": 404, "detail": "Photo 'zzz' not found", "instance": "/api/v1/photos/zzz" }
```

## Ví dụ

```bash
curl "http://localhost:8080/api/v1/landing?lang=vi"
curl -H "Accept-Language: vi-VN" http://localhost:8080/api/v1/profile
curl "http://localhost:8080/api/v1/photos?category=night&lang=en"
curl -X POST http://localhost:8080/api/v1/contact \
  -H "Content-Type: application/json" \
  -d '{"name":"Mai","email":"mai@example.com","projectType":"event","message":"Chúng tôi cần chụp sự kiện ra mắt."}'
```
