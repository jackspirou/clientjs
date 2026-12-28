import { test, expect } from '@playwright/test';
import pkg from '../package.json' with { type: 'json' };

const base = 'dist/client.base.min.js';
test('reports the installed version', async ({ page }) => {
  await page.addScriptTag({ path: base });
  expect(await page.evaluate(() => new ClientJS().getSoftwareVersion())).toBe(pkg.version);
});

test('ignores inherited array properties during script load and construction', async ({ page }) => {
  await page.evaluate(() => { Array.prototype.extra = function () {}; });
  await page.addScriptTag({ path: base });
  expect(await page.evaluate(() => new ClientJS().getUserAgent())).toBe(await page.evaluate(() => navigator.userAgent));
});

test('missing plugins yield an empty list', async ({ page }) => {
  await page.addScriptTag({ path: base });
  expect(await page.evaluate(() => {
    Object.defineProperty(navigator, 'plugins', { value: undefined });
    return new ClientJS().getPlugins();
  })).toBe('');
});

for (const failure of ['no context', 'blocked export']) {
  test(`canvas returns an empty string with ${failure}`, async ({ page }) => {
    await page.addScriptTag({ path: base });
    expect(await page.evaluate(mode => {
      if (mode === 'no context') HTMLCanvasElement.prototype.getContext = () => null;
      else HTMLCanvasElement.prototype.toDataURL = () => { throw new DOMException('denied', 'SecurityError'); };
      return new ClientJS().getCanvasPrint();
    }, failure)).toBe('');
  });
}

test('a longer user agent preserves the 0.2.1 fingerprint boundary', async ({ page }) => {
  await page.addScriptTag({ path: base });
  const values = await page.evaluate(() => {
    const prefix = 'x'.repeat(255);
    return [prefix, '  ' + prefix + 'y'.repeat(300)].map(value => {
      Object.defineProperty(navigator, 'userAgent', { value, configurable: true });
      const client = new ClientJS();
      return [client.getUserAgent(), client.getFingerprint()];
    });
  });
  expect(values[0][0]).toBe('x'.repeat(255));
  expect(values[1]).toEqual(values[0]);
});
