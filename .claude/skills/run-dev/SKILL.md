---
name: run-dev
description: Start the Street Portfolio locally (Spring Boot backend on :8080 + Vite frontend on :5173) and verify both are healthy. Use when asked to run, start, preview or screenshot the portfolio app, or before checking a UI change in the browser.
---

# Run the portfolio in dev mode

1. **Check ports first** — do not kill anything you did not start.
   - Windows: `Get-NetTCPConnection -LocalPort 8080,5173 -State Listen -ErrorAction SilentlyContinue`
   - Unix: `lsof -iTCP:8080 -iTCP:5173 -sTCP:LISTEN`
   If a port is taken by something else, pick another port (`PORT=8081` for backend, `VITE_API_TARGET=http://localhost:8081` for frontend) instead of stopping the process.

2. **Backend** (background):
   ```bash
   cd backend && ./mvnw spring-boot:run        # Windows: .\mvnw.cmd spring-boot:run
   ```
   Ready when `curl -s localhost:8080/actuator/health` returns `"status":"UP"` (first run downloads Maven + deps, can take ~1–2 min).

3. **Frontend** (background):
   ```bash
   cd frontend && npm install && npm run dev
   ```
   Ready when `curl -s -o /dev/null -w "%{http_code}" localhost:5173/` prints `200`.

4. **Verify the BFF path through the proxy**:
   ```bash
   curl -s "localhost:5173/api/v1/landing?lang=vi" | head -c 200
   ```
   Expect JSON beginning with `{"lang":"vi","profile":{"name":"Lâm Khoa"`.

5. Report the URLs: http://localhost:5173 (dev, `?lang=en|vi`), http://localhost:8080/api/v1/landing (API).

## Visual check (optional)

Scroll-triggered animations only render once sections enter the viewport, so a single full-page screenshot shows mostly the hero. To verify sections, scroll each `#about #work #journey #services #contact` into view (e.g. with puppeteer-core pointing at a local Chrome), wait ~1.5 s, then screenshot.

## Shortcut

`scripts/dev.ps1` (Windows) or `scripts/dev.sh` (macOS/Linux) start both processes.
