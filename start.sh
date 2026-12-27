#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "$0")"

# PowerShell starts a non-interactive shell, so nvm may be absent from PATH.
major=$(<.nvmrc)
if [[ $(node -v 2>/dev/null || true) != v"$major".* ]]; then
  for bin in "${XDG_DATA_HOME:-$HOME/.local/share}/walk-hoboken"/node-v"$major".*/bin \
             "${NVM_DIR:-$HOME/.nvm}"/versions/node/v"$major".*/bin; do
    if [[ -x "$bin/node" && -x "$bin/npm" ]]; then
      export PATH="$bin:$PATH"
      break
    fi
  done
fi

if [[ $(node -v 2>/dev/null || true) != v"$major".* ]] || ! command -v npm >/dev/null; then
  echo "Walk Hoboken needs Node.js $major and npm in Linux. With nvm, run 'nvm install' in this folder." >&2
  exit 1
fi

install=false
if [[ ${1:-} == --install ]]; then
  install=true
  shift
fi
if [[ ! -d node_modules || $install == true ]]; then
  npm ci --include=dev --include=optional
elif [[ ! -x node_modules/.bin/vite ]] || ! node -e "import('vite')" 2>/dev/null; then
  echo 'Vite is missing or incompatible. Reinstall with ./start.sh --install or .\start.cmd --install.' >&2
  exit 1
fi

exec npm run dev -- --host 127.0.0.1 "$@"
