# Chrome Web Store listing

Copy-ready metadata and answers for the Chrome Web Store Developer Dashboard.

## Listing fields

| Field | Value |
|---|---|
| **Name** | Super Caput |
| **Summary** (max 132 chars) | Covers the AI tutor's face in Microsoft Learn training videos with a selectable overlay. Runs locally; no external requests. |
| **Category** | Productivity (alternative: Fun) |
| **Language** | English (United States) |
| **Developer** | _Fill in your publisher name / contact email_ |
| **Privacy policy URL** | Host `PRIVACY.md` publicly and paste the URL here (e.g. a GitHub blob/Pages link) |
| **Homepage / support URL** | _Optional: repository URL / issues page_ |

## Detailed description

```text
Super Caput covers the AI tutor presenter in Microsoft Learn training videos with a playful, selectable overlay, so you can stay focused on the lesson.

Some Microsoft Learn training modules include an AI-generated tutor on camera. If the presenter is distracting or uncanny to you, Super Caput finds the face in the Learn video player and keeps a mask over it — automatically, in real time, and entirely on your device.

FEATURES

• 8 selectable masks: Pumpkin, Bucket, Paper bag, Cardboard box, Lamp shade, Metal trash can, Retro CRT TV and Robot head.
• Automatic face tracking — the overlay follows the tutor if they move around the frame.
• Three motion styles: Smooth, Stable (less wobble) and No movement (fixed).
• Detection speed controls: scan interval, hide delay and fade-out duration, so the overlay appears quickly and disappears when the tutor leaves the frame.
• Padding control to adjust how much of the face the mask covers.
• Manual mode: drag the overlay into place and resize it with the mouse wheel; your position is remembered.
• Recalibrate and Reset position buttons for quick adjustments.
• Works only on Microsoft Learn pages and the Learn video player iframe.

PRIVACY

• No data collection, analytics, tracking or advertising.
• No external network requests and no remote code.
• Face detection runs locally in your browser: the native FaceDetector API when available, otherwise a small bundled detector (pico.js) running locally.
• Preferences are stored in your browser's extension storage.

NOTES

• Super Caput is an independent project and is not affiliated with, endorsed by, or sponsored by Microsoft.
• The extension draws an overlay inside the video player; it does not download, modify or re-upload the video.
```

## Single purpose statement

```text
Super Caput has a single purpose: to cover the face of the presenter in Microsoft Learn training videos with a user-selected overlay.
```

## Permission justifications

**`storage`**

```text
Stores the user's extension preferences (enabled state, mode, overlay selection, motion style, detection speed, padding and manual overlay position) in chrome.storage so settings persist across pages and reloads.
```

**`unlimitedStorage`**

```text
Supports local storage of an optional user-provided custom overlay image. The custom-image feature is hidden in this release; nothing is transmitted off the device.
```

> **Review note:** Because the custom-image feature is hidden from the UI in this release, consider removing `unlimitedStorage` from `manifest.json` before submitting if you want the smallest possible permission set. Re-add it when the custom-image feature ships.

**Host permission: `https://learn.microsoft.com/*`**

```text
Required to inject the overlay content script on Microsoft Learn training pages, which host the video modules the extension is built for.
```

**Host permission: `https://learn-video.azurefd.net/*`**

```text
Required to inject the overlay content script into the embedded Learn video player iframe, where the <video> element lives and the overlay must be positioned over the detected face.
```

## Privacy practices tab

| Question | Answer |
|---|---|
| Does the extension collect user data? | **No** — leave all data categories unchecked (PII, health, financial, authentication, communications, location, web history, user activity, website content). |
| Is the extension's use of data limited to approved purposes? | **Yes** (no data is collected or used). |
| Remote code | **No** — all code is included in the extension package; no remote scripts are loaded. |
| Certification | Check the three required certifications. |

Notes for the reviewer / reviewer test instructions:

```text
1. Install the extension and open a Microsoft Learn training video, e.g.:
   https://learn.microsoft.com/en-us/training/modules/connect-agent-to-mcp-tools/2-understand-mcp-tool-discovery?pivots=video
2. Click the toolbar icon to switch overlays, motion styles and detection speed.
3. The overlay should track the tutor's face in the video player. If no face is detected, Manual mode lets you drag and resize the overlay.
No account or sign-in is required; all processing is local.
```

## Store assets (in this repo)

| Asset | Requirement | File |
|---|---|---|
| Store icon | 128 × 128 PNG | `icons/icon128.png` |
| Screenshot 1 — popup + bucket | 1280 × 800 PNG | `store/screenshots/01-popup-and-masks.png` |
| Screenshot 2 — pumpkin / tracking | 1280 × 800 PNG | `store/screenshots/02-face-tracking.png` |
| Screenshot 3 — cardboard box / masks | 1280 × 800 PNG | `store/screenshots/03-eight-masks.png` |
| Screenshot 4 — lamp shade / tuning | 1280 × 800 PNG | `store/screenshots/04-make-it-yours.png` |
| Screenshot 5 — robot head / privacy | 1280 × 800 PNG | `store/screenshots/05-private-by-design.png` |
| Small promo tile (optional) | 440 × 280 PNG | `store/promo-tile-440x280.png` |
| Marquee promo (optional) | 1400 × 560 PNG | `store/marquee-1400x560.png` |

Raw, uncropped screenshots of every mask are in `screenshots/`.

## Packaging & submission checklist

1. Confirm the version in `manifest.json`.
2. Build the clean package: `./scripts/package.sh` → `dist/super-caput-v<version>.zip`.
3. Load `dist/…zip` (or unpack it) in a clean Chrome profile and verify:
   - the extension appears as **Super Caput**,
   - all 8 overlays track and hide correctly,
   - speed sliders apply live,
   - manual mode drag/resize works.
4. Upload the zip in the Chrome Web Store Developer Dashboard.
5. Paste the listing fields above, upload the 5 screenshots, icon, and optional promo images.
6. Fill in the privacy policy URL (hosted `PRIVACY.md`) and complete the Privacy practices tab.
7. Decide whether to keep `unlimitedStorage` (see review note above).
8. Add a top-level `LICENSE` for the project if you plan to publish the repo publicly.
