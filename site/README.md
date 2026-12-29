# Recover clientjs.org

The [release workflow](../RELEASING.md) deploys stable releases to the `clientjs-org` Worker.
The demo uses the release's `/dist/client.base.min.js`.
Keep the historical `/js/client.min.js` unchanged. Replacing it can change saved fingerprints.

## Check or restore the site

1. Open the failed deployment log and find **Previous Worker versions**.
2. In Cloudflare, open **Workers & Pages → clientjs-org → Deployments** in the account that owns `clientjs.org`.
3. Compare the active deployment with the failed run ID and attempt number.
   If a newer deployment is active, stop. If the previous version already serves all traffic, skip step 4.
4. Roll back to the recorded version. Confirm that it serves 100% of traffic.
5. Use the matching site revision. For 1.0.0, use the automation merge commit. From the repository root, run these commands in Bash.
   Use the version that should be live. Stop if any check fails.

```bash
set -euo pipefail
npm ci
npx --no-install playwright install chromium
version=$(node -p 'require("./package.json").version')
stage=$(mktemp -d)
git fetch origin gh-pages
npm pack "clientjs@$version" --ignore-scripts --pack-destination "$stage"
bash scripts/stage-site.sh "$stage/clientjs-$version.tgz" "$stage/public"
bash scripts/check-site.sh "$stage/public"
```

If DNS or TLS fails, check zone activation, custom domains and certificate status.
A Worker rollback does not restore DNS records.
