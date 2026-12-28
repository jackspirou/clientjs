# Deploy clientjs.org

Cloudflare Workers Static Assets serves the demo and the browser bundles.
The demo uses `/dist/client.base.min.js` from the matching npm release.
Existing applications can still load `/js/client.min.js` from the original site.
Keep that file unchanged because a replacement can change saved fingerprints.

## Prepare the files

Use Bash at the repository root with Git, npm and the Cloudflare CLI installed.
Use a checkout with the site configuration and the intended release version.
Stop if a command fails or the package version differs from the intended release.

```bash
set -euo pipefail
version=$(node -p 'require("./package.json").version')
legacy=49de5eba481599f1ef884aa2b1b84f7b354f26fa
git cat-file -e "$legacy^{commit}" || git fetch origin gh-pages
stage=$(mktemp -d)
mkdir "$stage/public"
git archive "$legacy" css img js | tar -x -C "$stage/public"
cp site/index.html site/_headers "$stage/public/"
npm pack "clientjs@$version" --ignore-scripts --pack-destination "$stage"
tar -xzf "$stage/clientjs-$version.tgz" -C "$stage/public" --strip-components=1 package/dist
cd site
cf deploy "$stage/public" --dry-run
```

## Publish and verify

1. Check `cf auth whoami` and confirm the account owns the active `clientjs.org` zone.
2. Check that the dry run targets `clientjs-org` and includes only public files. Record the current deployment in the Cloudflare dashboard for recovery.
3. Run `cf deploy "$stage/public"` in the same shell. Confirm both custom domains appear in the output.
4. Open [the site](https://clientjs.org/). The result should remain empty until you press **Calculate fingerprint**. Confirm the displayed version matches the release.
5. Check that HTTP and www redirect to HTTPS on the root domain. Compare the scripts with the staged copies.

```bash
curl -fsSI http://clientjs.org/
curl -fsSI https://www.clientjs.org/
for file in dist/client.base.min.js js/client.min.js; do
  curl -fsS "https://clientjs.org/$file" | cmp - "$stage/public/$file"
done
```

If the deployment breaks the site, roll back to the recorded version in **Workers & Pages → clientjs-org → Deployments**.
Repeat the checks. If DNS or TLS fails, check zone activation, custom domains and certificate status separately.
A Worker rollback does not restore DNS records.
