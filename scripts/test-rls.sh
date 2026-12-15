#!/usr/bin/env bash
# Runs the Supabase migration and role tests against a throwaway local Postgres.
# Needs PostgreSQL 16 binaries. Touches no hosted project.
set -euo pipefail
PGBIN="${PGBIN:-/usr/lib/postgresql/16/bin}"
DIR="$(cd "$(dirname "$0")/.." && pwd)"
TMP="$(mktemp -d)"
trap '"$PGBIN/pg_ctl" -D "$TMP/data" stop -m fast >/dev/null 2>&1 || true; rm -rf -- "$TMP"' EXIT
"$PGBIN/initdb" -D "$TMP/data" -U postgres >/dev/null
"$PGBIN/pg_ctl" -D "$TMP/data" -o "-k $TMP -p 54329 -c listen_addresses=''" -l "$TMP/log" start >/dev/null
PSQL=(psql -h "$TMP" -p 54329 -U postgres -X -q -v ON_ERROR_STOP=1)
"${PSQL[@]}" -c "create database office"
"${PSQL[@]}" -d office -f "$DIR/supabase/tests/local_stub.sql"
"${PSQL[@]}" -d office -f "$DIR/supabase/migrations/0001_club_office.sql"
OUT="$(psql -h "$TMP" -p 54329 -U postgres -X -d office -f "$DIR/supabase/tests/rls_test.sql" 2>&1 | sed '/^\s*$/d')"
echo "$OUT"
PASS=$(grep -c '^ *PASS' <<<"$OUT" || true); FAIL=$(grep -cE '^ *FAIL|ERROR' <<<"$OUT" || true)
echo "pass $PASS, fail $FAIL"
[ "$FAIL" -eq 0 ]
