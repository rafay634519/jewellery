#!/usr/bin/env bash
# ==============================================================================
# Al Aisha Jewellers — PostgreSQL Automated Backup Script
# Usage: DIRECT_URL="postgresql://..." ./scripts/backup-db.sh
# ==============================================================================
set -euo pipefail

if [ -z "${DIRECT_URL:-}" ]; then
  echo "ERROR: DIRECT_URL environment variable is required."
  exit 1
fi

BACKUP_DIR="./backups"
mkdir -p "$BACKUP_DIR"

TIMESTAMP=$(date +"%Y-%m-%d_%H-%M-%S")
OUT_FILE="$BACKUP_DIR/al_aisha_backup_${TIMESTAMP}.sql.gz"

echo "Creating compressed PostgreSQL backup at $OUT_FILE ..."
pg_dump "$DIRECT_URL" --no-owner --no-acl | gzip > "$OUT_FILE"

echo "Backup completed successfully: $OUT_FILE"
