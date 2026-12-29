#!/usr/bin/env bash
set -euo pipefail
for url in http://clientjs.org/ https://www.clientjs.org/; do
  test "$(curl -fsSI --max-time 15 -o /dev/null -w '%{redirect_url}' "$url")" = https://clientjs.org/
done
for path in index.html dist/client.base.min.js dist/client.min.js dist/client.mjs js/client.min.js; do
  url="https://clientjs.org/$path"
  if [[ $path == index.html ]]; then url=https://clientjs.org/; fi
  curl -fsS --max-time 20 "$url" | cmp - "$1/$path"
done
CLIENTJS_SITE_URL=https://clientjs.org/ npm run test:docs -- --project=chromium
