# Street Portfolio — Quốc Bảo

[![CI](https://github.com/ongdinh6/vquocbao-portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/ongdinh6/vquocbao-portfolio/actions/workflows/ci.yml)

Portfolio song ngữ (🇬🇧 EN / 🇻🇳 VI) của một **nhiếp ảnh gia đường phố**, từng làm **freelancer tổ chức sự kiện & truyền thông**.
Landing page có animation kích hoạt theo cuộn (scroll-triggered): cuộn đến đâu, nội dung "hiện hình" đến đó.

![Architecture](docs/architecture.svg)

## Công nghệ

| Tầng | Stack |
|---|---|
| Kiến trúc | **Monolith BFF**: một Spring Boot app phục vụ cả REST API và SPA tĩnh |
| Backend | Java 21 · Spring Boot 4.2 (Web MVC, Validation, Actuator) · Maven Wrapper |
| Frontend | React 19 · Vite 7 · Tailwind CSS 4 · Motion 12 (framer-motion) · Lenis (smooth scroll) |
| i18n | UI: dictionary + React Context · Nội dung: backend resolve theo `?lang=` / `Accept-Language` |

## Chạy nhanh

Yêu cầu: **JDK 21+**, **Node 20+** (không cần cài Maven — dùng `mvnw`).

```bash
# Terminal 1 — backend (http://localhost:8080)
cd backend
./mvnw spring-boot:run          # Windows: .\mvnw.cmd spring-boot:run

# Terminal 2 — frontend (http://localhost:5173, proxy /api → :8080)
cd frontend
npm install
npm run dev
```

Mở <http://localhost:5173> · thử `?lang=vi` hoặc `?lang=en`.

Hoặc trên Windows: `./scripts/dev.ps1` (mở cả hai trong 2 cửa sổ).

### Build bản production (1 file jar)

```bash
cd backend
./mvnw -Pfullstack package      # build React → copy vào classpath:/static → đóng jar
java -jar target/portfolio-0.0.1-SNAPSHOT.jar   # http://localhost:8080 (đổi port: PORT=9000)
```

### Test

```bash
cd backend && ./mvnw test       # unit (Lang, ContentService) + API (MockMvc: content, contact, admin)
cd frontend && npm run build    # kiểm tra build
```

## Landing page

| # | Section | Animation khi cuộn |
|---|---|---|
| — | Preloader | Hai tấm "màn trập" tách ra khi dữ liệu về |
| 0 | Hero | Chữ trồi lên từng từ; ảnh nền parallax + zoom; tiêu đề mờ dần khi cuộn qua |
| — | Marquee | Băng chữ chạy vô hạn + hàng thứ hai trượt theo tiến độ cuộn |
| 1 | About | Ảnh "tráng" từ clip-path; số liệu **đếm lên** khi vào viewport |
| 2 | Gallery | Lưới ảnh stagger; lọc theo danh mục với layout animation; lightbox (phím ←/→/Esc) |
| 3 | Journey | Timeline dự án sự kiện — **đường kẻ tự vẽ theo cuộn**, mốc "pop" vào |
| 4 | Services | Thẻ lật 3D nhẹ (rotateX) theo stagger |
| — | Testimonials | Fade-up lần lượt |
| 5 | Contact | Các ô form trượt lên lần lượt; gửi tới `POST /api/v1/contact` có validate |

Thanh tiến độ cuộn ở đỉnh trang, navbar ẩn khi cuộn xuống / hiện khi cuộn lên. Tất cả animation tôn trọng `prefers-reduced-motion`.

## Cấu trúc

```
vquocbao-portfolio/
├── backend/                  Spring Boot BFF
│   └── src/main/java/com/streetlens/portfolio/
│       ├── common/           Lang, LocalizedText, GlobalExceptionHandler
│       ├── content/          Controller · Service · Repository · domain/ · dto/
│       ├── contact/          Form liên hệ (validate + lưu DB)
│       └── web/              SpaForwardController (deep link → index.html)
├── frontend/                 React + Vite + Tailwind
│   └── src/
│       ├── api/              fetch client
│       ├── hooks/            useLandingData, useSmoothScroll
│       ├── i18n/             LanguageProvider, translations (EN/VI)
│       └── components/
│           ├── motion/       Reveal, SplitText, CountUp, ParallaxImage
│           ├── layout/       Navbar, LanguageSwitch, ScrollProgress, Preloader, Footer
│           └── sections/     Hero, Marquee, About, Gallery, Lightbox, Journey, Services, ...
├── docs/                     Tài liệu + sơ đồ kiến trúc
├── scripts/                  dev.ps1, dev.sh
└── .claude/skills/           Skills cho Claude Code
```

## Tài liệu

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — C4 context/container/component, sequence, deployment, ADR
- [docs/API.md](docs/API.md) — đặc tả REST API
- [docs/FRONTEND.md](docs/FRONTEND.md) — hệ thống animation, i18n, design tokens
- [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) — cài đặt, sửa nội dung, build, xử lý sự cố
- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) — Docker image, deploy lên Render (tự deploy khi CI pass), tên miền riêng
- [CLAUDE.md](CLAUDE.md) + [.claude/skills/](.claude/skills/) — hướng dẫn cho Claude Code

## Lưu ý

- Nhân vật **Quốc Bảo**, khách hàng và số liệu là **hư cấu** để minh hoạ.
- Ảnh là placeholder đen trắng từ `picsum.photos` — thay bằng ảnh thật qua dashboard `/admin`.

## Dashboard quản trị (`/admin`)

Sửa hồ sơ, danh mục, hình ảnh (upload nhiều ảnh cùng lúc), sự kiện, dịch vụ và nhận xét bằng cả EN và VI → **Xem trước** (trang portfolio thật trong iframe, EN/VI, desktop/tablet/mobile) → **Lưu**. Reload portfolio là thấy thay đổi.

- Mật khẩu: biến môi trường `ADMIN_PASSWORD`. Không đặt thì mỗi lần khởi động server in ra log một mật khẩu dùng một lần.
- Dữ liệu (nội dung, ảnh upload, tin nhắn liên hệ) nằm trong database. Production: PostgreSQL qua biến `DATABASE_URL`. Không đặt `DATABASE_URL` thì dùng H2 nhúng trong `PORTFOLIO_DATA_DIR` (mặc định `./data`, tức `backend/data` khi chạy dev), không cần cài gì. Chưa lưu lần nào thì dùng nội dung mặc định trong `DefaultContent`.
- Link chia sẻ (Facebook, Zalo, Messenger…): server chèn title, mô tả và ảnh hero từ hồ sơ đã lưu vào `index.html`. Chia sẻ `/?lang=vi` để có bản tiếng Việt. Facebook cache bản xem trước, dùng Sharing Debugger để làm mới sau khi sửa.
- Production: đặt `DATABASE_URL` trỏ tới PostgreSQL (xem [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)); chỉnh sửa không còn mất khi redeploy/restart.
