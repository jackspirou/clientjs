import { test, expect } from '@playwright/test';
import pkg from '../package.json' with { type: 'json' };

test('the local demo displays the release and fingerprint only on request', async ({ page }) => {
  await page.goto(process.env.CLIENTJS_SITE_URL || new URL('../site/index.html', import.meta.url).href);
  await expect(page.locator('output')).toBeEmpty();
  await page.getByRole('button').click();
  const text = await page.locator('output').innerText();
  const [version, result] = text.split(' · ');
  expect(version).toBe('ClientJS ' + pkg.version);
  expect(result).toMatch(/^\d+$/);
});
