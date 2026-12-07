#!/usr/bin/env bash
# ZCode Sites start.sh for STMS (Next.js standalone). Runs in the foreground on 0.0.0.0:3000.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")"

export NODE_ENV=production
export PORT="${PORT:-3000}"
# Next.js standalone binds to HOSTNAME.
export HOST=0.0.0.0 HOSTNAME=0.0.0.0
# The instance has 1 GB; leave headroom for non-heap memory.
export NODE_OPTIONS="${NODE_OPTIONS:---max-old-space-size=768}"
# Writable but temporary storage (lost when the instance is recycled).
# STMS writes its JSON database to $DATA_DIR/stms-data/db.json; it is
# re-seeded deterministically on first request after a restart.
export DATA_DIR="${DATA_DIR:-$PWD/data}"
mkdir -p "$DATA_DIR"

# Next.js standalone entry (staged with its traced node_modules at stms/).
exec node stms/server.js
