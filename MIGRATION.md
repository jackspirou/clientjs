# Upgrade from 0.2.x to 1.0

## Check saved fingerprints first

Keep the old result and its algorithm version when you adopt 1.0.
A result can change even on the same device.

| Input | 0.2.x | 1.0 |
| --- | --- | --- |
| Fractional timezone | Loses parts of the offset | Reports values such as `+05:45` and `-03:30` |
| Whole-hour timezone | Signed hours such as `+02` | Unchanged |
| Denied storage access | Reports true on a security exception | Reports false |
| Font checks | Measures each fallback in sequence | Measures one hidden group per call |
| Custom hash | Appends a separator after each argument | Unchanged for the same strings |

A true storage flag means the getter returned a storage object. Writes can still fail.
Fonts, browser privacy controls, canvas output and screen geometry can change between visits.
The browser can hide a user agent or omit device details.

1. Compare both releases on representative test pages, including restricted frames and web fonts.
2. Keep the algorithm version alongside new values in your application.
3. Use an independent account or session link to associate records across versions.
4. If verification fails, return to your previous patched release and preserve existing records.

## Update imports and plugin calls

| Previous usage | Change |
| --- | --- |
| `import { ClientJS } from 'clientjs'` | Keep the named import. The package now supplies ESM and declarations. |
| `const { ClientJS } = require('clientjs')` | Keep the named export. Construct the client in a browser. |
| `clientjs/src/client.base` or `clientjs/dist/client.base.min` | Both paths still resolve with and without `.js`. Prefer the package root. |
| Script tags for `dist/client.min.js` or `dist/client.base.min.js` | Both files expose the same constructor. Use the npm package or a versioned npm CDN URL. |
| Java or Flash bundles and other internal source paths | Replace with the package root. The exports map limits supported subpaths. |
| `isJava`, `getJavaVersion`, `isFlash`, `getFlashVersion`, `isSilverlight`, `getSilverlightVersion` | Remove these calls. The library no longer loads plugin detectors. |
| Bower, Git tags or raw GitHub URLs | Migrate to npm. Git no longer tracks generated bundles. Run `npm ci` and `npm run build` for local builds. |
| `@types/clientjs` | Remove the separate declarations after the upgrade. The package supplies its own. |

Constructing the client before the body exists now works.
Wait for `document.body` before calling `getFonts()`, `isFont()` or `getFingerprint()`.
Each instance has its own parser result. Imports work during server rendering.

## Website script users

The old `clientjs.org/js/client.min.js` script reports 0.1.9 and uses a localized timezone name.
Check each field before switching to npm. A change to the library package does not upgrade the old URL.
