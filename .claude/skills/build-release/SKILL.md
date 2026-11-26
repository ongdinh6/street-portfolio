---
name: build-release
description: Build and smoke-test the single deployable Spring Boot jar that bundles the React SPA (Maven "fullstack" profile). Use when asked to build for production, package, release, deploy, or verify the production bundle.
---

# Build & verify the production jar

1. **Pre-flight**
   ```bash
   node .claude/skills/i18n-sync/check-i18n.mjs
   cd backend && ./mvnw test
   ```

2. **Package** (runs `npm install` + `vite build`, copies `frontend/dist` into `classpath:/static`):
   ```bash
   cd backend && ./mvnw -Pfullstack package -DskipTests      # Windows: .\mvnw.cmd
   ```
   Confirm the SPA is inside the jar:
   ```bash
   jar tf target/portfolio-0.0.1-SNAPSHOT.jar | grep -E "static/(index.html|assets/)"
   ```

3. **Smoke test on a free port** — check the port is free first; never kill a process you did not start. Wait for the **jar's own** startup line (`Started PortfolioApplication`) in its log rather than just polling `/actuator/health`, because another app may already answer on that port.
   ```bash
   PORT=8090 java -jar target/portfolio-0.0.1-SNAPSHOT.jar > jar.log 2>&1 &
   JAR_PID=$!
   until grep -q "Started PortfolioApplication" jar.log; do sleep 1; done
   for p in / /work "/api/v1/landing?lang=vi" /api/v1/photos/zzz; do
     echo "$p -> $(curl -s -o /dev/null -w '%{http_code}' localhost:8090$p)"; done
   kill $JAR_PID      # stop exactly the process you started
   ```
   Expected: `/` 200 HTML, `/work` 200 HTML (SPA forward), `/api/v1/landing` 200 JSON with `"lang":"vi"`, `/api/v1/photos/zzz` 404 ProblemDetail.

4. **Deploy notes** — any host with Java 21: `java -jar portfolio-*.jar`, `PORT` env sets the port, health probes at `/actuator/health/liveness` and `/readiness`. Put a TLS reverse proxy/CDN in front and cache `/assets/*` (hashed filenames) aggressively.

## Known pitfalls
- Windows: `npm ci` fails with EPERM (-4048) while the Vite dev server is running, so the profile uses `npm install`.
- `npm` is resolved as `npm.cmd` on Windows through the auto-activated `windows` profile.
