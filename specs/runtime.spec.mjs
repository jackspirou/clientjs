import { test, expect } from '@playwright/test';
import { resolve } from 'node:path';

const script = 'dist/client.base.min.js';

test('a later client cannot change an earlier user agent', async ({ page }) => {
  await page.addScriptTag({ path: script });
  expect(await page.evaluate(() => {
    const first = new ClientJS();
    const original = navigator.userAgent;
    Object.defineProperty(navigator, 'userAgent', { value: 'unknown' });
    const second = new ClientJS();
    return [first.getUserAgent() === original, second.getUserAgent(), second.getOS()];
  })).toEqual([true, 'unknown', undefined]);
});

test('construction works in the head and font detection waits for a body', async ({ page }) => {
  await page.route('https://example.test/client.js', route => route.fulfill({
    path: resolve(script), contentType: 'text/javascript',
  }));
  await page.setContent(`<head><script src="https://example.test/client.js"></script>
    <script>
      window.client = new ClientJS();
      try { client.getFonts(); } catch (e) { window.early = e.message; }
    </script></head><body></body>`);
  expect(await page.evaluate(() => window.early)).toContain('document.body');
  expect(await page.evaluate(() => {
    const before = document.body.childElementCount;
    window.client.getFonts();
    return document.body.childElementCount - before;
  })).toBe(0);
});

test('an opaque sandbox reports denied storage without throwing', async ({ page }) => {
  await page.setContent('<iframe sandbox="allow-scripts" srcdoc="<body></body>"></iframe>');
  const frame = page.frames()[1];
  await frame.addScriptTag({ path: script });
  expect(await frame.evaluate(() => {
    const client = new ClientJS();
    return [client.isLocalStorage(), client.isSessionStorage()];
  })).toEqual([false, false]);
});

for (const [timezoneId, offset] of [
  ['Asia/Kolkata', '+05:30'], ['Asia/Kathmandu', '+05:45'],
  ['America/St_Johns', '-03:30'], ['UTC', '+00'],
]) {
  test.describe(timezoneId, () => {
    test.use({ timezoneId });
    test('reports the signed winter offset', async ({ page }) => {
      await page.clock.setFixedTime(new Date('2026-01-15T12:00:00Z'));
      await page.addScriptTag({ path: script });
      expect(await page.evaluate(() => new ClientJS().getTimeZone())).toBe(offset);
    });
  });
}

test('failed font measurement leaves no probes in the document', async ({ page }) => {
  await page.addScriptTag({ path: script });
  expect(await page.evaluate(() => {
    const client = new ClientJS();
    Object.defineProperty(HTMLSpanElement.prototype, 'offsetWidth', {
      get() { throw new Error('measurement blocked'); },
    });
    try { client.getFonts(); }
    catch (error) { return [error.message, document.body.childElementCount]; }
  })).toEqual(['measurement blocked', 0]);
});
