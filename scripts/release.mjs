import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';
import semver from 'semver';
import pkg from '../package.json' with { type: 'json' };

export function planRelease(tag, version, tags, versions) {
  if (semver.valid(version) !== version || tag !== 'v' + version) {
    throw new Error('Expected a canonical v<package version> tag without build metadata');
  }
  const publish = !versions.includes(version);
  if (semver.lt(version, tags.latest) || (publish && tags.next && semver.lt(version, tags.next))) {
    throw new Error('Release would move an npm tag backwards');
  }
  return { publish, stable: !semver.prerelease(version) };
}

if (import.meta.main) {
  execFileSync('git', ['merge-base', '--is-ancestor', 'HEAD', 'origin/master']);
  const metadata = JSON.parse(execFileSync('npm', [
    'view', 'clientjs', 'dist-tags', 'versions', '--json', '--prefer-online',
  ]));
  const tags = metadata['dist-tags'];
  const plan = planRelease(process.env.GITHUB_REF_NAME, pkg.version, tags, metadata.versions);
  const outputs = { ...plan, version: pkg.version, latest: tags.latest, next: tags.next || '' };
  for (const [key, value] of Object.entries(outputs)) {
    appendFileSync(process.env.GITHUB_OUTPUT, key + '=' + value + '\n');
  }
}
