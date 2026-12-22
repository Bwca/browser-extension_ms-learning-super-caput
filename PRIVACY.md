# Privacy Policy — Super Caput

_Last updated: December 21, 2026_

Super Caput does not collect, store, transmit, sell, or share any personal data.

## What the extension does

Super Caput runs only on Microsoft Learn training pages (`https://learn.microsoft.com/*`) and the embedded Learn video player (`https://learn-video.azurefd.net/*`). It finds the tutor's face inside the `<video>` element and draws a user-selected overlay over it.

## Face detection

Face detection runs entirely inside your browser, on your device:

- If your browser provides the native `FaceDetector` API, it is used locally.
- Otherwise, a small face detector bundled in the extension (pico.js) runs locally.
- Video frames are processed in memory only. They are never sent to the developer or any third party.

## Data stored locally

Your extension preferences (enabled state, mode, selected overlay, motion style, detection speed, padding, and manual overlay position) are stored in the browser's extension storage (`chrome.storage`). If you have browser sync enabled, the browser itself may sync these settings across your devices; the developer has no access to them.

Any custom overlay image you choose to upload is stored locally in the browser's extension storage and is never transmitted.

## Network requests, analytics, and remote code

- Super Caput makes no network requests.
- No analytics, telemetry, advertising, or tracking are used.
- No remote code is loaded or executed. All code is included in the extension package.

## Permissions

- **Storage** — stores your settings and, optionally, a custom overlay image locally.
- **Unlimited storage** — supports storing a user-provided custom overlay image locally (feature currently hidden/in development).
- **Host access to `learn.microsoft.com`** — injects the overlay script on Microsoft Learn training pages.
- **Host access to `learn-video.azurefd.net`** — injects the overlay script into the Learn video player iframe where the video element lives.

## Third-party components

The bundled face detector (pico.js) and facefinder cascade are by Nenad Markus and licensed under the MIT License. See `THIRD_PARTY_NOTICES.md` for details.

## Affiliation

Super Caput is an independent project and is not affiliated with, endorsed by, or sponsored by Microsoft.

## Contact

For privacy questions, open an issue in this repository or contact the publisher through the Chrome Web Store listing.
