#!/usr/bin/env bash
# Installs the pinned packages, then builds one flattened View with and without --dry-run.
# Exit 1 while the written build counts it twice, 0 once it counts it once, 2 when a step fails.
set -u
npm ci --no-audit --no-fund --loglevel=error || exit 2
node repro.mjs
