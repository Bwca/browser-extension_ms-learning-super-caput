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

Field limit: 16,000 characters. Copy the plain-text contents of [`description.txt`](description.txt) (2,884 characters) directly into the Chrome Web Store description field. It contains no Markdown formatting.
 
## What's new field

Chrome Web Store allows a short release-notes note for each version (optional, but recommended):

```text
Fullscreen playback now keeps the overlay visible and correctly positioned when entering or leaving fullscreen, including in No movement mode.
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
