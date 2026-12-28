import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

test('a clean consumer can install and import the package without browser globals', t => {
  const cwd = mkdtempSync(join(tmpdir(), 'clientjs-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  writeFileSync(join(cwd, 'package.json'), '{"private":true}');
  const [pack] = JSON.parse(execFileSync('npm', ['pack', '--json', '--ignore-scripts', '--pack-destination', cwd]));
  execFileSync('npm', ['install', '--no-audit', '--no-fund', './' + pack.filename], { cwd });
  assert.equal(existsSync(join(cwd, 'node_modules/clientjs/sauce.json')), false);
  execFileSync(process.execPath, ['--input-type=module', '-e', `
    import assert from 'node:assert/strict';
    import { ClientJS } from 'clientjs';
    assert.throws(() => new ClientJS(), /in a browser/);
    for (const path of ['src/client.base', 'dist/client.base.min', 'dist/client.min']) {
      for (const suffix of ['', '.js']) {
        assert.equal(typeof (await import('clientjs/' + path + suffix)).ClientJS, 'function');
      }
    }
  `], { cwd });
  for (const options of [[], ['--no-experimental-global-navigator']]) {
    execFileSync(process.execPath, [...options, '-e', `
      const assert = require('node:assert/strict');
      for (const entry of ['clientjs', 'clientjs/src/client.base', 'clientjs/dist/client.base.min']) {
        assert.equal(typeof require(entry).ClientJS, 'function');
      }
    `], { cwd });
  }
});
