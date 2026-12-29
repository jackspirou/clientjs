# ClientJS

ClientJS reads browser information and calculates a 32-bit fingerprint on request.
A fingerprint can change when browser settings, fonts, display geometry or privacy protections change.
Different devices can produce the same number. Never use it to authenticate a person.

## Install

```sh
npm install clientjs@1.0.0
```

Import the package from a module or use `const { ClientJS } = require('clientjs')`.
Imports work during server rendering. Construct the client in the browser.
The package includes TypeScript declarations. Read the [migration guide](MIGRATION.md) before upgrading an application with saved fingerprints.

```js
import { ClientJS } from 'clientjs';

function readBrowser() {
  const client = new ClientJS();
  return client.getBrowser();
}
```

For a script tag, use either browser bundle. Place this example inside the body.

```html
<script src="https://cdn.jsdelivr.net/npm/clientjs@1.0.0/dist/client.base.min.js"
        integrity="sha384-JHQu5oLqKkNx9VuW7QOmXnNuCVzKQX3fODWM3sSJcHNVaTpjK9XIHtdM3JxZzTGz" crossorigin="anonymous"></script>
<button id="inspect">Read browser</button>
<script>
  document.getElementById('inspect').onclick = () => {
    console.log(new ClientJS().getBrowser());
  };
</script>
```

## Fingerprints and privacy

Call `client.getFingerprint()` only when your application needs the result.
It synchronously reads user-agent, display, plugin, font, storage, timezone, language, cookie and canvas values.
Font measurement can block rendering. ClientJS does not send the result to a server.
Tell users what your application collects and how it uses the data.

Use `client.getCustomFingerprint('custom', 'fingerprint')` to choose inputs.
Pass strings in a consistent order. Parser updates can change derived fields.
When the browser hides device or OS details, a getter can return `undefined`.
A user-agent string alone cannot reliably distinguish Windows 10 from Windows 11.

## Browser support

The test suite runs on the Chromium, Firefox and WebKit versions pinned by Playwright.
Use a modern browser with native classes and private fields.
The browser scripts expose `window.ClientJS`. Both script names load the same API.
Wait until `document.body` exists before using any font or default fingerprint method.

## API

```js
const client = new ClientJS();
client.getSoftwareVersion();
client.getBrowserData();
client.getFingerprint();
client.getCustomFingerprint('custom', 'fingerprint');

client.getUserAgent();
client.getUserAgentLowerCase();

client.getBrowser();
client.getBrowserVersion();
client.getBrowserMajorVersion();
client.isIE();
client.isChrome();
client.isFirefox();
client.isSafari();
client.isMobileSafari();
client.isOpera();

client.getEngine();
client.getEngineVersion();

client.getOS();
client.getOSVersion();
client.isWindows();
client.isMac();
client.isLinux();
client.isUbuntu();
client.isSolaris();

client.getDevice();
client.getDeviceType();
client.getDeviceVendor();

client.getCPU();

client.isMobile();
client.isMobileMajor();
client.isMobileAndroid();
client.isMobileOpera();
client.isMobileWindows();
client.isMobileBlackBerry();

client.isMobileIOS();
client.isIphone();
client.isIpad();
client.isIpod();

client.getScreenPrint();
client.getColorDepth();
client.getCurrentResolution();
client.getAvailableResolution();
client.getDeviceXDPI();
client.getDeviceYDPI();

client.getPlugins();

client.getMimeTypes();
client.isMimeTypes();

client.isFont();
client.getFonts();

client.isLocalStorage();
client.isSessionStorage();
client.isCookie();

client.getTimeZone();

client.getLanguage();
client.getSystemLanguage();

client.isCanvas();
client.getCanvasPrint();
```

## Develop

Use the Node version in `.node-version` and its bundled npm.

```sh
npm ci
npx playwright install chromium firefox webkit
npm run checks
```

Open `site/index.html` after building for the local demo.
Run `npm run lint` for automatic fixes. The checks leave source files unchanged.
Build artifacts go into the npm tarball. Keep them out of Git.

## Release

The npm trusted publisher for `clientjs` is `jackspirou/clientjs`, workflow `release.yml`,
environment `npm`. Run **Publish candidate** on `master` to check authentication without publishing.

1. Check the version, changelog, notices and script integrity value.
2. Tag the reviewed commit as `v<package version>` and publish the GitHub release for that tag.
3. Wait for **Publish candidate** to test the package and publish the tested tarball to npm under `next`
   with provenance. To retry a failed publish, first confirm the version is absent from npm,
   then run the workflow on the same tag.
4. Verify registry integrity and consumer imports before running `npm dist-tag add clientjs@<version> latest`.
   If verification fails, leave the previous stable tag in place and prepare a corrected patch.

## Licensing

ClientJS uses the [Apache License 2.0](LICENSE). See [third-party notices](NOTICE).
Earlier work includes [Valve fingerprintjs](https://github.com/Valve/fingerprintjs) and [Detect Mobile Browsers](https://detectmobilebrowsers.com/).
