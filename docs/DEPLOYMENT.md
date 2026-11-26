# Triển khai (Deployment) — Render

Ứng dụng chạy như **một Docker container** (Spring Boot + React đã build sẵn bên trong). Render build image từ `Dockerfile` trong repo và tự deploy lại mỗi khi push lên `main` **sau khi CI pass**.

```
git push main ──► GitHub Actions CI (test · build · docker smoke test)
                         │ pass
                         ▼
                  Render: docker build ──► container :10000 ──► https://street-portfolio.onrender.com
```

## Các file liên quan

| File | Vai trò |
|---|---|
| `Dockerfile` | 3 stage: Node build SPA → Maven build jar (SPA trong `classpath:/static`) → image JRE 21 Alpine, user không phải root |
| `.dockerignore` | Loại `node_modules`, `target`, `dist`, `.git`… khỏi build context |
| `render.yaml` | Blueprint: web service Docker, gói `free`, vùng `singapore`, health check `/actuator/health`, `autoDeployTrigger: checksPass` |
| `application.properties` | `server.port=${PORT:8080}` (Render đặt `PORT=10000`), `server.forward-headers-strategy=framework` (sau proxy HTTPS) |

## Lần đầu thiết lập (một lần)

1. Đăng nhập **https://dashboard.render.com** bằng tài khoản GitHub.
2. **New → Blueprint** → chọn repo `ongdinh6/street-portfolio`
   (nếu không thấy repo private: *Configure GitHub App* → cấp quyền cho repo này).
3. Render đọc `render.yaml` → bấm **Apply**. Lần build đầu ~5–8 phút.
4. Khi trạng thái **Live**, mở URL dạng `https://street-portfolio.onrender.com` (tên có thể kèm hậu tố nếu đã có người dùng).

Từ đó trở đi: chỉ cần `git push` lên `main`.

## Gói Free — cần biết

- Instance **ngủ sau ~15 phút** không có truy cập; lượt truy cập đầu tiên sau đó mất ~30–60 giây để khởi động lại (preloader sẽ hiển thị trong lúc chờ API).
- RAM 512 MB — đã giới hạn JVM bằng `JAVA_OPTS` (`MaxRAMPercentage=75`, `SerialGC`).
- Inbox form liên hệ nằm trong bộ nhớ → **mất khi instance ngủ/khởi động lại**. Hãy nối email/DB trước khi dùng thật (xem `ContactService`).
- Muốn không ngủ: đổi `plan: free` → `plan: starter` trong `render.yaml`.

## Tên miền riêng

Render dashboard → service → **Settings → Custom Domains** → thêm `www.ten-mien.com`, tạo bản ghi `CNAME` trỏ về `street-portfolio.onrender.com`. Render tự cấp chứng chỉ HTTPS.

## Chạy image ở nơi khác

```bash
docker build -t street-portfolio .
docker run -p 8080:8080 street-portfolio            # http://localhost:8080
docker run -p 80:10000 -e PORT=10000 street-portfolio
```

Image chạy được trên Railway, Fly.io, Google Cloud Run, Koyeb hoặc VPS bất kỳ có Docker.

## Xử lý sự cố

| Triệu chứng | Kiểm tra |
|---|---|
| Deploy không chạy sau khi push | CI trên GitHub có pass không? (`autoDeployTrigger: checksPass`) |
| Build fail ở stage frontend | `frontend/package-lock.json` có được commit cùng `package.json` không |
| `Exited with status 137` | Hết RAM — giảm `MaxRAMPercentage` hoặc nâng gói |
| Health check fail | Xem *Logs* trên Render; app phải log `Started PortfolioApplication` và lắng nghe đúng `PORT` |
