# pumpkin_head

A small browser extension that covers the uncanny AI Tutor face in Microsoft Learn videos with a pumpkin.

## Why

Some Microsoft Learn training videos include an AI-generated tutor presenter. If you find it distracting, this extension tracks the face in the video and places a pumpkin over it.

## How it works

- Runs on Microsoft Learn video player pages (`learn-video.azurefd.net`).
- Uses the browser's built-in `FaceDetector` (Shape Detection API) to locate faces in the `<video>` element in real time.
- Positions a pumpkin overlay over the detected face (with smoothing so it doesn't jitter).
- Falls back to a manual draggable/resizable pumpkin when face detection is unavailable or no face is found.

## Install (Chrome / Edge, unpacked)

1. Open `chrome://extensions` (or `edge://extensions`).
2. Enable **Developer mode**.
3. Click **Load unpacked** and select this folder.
4. Open a Microsoft Learn module video (e.g. a page with `?pivots=video`).

## Notes

- Face detection uses the Shape Detection API (`FaceDetector`). If it's not available in your browser build, enable `chrome://flags/#enable-experimental-web-platform-features` (or use the manual mode).
- The overlay runs inside the video player iframe; it does not modify the video or your Microsoft account.
