#!/usr/bin/env bash
# Start a throwaway Postgres for the RLS test suite.
#
# The suite needs a database it may drop and recreate, and a superuser that can
# SET ROLE into anon/authenticated. A local cluster is the cheapest way to get
# both. CI can skip this entirely and point PGHOST/PGPORT/PGUSER at a service
# container instead.
set -euo pipefail

PGBIN="${PGBIN:-/usr/lib/postgresql/16/bin}"
PGDATA="${PGDATA:-/var/lib/postgresql/yakoot-test}"
PGPORT="${PGPORT:-5432}"
PGSOCKET="${PGSOCKET:-/tmp}"

if [ ! -d "$PGDATA/base" ]; then
  echo "initdb -> $PGDATA"
  mkdir -p "$PGDATA"
  chown postgres:postgres "$PGDATA"
  chmod 700 "$PGDATA"
  su postgres -c "$PGBIN/initdb -D $PGDATA -U postgres --auth=trust" >/dev/null
fi

if su postgres -c "$PGBIN/pg_isready -h $PGSOCKET -p $PGPORT" >/dev/null 2>&1; then
  echo "postgres already accepting connections on $PGSOCKET:$PGPORT"
else
  su postgres -c "$PGBIN/pg_ctl -D $PGDATA -l $PGDATA/server.log -o '-p $PGPORT -k $PGSOCKET' start"
fi

su postgres -c "$PGBIN/pg_isready -h $PGSOCKET -p $PGPORT"
