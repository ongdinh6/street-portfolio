#!/usr/bin/env bash
# Starts backend (:8080) and frontend (:5173); Ctrl+C stops both.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"

(cd "$ROOT/backend" && ./mvnw spring-boot:run) &
BACK=$!
(cd "$ROOT/frontend" && { [ -d node_modules ] || npm install; } && npm run dev) &
FRONT=$!

trap 'kill $BACK $FRONT 2>/dev/null' INT TERM EXIT
echo "Backend  -> http://localhost:8080/api/v1/landing"
echo "Frontend -> http://localhost:5173  (?lang=en | ?lang=vi)"
wait
