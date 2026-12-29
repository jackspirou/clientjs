#!/usr/bin/env bash
set -euo pipefail
cd site
cf=./node_modules/.bin/cf
message="ClientJS $GITHUB_REF_NAME run $GITHUB_RUN_ID.$GITHUB_RUN_ATTEMPT"
# Never overwrite a subsequent operator deployment.
active=$("$cf" workers deployments list --worker clientjs-org | jq -ce '.deployments[0]')
if [[ $(jq -r '.annotations["workers/message"]' <<< "$active") != "$message" ]]; then
  echo '::warning::The active deployment does not belong to this attempt. Check Cloudflare before recovery.'
  exit 1
fi
"$cf" workers deployments create --worker clientjs-org --strategy percentage --versions "$PREVIOUS"
"$cf" workers deployments list --worker clientjs-org | jq -e --argjson prev "$PREVIOUS" '.deployments[0].versions == $prev'
