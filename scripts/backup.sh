#!/usr/bin/env sh
set -eu
mkdir -p backups
stamp="$(date +%Y%m%d-%H%M%S)"
docker compose exec -T db sh -c 'pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB"' > "backups/rahino-db-$stamp.sql"
tar -czf "backups/rahino-uploads-$stamp.tar.gz" backend/uploads
echo "Backup created in ./backups"
