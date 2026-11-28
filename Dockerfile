# syntax=docker/dockerfile:1
# Multi-stage build: React SPA -> Spring Boot jar (SPA bundled in classpath:/static) -> slim JRE image.

# ---------- 1. Frontend ----------
FROM node:22-alpine AS frontend
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/ ./
RUN npm run build

# ---------- 2. Backend ----------
FROM eclipse-temurin:21-jdk AS backend
WORKDIR /app/backend
COPY backend/.mvn .mvn
COPY backend/mvnw backend/pom.xml ./
RUN chmod +x mvnw && ./mvnw -B -ntp -q dependency:go-offline
COPY backend/src src
COPY --from=frontend /app/frontend/dist src/main/resources/static
RUN ./mvnw -B -ntp -q package -DskipTests \
 && cp target/portfolio-*.jar /app/app.jar

# ---------- 3. Runtime ----------
FROM eclipse-temurin:21-jre-alpine
RUN addgroup -S app && adduser -S app -G app
WORKDIR /app
# Dashboard content store + uploads. Mount a persistent volume here, or edits are lost when the container is replaced.
RUN mkdir -p /app/data && chown app:app /app/data
VOLUME /app/data
COPY --from=backend /app/app.jar app.jar
USER app

# PORT is injected by most hosts (Render uses 10000); application.properties reads ${PORT:8080}.
# Memory flags keep the JVM inside small instances (e.g. Render free = 512 MB).
ENV PORT=8080 \
    PORTFOLIO_DATA_DIR=/app/data \
    JAVA_OPTS="-XX:MaxRAMPercentage=75 -XX:+UseSerialGC -Xss512k -XX:TieredStopAtLevel=1"
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 \
  CMD wget -qO- "http://localhost:${PORT}/actuator/health" | grep -q UP || exit 1
ENTRYPOINT ["sh", "-c", "exec java $JAVA_OPTS -jar /app/app.jar"]
