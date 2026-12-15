#!/usr/bin/env bash
set -eo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
if [[ ! -s "$NVM_DIR/nvm.sh" ]]; then
  echo "NVM is required: https://github.com/nvm-sh/nvm" >&2
  exit 1
fi
# --no-use avoids selecting the default version.
source "$NVM_DIR/nvm.sh" --no-use
if ! nvm use; then
  nvm install
  nvm use
fi
node --version
npm --version
# Invalidate dependencies when the lockfile, manifest, Node or npm changes.
fingerprint="$( { sha256sum package.json package-lock.json; node --version; npm --version; } | sha256sum | cut -d ' ' -f1)"
stamp=node_modules/.flowio-build-fingerprint
if [[ ! -f "$stamp" ]] || [[ "$(cat "$stamp")" != "$fingerprint" ]] || [[ ! -x node_modules/.bin/vitest ]] || [[ ! -x node_modules/.bin/esbuild ]] || [[ ! -x node_modules/.bin/tsc ]]; then
  npm ci --no-audit --no-fund
  printf '%s\n' "$fingerprint" > "$stamp"
fi
case "${1:-build}" in
  build) npm test; npm run build ;;
  check) npm run check ;;
  test) npm test ;;
  audit)
    status=0
    npm audit || status=$?
    npm audit --omit=dev || status=$?
    exit "$status"
    ;;
  *) echo "Usage: $0 [build|check|test|audit]" >&2; exit 2 ;;
esac
