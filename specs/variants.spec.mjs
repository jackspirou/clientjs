import { test, expect } from '@playwright/test';
import UAParser from 'ua-parser-js';

for (const variant of ['client', 'client.base', 'client.java', 'client.flash']) {
  test(variant + ' exposes the expected browser, plugin and fingerprint APIs', async ({ page }) => {
    await page.addScriptTag({ path: 'dist/' + variant + '.min.js' });
    const result = await page.evaluate(() => {
      const client = new ClientJS();
      function plugin(method) {
        try { return typeof client[method](); }
        catch (error) { return error.message; }
      }
      return {
        version: client.getSoftwareVersion(),
        data: client.getBrowserData(),
        ua: client.getUserAgent(),
        lower: client.getUserAgentLowerCase(),
        browser: [client.getBrowser(), client.getBrowserVersion(), client.getBrowserMajorVersion()],
        flags: ['IE', 'Chrome', 'Firefox', 'Safari', 'Opera'].map(name => client['is' + name]()),
        canvas: client.getCanvasPrint(),
        fingerprint: client.getFingerprint(),
        custom: client.getCustomFingerprint('custom', 'fingerprint'),
        changed: client.getCustomFingerprint('custom', 'fingerprint :)'),
        java: plugin('getJavaVersion'),
        flash: plugin('getFlashVersion'),
      };
    });
    const parsed = new UAParser(await page.evaluate(() => navigator.userAgent)).getResult();
    expect(typeof result.version).toBe('string');
    expect(result.data).toEqual(parsed);
    expect(result.ua).toBe(parsed.ua);
    expect(result.lower).toBe(parsed.ua.toLowerCase());
    expect(result.browser).toEqual([parsed.browser.name, parsed.browser.version, parsed.browser.major]);
    expect(result.flags).toEqual(['IE', 'Chrome', 'Firefox', 'Safari', 'Opera'].map(name =>
      parsed.browser.name === name || (name === 'Chrome' && parsed.browser.name === 'Chrome Headless')
      || (name === 'Safari' && parsed.browser.name === 'Mobile Safari')));
    expect(typeof result.canvas).toBe('string');
    expect(typeof result.fingerprint).toBe('number');
    expect(result.custom).toBe(166029777);
    expect(result.custom).not.toBe(result.fingerprint);
    expect(result.changed).not.toBe(result.custom);
    for (const plugin of ['java', 'flash']) {
      if (variant === 'client' || variant === 'client.' + plugin) expect(result[plugin]).toBe('string');
      else expect(result[plugin]).toMatch(/^Please use .+ if you need this functionality!$/);
    }
  });
}
