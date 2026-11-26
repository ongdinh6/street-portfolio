# Hướng dẫn phát triển

## Yêu cầu

| Công cụ | Phiên bản | Ghi chú |
|---|---|---|
| JDK | 21+ | đã kiểm tra với Temurin 21 |
| Node.js | 20+ | đã kiểm tra với Node 22 |
| Maven | — | không cần, dùng `backend/mvnw` (tự tải Maven 3.9+) |

## Chế độ dev

```bash
cd backend && ./mvnw spring-boot:run      # :8080
cd frontend && npm install && npm run dev # :5173 (HMR, proxy /api → :8080)
```

- Backend chạy ở port khác: `PORT=9090 ./mvnw spring-boot:run` và `VITE_API_TARGET=http://localhost:9090 npm run dev`.
- Windows: `scripts\dev.ps1`; macOS/Linux: `scripts/dev.sh`.

## Sửa nội dung

Toàn bộ nội dung nằm trong `backend/src/main/java/com/streetlens/portfolio/content/ContentRepository.java`.
Mỗi chuỗi hiển thị là `of("English", "Tiếng Việt")`.

| Muốn… | Sửa |
|---|---|
| Đổi tên, bio, số liệu | field `profile` |
| Thêm ảnh | thêm `new Photo(...)` vào `photos` — `orientation` quyết định ô lưới (PORTRAIT = cao 2 hàng, LANDSCAPE = rộng 2 cột) |
| Thêm dự án sự kiện | thêm `new EventProject(...)` vào `events` |
| Thêm danh mục ảnh | thêm hằng vào enum `PhotoCategory` (kèm nhãn EN/VI) |
| Đổi chuỗi UI (menu, nút) | `frontend/src/i18n/translations.js` |

Ảnh thật: đặt vào `frontend/public/photos/…` và dùng URL `/photos/ten-anh.jpg`, hoặc URL CDN.

## Build & deploy

```bash
cd backend
./mvnw -Pfullstack package
java -jar target/portfolio-0.0.1-SNAPSHOT.jar
```

Profile `fullstack`: `npm install` → `npm run build` → copy `frontend/dist/**` vào `target/classes/static` → `spring-boot:repackage`.
Jar ~23 MB, chạy được ở mọi nơi có JRE 21. Biến môi trường `PORT` đổi cổng.

Health probe cho container/k8s: `/actuator/health/liveness`, `/actuator/health/readiness`.

## Test

| Lệnh | Phạm vi |
|---|---|
| `./mvnw test` | `LangTest`, `ContentServiceTest` (unit), `ContentApiTest` (MockMvc, full context), `PortfolioApplicationTests` |
| `npm run build` | Biên dịch frontend |

## Xử lý sự cố

| Triệu chứng | Nguyên nhân / cách xử lý |
|---|---|
| Trang hiện "Could not reach the server" | Backend chưa chạy ở :8080, hoặc sai `VITE_API_TARGET` |
| `Port 8080 was already in use` | `PORT=8081 ./mvnw spring-boot:run` + đổi `VITE_API_TARGET` |
| `-Pfullstack` báo `npm` không tìm thấy | Node chưa có trong PATH; trên Windows profile `windows` tự dùng `npm.cmd` |
| Dấu tiếng Việt trên tiêu đề bị cắt | Đừng bỏ `pt-[0.25em] -mt-[0.25em]` trong `SplitText.jsx` |
| Animation không chạy | Kiểm tra cài đặt OS "Reduce motion" — đây là hành vi có chủ đích |
| Ảnh không tải | Placeholder dùng `picsum.photos` — cần Internet |
