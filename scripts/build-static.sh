#!/usr/bin/env bash
# Build a GitHub-Pages-ready static export (demo mode).
set -euo pipefail
cd "$(dirname "$0")/.."

cp "app/(auth)/actions.ts" "app/(auth)/actions.ts.orig"
printf 'export * from "./actions.static";\n' > "app/(auth)/actions.ts"
cp "app/auth/callback/route.ts" "app/auth/callback/route.ts.orig"
cp "app/auth/callback/route.static.ts" "app/auth/callback/route.ts"
trap 'mv "app/(auth)/actions.ts.orig" "app/(auth)/actions.ts"; mv "app/auth/callback/route.ts.orig" "app/auth/callback/route.ts"' EXIT

NEXT_PUBLIC_LIFEOS_STATIC=1 npm run build
echo "Static export written to out/"
