#!/usr/bin/env bash
set -euo pipefail
version=$1
stage=$(mktemp -d)
trap 'rm -rf "$stage"' EXIT
file="clientjs-$version.tgz"

# A newly published version can take a few seconds to reach the read endpoint.
for delay in 0 3 6 12 24; do
  sleep "$delay"
  if npm pack "clientjs@$version" --ignore-scripts --prefer-online --fetch-retries=1 --pack-destination "$stage"; then
    break
  fi
done
cmp "$file" "$stage/$file"
CLIENTJS_TARBALL="$stage/$file" node --test specs/package.test.mjs
