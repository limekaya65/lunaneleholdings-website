#!/usr/bin/env bash
# Schedule this on a private runner with exclusive access to the entity's backup destination.
set -euo pipefail
umask 077
if [[ $# != 4 ]]; then
  echo "Usage: backup.sh GENERATED_CONFIG ENTITY_DATABASE AGE_RECIPIENT DESTINATION_DIRECTORY" >&2
  exit 2
fi
config=$1
database=$2
recipient=$3
destination=$4
[[ "$database" =~ ^lunanele-enterprise-[a-z0-9-]+$ ]] || exit 2
[[ -d "$destination" && -w "$destination" && -n "${PRIVATE_BACKUP_SCRATCH:-}" ]] || exit 2

node --input-type=module - "$config" "$database" <<'JS'
import { readFileSync } from "node:fs";
const config = JSON.parse(readFileSync(process.argv[2], "utf8"));
const binding = config.d1_databases?.[0];
if (config.d1_databases?.length !== 1 || binding.binding !== "ENTITY_DB" ||
    binding.database_name !== process.argv[3] || !config.name?.startsWith("lunanele-enterprise-")) process.exit(2);
JS

scratch=$(mktemp -d "$PRIVATE_BACKUP_SCRATCH/lunanele.XXXXXXXX")
archive=$(mktemp "$destination/.backup.XXXXXXXX")
trap 'rm -rf -- "$scratch"; rm -f -- "$archive"' EXIT
npx --yes wrangler@4.170.0 d1 export "$database" --config "$config" --remote --output "$scratch/export.sql"
age -r "$recipient" -o "$archive" "$scratch/export.sql"
mv -- "$archive" "$destination/$database-$(date -u +%Y%m%dT%H%M%SZ)-${archive##*.}.sql.age"
