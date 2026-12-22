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
| **License** | MIT (see `LICENSE`; bundled third-party notices in `THIRD_PARTY_NOTICES.md`) |

## Detailed description

_Field limit: 16,000 characters. Current copy: 7,337 characters._

```text
Super Caput covers the AI tutor presenter in Microsoft Learn training videos with a playful, selectable overlay so you can stay focused on the lesson.

Some Microsoft Learn training modules include an on-camera AI-generated tutor. If the presenter's appearance is distracting or uncanny to you, Super Caput finds the face inside the Learn video player and keeps a mask over it - automatically, in real time, and entirely on your device.

Choose a classic jack-o'-lantern, a paper bag, a bucket, a cardboard box, a lamp shade, a metal trash can, a retro CRT television, or a robot head. The overlay tracks the tutor as they move around the frame, and disappears quickly when they leave the shot, so it stays out of the way during whiteboards, demos, and screen recordings.


EIGHT SELECTABLE MASKS

- Pumpkin: a classic glowing jack-o'-lantern with a wide grin.
- Bucket: a solid metal bucket worn upside down.
- Paper bag: a solid brown paper bag with eye and mouth holes.
- Cardboard box: an upside-down shipping box with packing tape, a label, and a FRAGILE stamp.
- Lamp shade: a warm fabric lampshade with pleats, trim, and a pull chain.
- Metal trash can: an upside-down galvanized can with ribs and side handles.
- Retro CRT TV: a wooden vintage television with a scanline screen, knobs, and rabbit-ear antenna.
- Robot head: a metal robot faceplate with glowing eyes, a grille mouth, and a red antenna.

Switch masks at any time from the toolbar popup. The solid masks default to the Stable motion style so they sit naturally over the face without wobbling.


KEY FEATURES

Automatic face tracking
Super Caput finds the tutor's face inside the Learn video player and moves the overlay to match. The overlay is drawn on top of the player, so the underlying video is never modified.

Motion styles
- Smooth: follows movement fluidly.
- Stable: reduces wobble for a calmer, steadier overlay.
- No movement (fixed): keeps a fixed placement for as long as the tutor stays in frame; when the tutor disappears, the next appearance is detected and placed fresh.

Detection speed controls
Fine-tune how tracking behaves:
- Scan interval: how often face detection runs (lower is more responsive, higher uses less CPU).
- Hide delay: how long the overlay stays after the last detected face before hiding.
- Fade out: how quickly the overlay fades away.

Padding control
Adjust how much of the face the mask covers so it looks right at different video sizes.

Manual mode
When detection is unavailable or you want exact control, switch to Manual mode. Drag the overlay into position on the video and use the mouse wheel over it to resize it. Your manual position is saved for next time.

Recalibrate and Reset position
Quick buttons to restart tracking or return the manual placement to the default.

Scoped to Microsoft Learn
The extension runs only on learn.microsoft.com and the Learn video player iframe. It does not run on other websites.


HOW IT WORKS

1. The content script loads only on Microsoft Learn pages and the Learn video player iframe (learn-video.azurefd.net).
2. It locates the video element and attempts to use the browser's built-in FaceDetector API for real-time face detection.
3. If native FaceDetector is unavailable, it falls back to pico.js, a small face detector bundled inside the extension with no downloads or CDN calls.
4. The selected overlay is positioned over the detected face and smoothed according to your motion setting.
5. If detection is unavailable or no face is found, you can still use Manual mode to place the overlay yourself.


PRIVACY AND PERMISSIONS

Super Caput is designed to be private by default:
- No data collection, analytics, telemetry, tracking, or advertising.
- No external network requests and no remote code. All code is included in the package.
- Face detection runs locally in your browser. Video frames are processed in memory only and are never uploaded.
- Preferences are stored in your browser's extension storage. If browser sync is enabled, the browser may sync settings across your devices; the developer has no access to them.

The extension requests only:
- Storage: to save your settings locally in the browser.
- Site access limited to learn.microsoft.com and learn-video.azurefd.net: to inject and display the overlay in the Learn training video player.

No account or sign-in is required. No other permissions are requested.


GETTING STARTED

1. Install Super Caput.
2. Open a Microsoft Learn training module with a video, for example a page with ?pivots=video.
3. Click the Super Caput icon in the toolbar to choose a mask and adjust settings.
4. Start the video. The mask will track the tutor when their face appears.
5. If you want to hide the overlay, uncheck Enabled in the popup.

The popup also shows the current status and lets you switch between Auto (face tracking) and Manual (drag to place) modes. Settings apply to Microsoft Learn video tabs.

Tip: If a mask ever feels too slow or too jumpy, adjust Scan interval and Hide delay. A shorter scan interval reacts faster; a longer hide delay keeps the overlay visible through brief detection gaps.


COMPATIBILITY AND LIMITATIONS

- Built as a Manifest V3 extension for Chrome and Chromium-based browsers that support Chrome extensions.
- Designed specifically for Microsoft Learn training pages and the Learn video player. It does not affect other sites.
- Face detection works best when the tutor's face is clearly visible and reasonably sized in the frame. Dim scenes, unusual angles, heavy occlusion, or multiple faces may reduce accuracy; Manual mode is always available as a fallback.
- The overlay is visual only. It does not download, edit, re-upload, or otherwise alter the video, and it does not interact with your Microsoft account.
- Microsoft periodically updates the Learn player; if the video element is not found, try reloading the page in Manual mode.


FREQUENTLY ASKED QUESTIONS

Is my video or viewing activity uploaded anywhere?
No. Detection and rendering happen locally in your browser, and the extension makes no network requests.

Does it work on every Microsoft Learn video?
Super Caput looks for a face in the Learn video player. Videos with an on-camera presenter work automatically; for videos without a face, or if detection is unavailable, use Manual mode to place a mask manually.

Can I use my own image as an overlay?
Custom image upload is in development and not exposed in this release. The eight built-in masks cover a range of playful options.

Will it work when the tutor moves to a different part of the frame?
Yes. Auto mode continues scanning the frame. If the tutor disappears and later reappears elsewhere, the overlay hides and then places fresh at the new detected position.

Why does it need access to Microsoft Learn sites?
The overlay must be drawn inside the page and its video player iframe. Access is limited to learn.microsoft.com and learn-video.azurefd.net, and no other websites are affected.

Do I need to create an account?
No. There is no account, sign-in, or subscription.


INDEPENDENCE

Super Caput is an independent project and is not affiliated with, endorsed by, or sponsored by Microsoft. Microsoft Learn and Microsoft are trademarks of Microsoft Corporation. All product names, logos, and brands are property of their respective owners.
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

**Site access: `https://learn.microsoft.com/*`** (content script match pattern only — no separate `host_permissions` are requested)

```text
Required to inject the overlay content script on Microsoft Learn training pages, which host the video modules the extension is built for.
```

**Site access: `https://learn-video.azurefd.net/*`** (content script match pattern only — no separate `host_permissions` are requested)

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
| Store icon | 128 × 128 24-bit PNG (no alpha) | `store/icon-128.png` |
| Extension icons | 16 / 32 / 48 / 128 PNG | `icons/icon16.png`, `icon32.png`, `icon48.png`, `icon128.png` |
| Screenshot 1 — popup + bucket | 1280 × 800 PNG | `store/screenshots/01-popup-and-masks.png` |
| Screenshot 2 — pumpkin / tracking | 1280 × 800 PNG | `store/screenshots/02-face-tracking.png` |
| Screenshot 3 — cardboard box / masks | 1280 × 800 PNG | `store/screenshots/03-eight-masks.png` |
| Screenshot 4 — lamp shade / tuning | 1280 × 800 PNG | `store/screenshots/04-make-it-yours.png` |
| Screenshot 5 — robot head / privacy | 1280 × 800 PNG | `store/screenshots/05-private-by-design.png` |
| Small promo tile (optional) | 440 × 280 PNG | `store/promo-tile-440x280.png` |
| Marquee promo (optional) | 1400 × 560 PNG | `store/marquee-1400x560.png` |

Raw, uncropped screenshots of every mask are in `screenshots/`. The editable store icon source is `store/icon.svg`.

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
7. Confirm `LICENSE` (MIT) is included — it is already packaged in the zip alongside `THIRD_PARTY_NOTICES.md`.
