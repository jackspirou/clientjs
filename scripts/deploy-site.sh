#!/usr/bin/env bash
set -euo pipefail
cd site
cf=./node_modules/.bin/cf
message="ClientJS $GITHUB_REF_NAME run $GITHUB_RUN_ID.$GITHUB_RUN_ATTEMPT"
active() {
  "$cf" workers deployments list --worker clientjs-org | jq -ce '.deployments[0]'
}
before=$(active)
previous=$(jq -ce '.versions | select(length == 1 and .[0].percentage == 100)' <<< "$before")
echo "Previous Worker versions: $previous"
echo "previous=$previous" >> "$GITHUB_OUTPUT"
"$cf" deploy "$1" --message "$message"
