# Triển khai (Deployment) — Render

Ứng dụng chạy như **một Docker container** (Spring Boot + React đã build sẵn bên trong). Render build image từ `Dockerfile` trong repo và tự deploy lại mỗi khi push lên `main` **sau khi CI pass**.

```
git push main ──► GitHub Actions CI (test · build · docker smoke test)
                         │ pass
                         ▼
                  Render: docker build ──► container :10000 ──► https://vquocbao-portfolio.onrender.com
```

## Các file liên quan

| File | Vai trò |
|---|---|
| `Dockerfile` | 3 stage: Node build SPA → Maven build jar (SPA trong `classpath:/static`) → image JRE 21 Alpine, user không phải root |
| `.dockerignore` | Loại `node_modules`, `target`, `dist`, `.git`… khỏi build context |
| `render.yaml` | Blueprint: PostgreSQL `vquocbao-portfolio-db` + web service Docker, gói `free`, vùng `singapore`, health check `/actuator/health`, `autoDeployTrigger: checksPass`, `DATABASE_URL` lấy từ database |
| `application.properties` | `server.port=${PORT:8080}` (Render đặt `PORT=10000`), `server.forward-headers-strategy=framework` (sau proxy HTTPS) |

## Lần đầu thiết lập (một lần)

1. Đăng nhập **https://dashboard.render.com** bằng tài khoản GitHub.
2. **New → Blueprint** → chọn repo `ongdinh6/vquocbao-portfolio`
   (nếu không thấy repo private: *Configure GitHub App* → cấp quyền cho repo này).
3. Render đọc `render.yaml` → nhập `ADMIN_PASSWORD` → bấm **Apply**. Render tạo database PostgreSQL rồi build web service (~5–8 phút).
4. Khi trạng thái **Live**, mở URL dạng `https://vquocbao-portfolio.onrender.com` (tên có thể kèm hậu tố nếu đã có người dùng).

Từ đó trở đi: chỉ cần `git push` lên `main`.

## Database PostgreSQL

Nội dung dashboard, ảnh upload và tin nhắn liên hệ được lưu trong PostgreSQL, nên **không mất khi redeploy/restart/ngủ**.

- App đọc biến `DATABASE_URL` dạng Render (`postgresql://user:pass@host[:port]/db`) và tự đổi sang JDBC (`DatabaseUrlEnvironmentPostProcessor`). Cũng nhận URL `jdbc:postgresql://…` hoặc `JDBC_DATABASE_URL` / `JDBC_DATABASE_USERNAME` / `JDBC_DATABASE_PASSWORD` đặt riêng.
- Bảng được tạo/nâng cấp tự động bằng **Flyway** khi khởi động (`backend/src/main/resources/db/migration`).
- Không có `DATABASE_URL` → dùng H2 nhúng trong `/app/data` (chỉ hợp cho dev/thử nghiệm).
- `/actuator/health` có kiểm tra kết nối DB.

### Service đã tạo trước đây (chưa có DB)

Cách 1 — Blueprint: push `render.yaml` mới lên `main`, vào **Blueprints → vquocbao-portfolio → Sync**; Render tạo database và gắn `DATABASE_URL`.

Cách 2 — Thủ công:
1. **New → Postgres**, chọn **cùng region** với web service (`Singapore`), gói Free → **Create Database**.
2. Mở database → **Connections** → copy **Internal Database URL**.
3. Web service → **Environment** → thêm `DATABASE_URL` = URL vừa copy → **Save, rebuild and deploy**.
4. Log khởi động phải có `Database: jdbc:postgresql://…` và `Successfully applied 1 migration`.

### Kết nối từ máy của bạn (psql, DBeaver, pgAdmin…)

Database → **Connections** → dùng **External Database URL** (thêm IP của bạn vào *Access Control* nếu bị chặn; `render.yaml` để `ipAllowList: []` = chặn hết truy cập ngoài). Kết nối ngoài bắt buộc SSL:

```bash
psql "postgresql://portfolio:<password>@<host>.singapore-postgres.render.com/portfolio?sslmode=require"
```

Chạy backend ở máy local nhưng dùng DB trên Render:

```bash
cd backend
DATABASE_URL="postgresql://portfolio:<password>@<host>.singapore-postgres.render.com/portfolio?sslmode=require" ./mvnw spring-boot:run
```

| Bảng | Nội dung |
|---|---|
| `content_revision` | Mỗi lần lưu dashboard là một dòng (JSON song ngữ); `version` lớn nhất là bản đang hiển thị; giữ 50 bản gần nhất |
| `uploaded_image` | Ảnh upload (`BYTEA`), phục vụ tại `/uploads/<tên>` |
| `contact_message` | Tin nhắn form liên hệ; đọc qua `GET /api/v1/admin/messages` |
| `flyway_schema_history` | Lịch sử migration của Flyway — đừng sửa tay |

Lần đầu chạy với DB trống, nếu thư mục dữ liệu còn `content.json` / `uploads/` từ bản cũ thì app tự import vào DB.

**Backup**: gói free không có backup tự động. Thỉnh thoảng chạy `pg_dump "<External Database URL>" > backup.sql`.

## Gói Free — cần biết

- Instance **ngủ sau ~15 phút** không có truy cập; lượt truy cập đầu tiên sau đó mất ~30–60 giây để khởi động lại (preloader sẽ hiển thị trong lúc chờ API).
- RAM 512 MB — đã giới hạn JVM bằng `JAVA_OPTS` (`MaxRAMPercentage=75`, `SerialGC`).
- PostgreSQL gói Free: dung lượng 1 GB và (theo chính sách hiện tại của Render) **hết hạn sau 30 ngày** kể từ khi tạo — cần nâng gói (`plan: basic-256mb` trong `render.yaml`) hoặc backup + tạo lại trước hạn. Kiểm tra trang giá của Render vì chính sách có thể đổi.
- Ảnh upload nằm trong DB nên chiếm dung lượng 1 GB đó; nên nén ảnh (≤ 1–2 MB) trước khi upload.
- Muốn không ngủ: đổi `plan: free` → `plan: starter` trong `render.yaml`.

## Tên miền riêng

Render dashboard → service → **Settings → Custom Domains** → thêm `www.ten-mien.com`, tạo bản ghi `CNAME` trỏ về `vquocbao-portfolio.onrender.com`. Render tự cấp chứng chỉ HTTPS.

## Chạy image ở nơi khác

```bash
docker build -t vquocbao-portfolio .
docker run -p 8080:8080 vquocbao-portfolio            # http://localhost:8080
docker run -p 80:10000 -e PORT=10000 vquocbao-portfolio
```

Image chạy được trên Railway, Fly.io, Google Cloud Run, Koyeb hoặc VPS bất kỳ có Docker.

## Xử lý sự cố

| Triệu chứng | Kiểm tra |
|---|---|
| Deploy không chạy sau khi push | CI trên GitHub có pass không? (`autoDeployTrigger: checksPass`) |
| Build fail ở stage frontend | `frontend/package-lock.json` có được commit cùng `package.json` không |
| `Exited with status 137` | Hết RAM — giảm `MaxRAMPercentage` hoặc nâng gói |
| Health check fail | Xem *Logs* trên Render; app phải log `Started PortfolioApplication` và lắng nghe đúng `PORT` |
| `Connection refused` / `UnknownHostException dpg-…` | Database và web service phải **cùng region** để dùng Internal URL; nếu khác region dùng External URL + `?sslmode=require` |
| `password authentication failed` | Copy lại `DATABASE_URL` từ trang database (mật khẩu có ký tự đặc biệt phải giữ nguyên dạng mã hoá `%xx`) |
| `too many connections` | Giảm `DB_POOL_SIZE` (mặc định 5) |
