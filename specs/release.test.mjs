import assert from 'node:assert/strict';
import { test } from 'node:test';
import { planRelease } from '../scripts/release.mjs';

test('only a matching, newer stable tag can advance latest', () => {
  const plan = (version, tag = 'v' + version) =>
    planRelease(tag, version, { latest: '1.2.0', next: '1.3.0-rc.1' }, ['1.2.0', '1.3.0-rc.1']);
  assert.deepEqual(plan('1.3.0'), { publish: true, stable: true });
  assert.deepEqual(plan('1.3.0-rc.2'), { publish: true, stable: false });
  assert.deepEqual(plan('1.3.0-rc.1'), { publish: false, stable: false });
  assert.deepEqual(plan('1.2.0'), { publish: false, stable: true });
  for (const version of ['1.1.0', '1.3.0-rc.0', '1.3.0+metadata', '01.3.0']) {
    assert.throws(() => plan(version));
  }
  assert.throws(() => plan('1.3.0-rc.1', 'v1.3.0'));
});
