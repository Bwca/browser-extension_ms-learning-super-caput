# pumpkin_head

A small browser extension that covers the AI tutor face in Microsoft Learn videos with an overlay (pumpkin, bucket, or paper bag).

## Why

Some Microsoft Learn training videos include an AI-generated tutor presenter. If you find it distracting, this extension tracks the face in the video and places an overlay over it.

## How it works

- Runs only on Microsoft Learn pages (`https://learn.microsoft.com/*`) and the Learn video player iframe (`https://learn-video.azurefd.net/*`).
- Tries the browser's built-in `FaceDetector` (Shape Detection API) first to locate faces in the `<video>` element in real time.
- If native `FaceDetector` is unavailable, falls back to a baked-in pico.js face detector (no external requests, no CDN at runtime).
- Positions the selected overlay over the detected face.
- Overlay options: pumpkin, bucket, or paper bag.
- Motion options: Smooth, Stable (less wobble), or No movement (fixed).
- Falls back to a manual draggable/resizable overlay when detection is unavailable or no face is found.

## Install (Chrome / Edge, unpacked)

1. Open `chrome://extensions` (or `edge://extensions`).
2. Enable **Developer mode**.
3. Click **Load unpacked** and select this folder.
4. Open a Microsoft Learn module video (e.g. a page with `?pivots=video`).

## Notes

- Face tracking is fully local: native `FaceDetector` when available, otherwise baked-in pico.js.
- Manual mode: drag the overlay to position it and use the mouse wheel over it to resize. Position is saved.
- The overlay runs inside the video player iframe; it does not modify the video or your Microsoft account.

## Testing without installing the extension

For quick debugging, paste `pumpkin-console-test.js` (see `junk/pumpkin` shared copy) into the video iframe's DevTools console.

## Project layout

- `manifest.json` — MV3 extension manifest
- `content.js` / `content.css` — injected into Learn pages/video iframe; finds the `<video>`, runs face detection, draws the overlay
- `popup.html` / `popup.js` / `popup.css` — extension popup (toggle/mode/overlay/motion/padding)
- `icons/` — extension icons
