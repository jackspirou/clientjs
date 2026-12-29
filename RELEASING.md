# Release ClientJS

Pushing a version tag approves publication. Only repository admins can create release tags.
GitHub blocks changes and deletions. Push one tag at a time and wait for the run to finish.

## Prepare the release

1. Open a pull request against `master`. Set the version in the package and lockfile with
   `npm version <version> --no-git-tag-version`. Use a version above both npm tags.
   Check them with `npm view clientjs dist-tags`.
2. Update the changelog, notices and README examples. Check the browser script integrity value
   after `npm run build` with `openssl dgst -sha384 -binary dist/client.base.min.js | openssl base64 -A`.
3. Merge the reviewed change after **Checks** passes.
4. Confirm that the commit and version below match the release you intend to publish.

```sh
git fetch origin master
git log -1 --oneline origin/master
version=$(git show origin/master:package.json | node -p 'JSON.parse(require("node:fs").readFileSync(0)).version')
echo "v$version"
```

5. Tag that commit and push only the new tag.

```sh
git tag -a "v$version" origin/master -m "ClientJS $version" &&
git push origin "refs/tags/v$version"
```

6. Follow [Release](https://github.com/jackspirou/clientjs/actions/workflows/release.yml).
   Enable GitHub Actions failure notifications for your account.

## What the workflow does

The tag must match the package version and point to a commit on `master`.
The workflow rejects build metadata and prevents npm tag downgrades.
It runs the full checks, installs the packed artifact in a clean project and previews the site build.

The workflow publishes the tested tarball once under `next` with provenance.
It downloads that version from npm, compares every byte and repeats the consumer import tests.
A prerelease such as `v1.1.0-rc.1` ends here.

For a stable tag such as `v1.1.0`, the workflow moves `latest` to the verified version.
It generates GitHub release notes and checks the uploaded tarball and bundles before publishing the release.
It deploys the same bundles to Cloudflare and checks redirects, HTTPS, file contents and the browser demo.

## Recover a failed run

- If a service times out, use **Re-run all jobs** on the original tag run.
  The workflow checks current npm tags and reuses an existing version only if the bytes match.
  It resumes missing uploads on a draft release. Stop if a newer release exists.
- If the registry or import check fails, inspect the log before retrying.
  The workflow leaves `latest` unchanged. For a package defect, release a corrected patch.
- If a GitHub asset differs, check the draft against the tested tarball before repairing the draft.
  Never replace a published artifact.
- After three failed site checks, the workflow tries to restore the previous Worker version.
  It stops if a different deployment serves traffic. Check the rollback step.
  For a cancellation, timeout or failed rollback, follow the [site recovery procedure](site/README.md).
  Site rollback leaves npm and GitHub Releases unchanged.

## Credentials

The npm trusted publisher uses `jackspirou/clientjs`, `release.yml` and the `npm` environment.
It needs both publish and dist-tag access. Run **Release** manually on `master` to check
the identity exchange without publishing. This check does not exercise write permissions.

The GitHub `cloudflare` environment accepts release tags only.
It holds the `CLOUDFLARE_ACCOUNT_ID` variable and `CLOUDFLARE_API_TOKEN` secret.
The account token needs Workers Scripts Write for the target account,
plus Zone Read and Workers Routes Write for `clientjs.org`.
