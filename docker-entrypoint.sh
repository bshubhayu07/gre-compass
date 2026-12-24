#!/bin/sh
set -eu

echo "Waiting for PostgreSQL database..."
ATTEMPTS=0
MAX_ATTEMPTS=30
until prisma db push --schema=prisma/schema.postgres.prisma --skip-generate >/dev/null 2>&1; do
  ATTEMPTS=$((ATTEMPTS + 1))
  if [ "$ATTEMPTS" -ge "$MAX_ATTEMPTS" ]; then
    echo "ERROR: Database did not become ready after ${MAX_ATTEMPTS} attempts."
    exit 1
  fi
  sleep 2
done

echo "Database ready. Generating PostgreSQL Prisma client if needed..."
prisma generate --schema=prisma/schema.postgres.prisma >/dev/null 2>&1 || true

echo "Seeding idempotent GRE Compass dataset..."
tsx prisma/seed.ts

echo "Starting GRE Compass Next.js server..."
exec node server.js
