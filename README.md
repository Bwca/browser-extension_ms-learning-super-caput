# Super Caput

A browser extension that covers the AI tutor's face in Microsoft Learn training videos with a selectable overlay — pumpkin, bucket, paper bag, cardboard box, lamp shade, metal trash can, retro CRT TV, or robot head. Face tracking runs entirely locally with no external requests.

![Super Caput popup and Bucket overlay](store/screenshots/01-popup-and-masks.png)

## Features

- **8 selectable overlay masks** — Pumpkin, Bucket, Paper bag, Cardboard box, Lamp shade, Metal trash can, Retro CRT TV, and Robot head.
- **Automatic face tracking** — follows the tutor anywhere in the video frame.
- **Motion styles** — Smooth, Stable (less wobble), or No movement (fixed).
- **Detection speed controls** — scan interval, hide delay, and fade-out duration.
- **Padding control** — adjust how much of the face the mask covers.
- **Manual fallback** — drag the overlay into place and resize it with the mouse wheel; the position is saved.
- **Recalibrate / Reset position** — quick adjustments from the popup.
- **Scoped to Microsoft Learn** — runs only on `learn.microsoft.com` and the Learn video player iframe.

## Overlay masks

| | | | |
|---|---|---|---|
| <img src="screenshots/01-pumpkin.png" width="220" alt="Pumpkin overlay"> | <img src="screenshots/02-popup-bucket.png" width="220" alt="Popup controls with Bucket overlay"> | <img src="screenshots/03-paper-bag.png" width="220" alt="Paper bag overlay"> | <img src="screenshots/04-cardboard-box.png" width="220" alt="Cardboard box overlay"> |
| <img src="screenshots/05-lamp-shade.png" width="220" alt="Lamp shade overlay"> | <img src="screenshots/06-metal-trash-can.png" width="220" alt="Metal trash can overlay"> | <img src="screenshots/07-retro-crt-tv.png" width="220" alt="Retro CRT TV overlay"> | <img src="screenshots/08-robot-head.png" width="220" alt="Robot head overlay"> |

## Why

Some Microsoft Learn training videos include an AI-generated tutor presenter. If you find it distracting, this extension tracks the face in the video and places an overlay over it.

## How it works

- Runs only on Microsoft Learn pages (`https://learn.microsoft.com/*`) and the Learn video player iframe (`https://learn-video.azurefd.net/*`).
- Tries the browser's built-in `FaceDetector` (Shape Detection API) first to locate faces in the `<video>` element in real time.
- If native `FaceDetector` is unavailable, falls back to a baked-in pico.js face detector (no external requests, no CDN at runtime).
- Positions the selected overlay over the detected face.
- Falls back to a manual draggable/resizable overlay when detection is unavailable or no face is found.

## Install (Chrome / Edge, unpacked)

1. Open `chrome://extensions` (or `edge://extensions`).
2. Enable **Developer mode**.
3. Click **Load unpacked** and select the extension folder (or the `dist/` build output unpacked).
4. Open a Microsoft Learn module video (e.g. a page with `?pivots=video`).

## Packaging for the Chrome Web Store

```bash
./scripts/package.sh
```

This creates `dist/super-caput-v<version>.zip` containing only the runtime files (`manifest.json`, `content.js`, `fullscreen-hook.js`, `content.css`, popup files, `icons/`, `LICENSE`, and `THIRD_PARTY_NOTICES.md`). Store listing copy, permission justifications, privacy answers, and asset references are in [`store/listing.md`](store/listing.md). The privacy policy is in [`PRIVACY.md`](PRIVACY.md).

## Notes

- Face tracking is fully local: native `FaceDetector` when available, otherwise baked-in pico.js.
- Manual mode: drag the overlay to position it and use the mouse wheel over it to resize. Position is saved.
- The overlay runs inside the video player iframe; it does not modify the video or your Microsoft account.
- Super Caput is an independent project and is not affiliated with, endorsed by, or sponsored by Microsoft.

## Testing without installing the extension

For quick debugging, paste `pumpkin-console-test.js` (see `junk/pumpkin` shared copy) into the video iframe's DevTools console.

## Project layout

- `manifest.json` — MV3 extension manifest
- `content.js` / `content.css` — injected into Learn pages/video iframe; finds the `<video>`, runs face detection, draws the overlay
- `fullscreen-hook.js` — tiny main-world hook that redirects bare-`<video>` fullscreen requests to the player container so the overlay stays visible in fullscreen
- `popup.html` / `popup.js` / `popup.css` — extension popup (toggle/mode/overlay/motion/detection speed/padding)
- `upload.html` / `upload.js` — WIP custom image upload page (hidden from the UI for now)
- `icons/` — extension icons
- `screenshots/` — raw screenshots of every overlay mask
- `store/` — Chrome Web Store listing copy (`listing.md`), plain-text store description (`description.txt`), and store-ready assets (`icon.svg` / `icon-128.png`, 1280×800 screenshots, promo tile, marquee)
- `scripts/package.sh` — builds the clean extension zip in `dist/`
- `PRIVACY.md` — privacy policy
- `LICENSE` — project MIT License
- `THIRD_PARTY_NOTICES.md` — third-party license notices (pico.js, pico facefinder cascade)

## License

Super Caput is released under the **MIT License**. See [`LICENSE`](LICENSE) for the full text.

### Third-party credits

- **pico.js** (face detector) and the **pico facefinder cascade** are by Nenad Markus and are released under the **MIT License** (Copyright (c) 2013 Nenad Markus).
  - pico.js: https://github.com/nenadmarkus/picojs
  - pico + facefinder cascade: https://github.com/nenadmarkus/pico
- Both are baked into `content.js` with no runtime network requests. The required copyright and license notices are included in the source headers and in `THIRD_PARTY_NOTICES.md`.
