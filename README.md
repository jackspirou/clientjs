# ClientJS

ClientJS reads browser information and calculates a 32-bit fingerprint on request.
A fingerprint can change when browser settings, fonts, display geometry or privacy protections change.
Different devices can produce the same number. Never use it to authenticate a person.

## Install

This branch prepares the 0.2.2 release. Use the versioned URLs below after publication.

```sh
npm install clientjs@0.2.2
```

Import the package from a module or use `const { ClientJS } = require('clientjs')`.
On a server, import only. Construct the client in the browser after the document body exists.

```js
import { ClientJS } from 'clientjs';

function readBrowser() {
  const client = new ClientJS();
  return client.getBrowser();
}
```

For a script tag, use the base build. Place this example inside the body.

```html
<script src="https://cdn.jsdelivr.net/npm/clientjs@0.2.2/dist/client.base.min.js"
        integrity="sha384-Nqx2McHz0wdJyQhKl6NutDNyFI/Ayhh21M0X8/bmkNCI5TPILtTbqdRQzIIpddeQ" crossorigin="anonymous"></script>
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

## Browser bundles

| File under `dist/` | Java version | Flash version |
| --- | --- | --- |
| `client.base.min.js` | Throws | Throws |
| `client.min.js` | Included | Included |
| `client.java.min.js` | Included | Throws |
| `client.flash.min.js` | Throws | Included |

Browser bundlers select the base build. The CommonJS entry retains both plugin vendors for compatibility.
Those vendors may insert elements during browser import. Prefer the base build.

Migrate Bower and plugin consumers to npm and the base API before 1.0.
The old website script uses a different timezone format. Switch only after checking stored fingerprint compatibility.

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
client.isJava();
client.getJavaVersion(); // functional only in java and full builds, throws an error otherwise
client.isFlash();
client.getFlashVersion(); // functional only in flash and full builds, throws an error otherwise
client.isSilverlight();
client.getSilverlightVersion();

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
Keep generated bundles and maps in sync for 0.2.x Git consumers.

## Release

1. Check the version, changelog, notices and script integrity value.
2. Create the matching version tag from a reviewed commit.
3. Configure npm trusted publishing for `release.yml` and the protected `npm` environment.
4. Run **Publish candidate** on that tag. The workflow tests the package before publishing under `next`.
5. Verify registry integrity and consumer imports before promoting to `latest`.
6. If verification fails, leave the previous stable tag in place and prepare a corrected patch.

## Licensing

ClientJS uses the [Apache License 2.0](LICENSE). See [third-party notices](NOTICE).
Earlier work includes [Valve fingerprintjs](https://github.com/Valve/fingerprintjs) and [Detect Mobile Browsers](https://detectmobilebrowsers.com/).
