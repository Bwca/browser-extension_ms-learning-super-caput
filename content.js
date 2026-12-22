(() => {
  'use strict';

  const DEFAULTS = {
    enabled: true,
    mode: 'auto', // 'auto' | 'manual'
    padding: 0.35,
    manual: { x: 0.72, y: 0.58, size: 0.28 } // relative to video content rect
  };

  const PUMPKIN_SVG = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" aria-hidden="true">
      <defs>
        <radialGradient id="ph-g" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stop-color="#ffb35a"/>
          <stop offset="60%" stop-color="#f28c28"/>
          <stop offset="100%" stop-color="#cc5a00"/>
        </radialGradient>
        <radialGradient id="ph-glow" cx="50%" cy="55%" r="45%">
          <stop offset="0%" stop-color="#ffe08a" stop-opacity="0.9"/>
          <stop offset="100%" stop-color="#ffb100" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <!-- stem -->
      <path d="M98 18 C96 8, 108 6, 114 10 C110 8, 106 10, 104 20 Z" fill="#5a8f2a"/>
      <path d="M100 20 C100 10, 112 8, 122 18" fill="none" stroke="#6aa83a" stroke-width="4" stroke-linecap="round"/>
      <rect x="94" y="18" width="14" height="20" rx="5" fill="#6b8e23"/>
      <!-- body -->
      <ellipse cx="100" cy="112" rx="84" ry="72" fill="url(#ph-g)"/>
      <!-- ribs -->
      <path d="M70 45 C55 70, 55 150, 72 178" fill="none" stroke="#c45f10" stroke-width="3" opacity="0.7"/>
      <path d="M100 40 C92 70, 92 150, 100 182" fill="none" stroke="#c45f10" stroke-width="3" opacity="0.55"/>
      <path d="M130 45 C145 70, 145 150, 128 178" fill="none" stroke="#c45f10" stroke-width="3" opacity="0.7"/>
      <path d="M52 58 C35 82, 36 142, 56 168" fill="none" stroke="#b8540e" stroke-width="2.5" opacity="0.45"/>
      <path d="M148 58 C165 82, 164 142, 144 168" fill="none" stroke="#b8540e" stroke-width="2.5" opacity="0.45"/>
      <!-- inner glow -->
      <ellipse cx="100" cy="118" rx="52" ry="42" fill="url(#ph-glow)"/>
      <!-- left eye -->
      <polygon points="62,92 82,74 88,100" fill="#3a1f00"/>
      <polygon points="68,92 80,82 83,98" fill="#ffcc33" opacity="0.15"/>
      <!-- right eye -->
      <polygon points="138,92 118,74 112,100" fill="#3a1f00"/>
      <polygon points="132,92 120,82 117,98" fill="#ffcc33" opacity="0.15"/>
      <!-- nose -->
      <polygon points="100,98 92,122 108,122" fill="#3a1f00"/>
      <!-- mouth -->
      <path d="M58 132 L72 130 L78 142 L92 130 L100 144 L108 130 L122 142 L128 130 L142 132
               L138 152 L124 148 L114 160 L100 150 L86 160 L76 148 L62 152 Z" fill="#3a1f00"/>
      <!-- tooth highlights -->
      <rect x="85" y="132" width="6" height="8" rx="1" fill="#f28c28" opacity="0.9"/>
      <rect x="109" y="132" width="6" height="8" rx="1" fill="#f28c28" opacity="0.9"/>
      <rect x="97" y="148" width="6" height="8" rx="1" fill="#f28c28" opacity="0.9"/>
    </svg>`;

  const state = {
    settings: { ...DEFAULTS, manual: { ...DEFAULTS.manual } },
    video: null,
    detector: null, // { kind: 'native'|'mediapipe', detect(video): Promise<bbox|null> }
    detectorKind: null,
    detectorReady: false,
    detectorInitPromise: null,
    detecting: false,
    lastDetectionAt: 0,
    lastFaceSeenAt: 0,
    startedAt: 0,
    noFaceHintShown: false,
    target: null, // {x,y,size} in viewport px (top-left of pumpkin)
    current: null,
    raf: 0,
    observer: null,
    badgeTimer: 0,
    manualDrag: null
  };

  // ---------- utilities ----------
  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function showBadge(msg, ms = 2600) {
    let badge = document.getElementById('ph-badge');
    if (!badge) {
      badge = document.createElement('div');
      badge.id = 'ph-badge';
      document.documentElement.appendChild(badge);
    }
    badge.textContent = msg;
    badge.classList.add('ph-visible');
    clearTimeout(state.badgeTimer);
    state.badgeTimer = setTimeout(() => badge.classList.remove('ph-visible'), ms);
  }

  function log(...args) {
    // eslint-disable-next-line no-console
    console.log('[PumpkinHead]', ...args);
  }

  // ---------- settings ----------
  async function loadSettings() {
    try {
      const stored = await chrome.storage.sync.get('phSettings');
      const s = stored && stored.phSettings ? stored.phSettings : {};
      state.settings = {
        ...DEFAULTS,
        ...s,
        manual: { ...DEFAULTS.manual, ...(s.manual || {}) }
      };
    } catch (e) {
      state.settings = { ...DEFAULTS, manual: { ...DEFAULTS.manual } };
    }
  }

  function saveManualPosition() {
    try {
      chrome.storage.sync.set({ phSettings: state.settings });
    } catch (e) {
      // ignore
    }
  }

  function onSettingsChanged(changes, area) {
    if (area !== 'sync' || !changes.phSettings) return;
    const s = changes.phSettings.newValue || {};
    const prevRecal = (state.settings && state.settings.recalibrateAt) || 0;
    state.settings = {
      ...DEFAULTS,
      ...s,
      manual: { ...DEFAULTS.manual, ...(s.manual || {}) }
    };
    applyMode();
    if (!state.settings.enabled) hidePumpkin();
    if (s.recalibrateAt && s.recalibrateAt !== prevRecal) {
      state.target = null;
      state.current = null;
      state.lastFaceSeenAt = 0;
      state.noFaceHintShown = false;
      state.startedAt = performance.now();
      if (!state.detector && state.settings.mode === 'auto') initDetector();
      showBadge('Pumpkin Head: recalibrating...');
    }
  }

  // ---------- overlay ----------
  function ensureOverlay() {
    let root = document.getElementById('ph-overlay-root');
    if (!root) {
      root = document.createElement('div');
      root.id = 'ph-overlay-root';
      root.setAttribute('aria-hidden', 'true');
      document.documentElement.appendChild(root);
    }
    let pumpkin = document.getElementById('ph-pumpkin');
    if (!pumpkin) {
      pumpkin = document.createElement('div');
      pumpkin.id = 'ph-pumpkin';
      pumpkin.innerHTML = PUMPKIN_SVG;
      root.appendChild(pumpkin);
      attachManualHandlers(pumpkin);
    }
    return pumpkin;
  }

  function getPumpkin() {
    return document.getElementById('ph-pumpkin');
  }

  function setPumpkinRect(x, y, size) {
    const el = getPumpkin();
    if (!el) return;
    el.style.width = `${size}px`;
    el.style.height = `${size}px`;
    el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
    el.style.opacity = '1';
  }

  function showPumpkin() {
    const el = ensureOverlay();
    el.classList.add('ph-visible');
    el.style.opacity = '1';
  }

  function hidePumpkin() {
    const el = getPumpkin();
    if (el) {
      el.classList.remove('ph-visible');
      el.style.opacity = '0';
    }
  }

  function applyMode() {
    const el = ensureOverlay();
    const manual = state.settings.mode === 'manual' || !state.detectorReady;
    el.classList.toggle('ph-manual', manual);
  }


  // ---------- video finding ----------
  function findVideo(root = document) {
    const direct = root.querySelector && root.querySelector('video');
    if (direct) return direct;
    // search shadow roots
    const nodes = root.querySelectorAll ? root.querySelectorAll('*') : [];
    for (const node of nodes) {
      if (node.shadowRoot) {
        const found = findVideo(node.shadowRoot);
        if (found) return found;
      }
    }
    return null;
  }

  function waitForVideo(timeoutMs = 15000) {
    const existing = findVideo();
    if (existing) return Promise.resolve(existing);
    return new Promise((resolve) => {
      let done = false;
      const finish = (v) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        obs.disconnect();
        resolve(v);
      };
      const obs = new MutationObserver(() => {
        const v = findVideo();
        if (v) finish(v);
      });
      obs.observe(document.documentElement || document, { childList: true, subtree: true });
      const timer = setTimeout(() => finish(findVideo()), timeoutMs);
    });
  }

  function getVideoContentRect(video) {
    const rect = video.getBoundingClientRect();
    const vw = video.videoWidth || 0;
    const vh = video.videoHeight || 0;
    if (!vw || !vh || !rect.width || !rect.height) {
      return { left: rect.left, top: rect.top, width: rect.width, height: rect.height, vw, vh };
    }
    const style = getComputedStyle(video);
    const objectFit = style.objectFit || 'contain';
    const rw = rect.width;
    const rh = rect.height;
    const videoRatio = vw / vh;
    const boxRatio = rw / rh;
    let dw, dh, dx, dy;
    if (objectFit === 'cover') {
      if (boxRatio > videoRatio) { dw = rw; dh = rw / videoRatio; dx = 0; dy = (rh - dh) / 2; }
      else { dh = rh; dw = rh * videoRatio; dx = (rw - dw) / 2; dy = 0; }
    } else if (objectFit === 'fill') {
      dw = rw; dh = rh; dx = 0; dy = 0;
    } else {
      // contain / none / scale-down (default for video behaves like contain)
      if (boxRatio > videoRatio) { dh = rh; dw = rh * videoRatio; dx = (rw - dw) / 2; dy = 0; }
      else { dw = rw; dh = rw / videoRatio; dx = 0; dy = (rh - dh) / 2; }
    }
    return { left: rect.left + dx, top: rect.top + dy, width: dw, height: dh, vw, vh };
  }

  // ---------- detection ----------
  function normalizeNativeBox(bbox) {
    // Native FaceDetector returns a DOMRectReadOnly in video pixel coords.
    return { x: bbox.x, y: bbox.y, width: bbox.width, height: bbox.height };
  }

  function normalizeMediaPipeDetections(result) {
    const detections = (result && result.detections) || [];
    if (!detections.length) return null;
    let best = detections[0];
    let bestArea = (best.boundingBox?.width || 0) * (best.boundingBox?.height || 0);
    for (let i = 1; i < detections.length; i++) {
      const b = detections[i].boundingBox;
      const area = (b?.width || 0) * (b?.height || 0);
      if (area > bestArea) { best = detections[i]; bestArea = area; }
    }
    const b = best.boundingBox;
    if (!b) return null;
    return { x: b.originX, y: b.originY, width: b.width, height: b.height };
  }

  async function tryNativeDetector() {
    if (!('FaceDetector' in window)) return null;
    try {
      const fd = new window.FaceDetector({ fastMode: true, maxDetectedFaces: 4 });
      return {
        kind: 'native',
        detect: async (video) => {
          const faces = await fd.detect(video);
          if (!faces || !faces.length) return null;
          let best = faces[0];
          let bestArea = best.boundingBox.width * best.boundingBox.height;
          for (let i = 1; i < faces.length; i++) {
            const area = faces[i].boundingBox.width * faces[i].boundingBox.height;
            if (area > bestArea) { best = faces[i]; bestArea = area; }
          }
          return normalizeNativeBox(best.boundingBox);
        }
      };
    } catch (e) {
      log('Native FaceDetector constructor failed:', e);
      return null;
    }
  }

  async function tryMediaPipeDetector() {
    try {
      const base = chrome.runtime.getURL('vendor/mediapipe/');
      const mod = await import(chrome.runtime.getURL('vendor/mediapipe/vision_bundle.mjs'));
      const { FaceDetector, FilesetResolver } = mod;
      const vision = await FilesetResolver.forVisionTasks(base);
      const fd = await FaceDetector.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: chrome.runtime.getURL('vendor/mediapipe/blaze_face_short_range.tflite'),
          delegate: 'GPU'
        },
        runningMode: 'VIDEO',
        minDetectionConfidence: 0.45
      });
      let lastTs = -1;
      return {
        kind: 'mediapipe',
        detect: async (video) => {
          const ts = performance.now();
          // detectForVideo requires monotonically increasing timestamp
          const safeTs = ts <= lastTs ? lastTs + 1 : ts;
          lastTs = safeTs;
          const result = fd.detectForVideo(video, safeTs);
          return normalizeMediaPipeDetections(result);
        }
      };
    } catch (e) {
      log('MediaPipe FaceDetector init failed:', e);
      return null;
    }
  }

  async function initDetector() {
    if (state.detectorInitPromise) return state.detectorInitPromise;
    state.detectorInitPromise = (async () => {
      // Prefer native if it actually works, otherwise fall back to MediaPipe.
      const native = await tryNativeDetector();
      if (native) {
        // Probe once to see if the backend is actually implemented.
        try {
          // We can't probe without a ready video; accept it tentatively.
          state.detector = native;
          state.detectorKind = 'native';
          state.detectorReady = true;
          log('Using native FaceDetector (will fall back to MediaPipe if runtime fails).');
          return true;
        } catch (e) {
          log('Native FaceDetector probe failed:', e);
        }
      }

      showBadge('Pumpkin Head: loading face detector...');
      const mp = await tryMediaPipeDetector();
      if (mp) {
        state.detector = mp;
        state.detectorKind = 'mediapipe';
        state.detectorReady = true;
        showBadge('Pumpkin Head: face tracking ready.', 1800);
        log('Using MediaPipe FaceDetector.');
        return true;
      }

      state.detector = null;
      state.detectorKind = null;
      state.detectorReady = false;
      log('No face detector available; manual mode only.');
      showBadge('Pumpkin Head: no face detector available. Using manual mode (drag/resize).', 4500);
      return false;
    })();
    return state.detectorInitPromise;
  }

  async function detectFace(video) {
    if (!state.detector || state.detecting) return null;
    if (!video || video.readyState < 2 || !video.videoWidth || !video.videoHeight) return null;
    state.detecting = true;
    try {
      const bbox = await state.detector.detect(video);
      state.detecting = false;
      return bbox;
    } catch (e) {
      state.detecting = false;
      const msg = e && e.message ? e.message : String(e);
      log('Face detection error:', msg);

      // If native detector fails at runtime (common: "not implemented"), try MediaPipe.
      if (state.detectorKind === 'native') {
        log('Native detector failed at runtime; trying MediaPipe fallback...');
        state.detector = null;
        state.detectorReady = false;
        state.detectorKind = null;
        state.detectorInitPromise = null;
        showBadge('Pumpkin Head: switching to MediaPipe face detector...');
        const mp = await tryMediaPipeDetector();
        if (mp) {
          state.detector = mp;
          state.detectorKind = 'mediapipe';
          state.detectorReady = true;
          applyMode();
          showBadge('Pumpkin Head: face tracking ready.', 1800);
          return null; // next tick will use it
        }
      }

      // No working detector.
      state.detector = null;
      state.detectorReady = false;
      state.detectorKind = null;
      if (state.settings.mode === 'auto') {
        showBadge('Pumpkin Head: face detection unavailable here — use manual mode (drag the pumpkin).');
      }
      applyMode();
      return null;
    }
  }

  function faceToTarget(bbox, video) {
    const vr = getVideoContentRect(video);
    if (!vr.vw || !vr.vh || !vr.width || !vr.height) return null;
    const scaleX = vr.width / vr.vw;
    const scaleY = vr.height / vr.vh;
    const faceCx = vr.left + (bbox.x + bbox.width / 2) * scaleX;
    const faceCy = vr.top + (bbox.y + bbox.height / 2) * scaleY;
    const faceW = bbox.width * scaleX;
    const faceH = bbox.height * scaleY;
    const pad = 1 + clamp(Number(state.settings.padding) || 0, 0, 1.5);
    const size = clamp(Math.max(faceW, faceH) * pad, 40, Math.max(vr.width, vr.height) * 0.8);
    const x = faceCx - size / 2;
    const y = faceCy - size / 2 - size * 0.05;
    return { x, y, size };
  }


  // ---------- manual mode ----------
  function manualToTarget(video) {
    const vr = getVideoContentRect(video);
    if (!vr.width || !vr.height) return null;
    const m = state.settings.manual || DEFAULTS.manual;
    const size = clamp((m.size || 0.28) * Math.min(vr.width, vr.height), 40, Math.max(vr.width, vr.height));
    const x = vr.left + clamp(m.x ?? 0.72, 0, 1) * vr.width - size / 2;
    const y = vr.top + clamp(m.y ?? 0.58, 0, 1) * vr.height - size / 2;
    return { x, y, size };
  }

  function attachManualHandlers(el) {
    el.addEventListener('pointerdown', onPointerDown);
    el.addEventListener('wheel', onWheel, { passive: false });
  }

  function onPointerDown(e) {
    const el = getPumpkin();
    if (!el || !el.classList.contains('ph-manual')) return;
    e.preventDefault();
    e.stopPropagation();
    const rect = el.getBoundingClientRect();
    state.manualDrag = {
      pointerId: e.pointerId,
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top
    };
    el.classList.add('ph-dragging');
    el.setPointerCapture(e.pointerId);
    el.addEventListener('pointermove', onPointerMove);
    el.addEventListener('pointerup', onPointerUp);
    el.addEventListener('pointercancel', onPointerUp);
  }

  function onPointerMove(e) {
    if (!state.manualDrag || e.pointerId !== state.manualDrag.pointerId) return;
    const video = state.video;
    if (!video) return;
    const vr = getVideoContentRect(video);
    const el = getPumpkin();
    if (!el || !vr.width || !vr.height) return;
    const size = parseFloat(el.style.width) || 160;
    const x = e.clientX - state.manualDrag.offsetX;
    const y = e.clientY - state.manualDrag.offsetY;
    const cx = x + size / 2;
    const cy = y + size / 2;
    state.settings.manual.x = clamp((cx - vr.left) / vr.width, 0, 1);
    state.settings.manual.y = clamp((cy - vr.top) / vr.height, 0, 1);
    state.target = { x, y, size };
    state.current = { x, y, size };
    setPumpkinRect(x, y, size);
  }

  function onPointerUp(e) {
    const el = getPumpkin();
    if (!el) return;
    if (state.manualDrag && e.pointerId === state.manualDrag.pointerId) {
      state.manualDrag = null;
      el.classList.remove('ph-dragging');
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerup', onPointerUp);
      el.removeEventListener('pointercancel', onPointerUp);
      saveManualPosition();
    }
  }

  function onWheel(e) {
    const el = getPumpkin();
    if (!el || !el.classList.contains('ph-manual')) return;
    e.preventDefault();
    const video = state.video;
    if (!video) return;
    const vr = getVideoContentRect(video);
    if (!vr.width || !vr.height) return;
    const delta = e.deltaY < 0 ? 0.04 : -0.04;
    const m = state.settings.manual;
    m.size = clamp((m.size || 0.28) + delta, 0.06, 1.2);
    const target = manualToTarget(video);
    if (target) {
      state.target = target;
      state.current = { ...target };
      setPumpkinRect(target.x, target.y, target.size);
    }
    saveManualPosition();
  }

  // ---------- main loop ----------
  function isAutoMode() {
    return state.settings.mode === 'auto' && state.detectorReady;
  }

  function tick(ts) {
    state.raf = requestAnimationFrame(tick);

    if (!state.settings.enabled) {
      hidePumpkin();
      return;
    }

    // Make sure we have a video.
    if (!state.video || !state.video.isConnected) {
      state.video = findVideo();
    }
    const video = state.video;
    if (!video) {
      hidePumpkin();
      return;
    }

    ensureOverlay();
    applyMode();

    if (isAutoMode()) {
      // Throttle detection.
      if (!state.detecting && (ts - state.lastDetectionAt) > 180) {
        state.lastDetectionAt = ts;
        detectFace(video).then((bbox) => {
          if (!bbox) return;
          state.lastFaceSeenAt = performance.now();
          state.noFaceHintShown = false;
          const target = faceToTarget(bbox, video);
          if (target) state.target = target;
        });
      }

      // Hide if face hasn't been seen recently (e.g. screen-share segment).
      const seenRecently = (performance.now() - state.lastFaceSeenAt) < 1200;
      if (!seenRecently || !state.target) {
        hidePumpkin();
        if (!state.noFaceHintShown && state.startedAt && (performance.now() - state.startedAt) > 8000) {
          state.noFaceHintShown = true;
          showBadge('Pumpkin Head: no face detected (yet). If the tutor is visible, try Manual mode or Recalibrate.', 4500);
        }
        return;
      }
    } else {
      // Manual mode (or no detector yet): always show over the video.
      const target = manualToTarget(video);
      if (target) state.target = target;
    }

    if (!state.target) {
      hidePumpkin();
      return;
    }

    // Smooth movement.
    if (!state.current) {
      state.current = { ...state.target };
    } else {
      const t = isAutoMode() ? 0.28 : 1; // manual snaps
      state.current.x = lerp(state.current.x, state.target.x, t);
      state.current.y = lerp(state.current.y, state.target.y, t);
      state.current.size = lerp(state.current.size, state.target.size, t);
    }

    showPumpkin();
    setPumpkinRect(state.current.x, state.current.y, state.current.size);
  }


  // ---------- messaging (popup) ----------
  function onMessage(message, _sender, sendResponse) {
    if (!message || message.type !== 'PH_COMMAND') return;
    const cmd = message.command;
    if (cmd === 'getStatus') {
      sendResponse({
        ok: true,
        enabled: state.settings.enabled,
        mode: state.settings.mode,
        detectorAvailable: state.detectorReady,
        detectorKind: state.detectorKind,
        hasVideo: !!state.video,
        padding: state.settings.padding
      });
      return;
    }
    if (cmd === 'toggle') {
      state.settings.enabled = !state.settings.enabled;
      saveManualPosition();
      sendResponse({ ok: true, enabled: state.settings.enabled });
      return;
    }
    if (cmd === 'setEnabled') {
      state.settings.enabled = !!message.value;
      saveManualPosition();
      sendResponse({ ok: true, enabled: state.settings.enabled });
      return;
    }
    if (cmd === 'setMode') {
      state.settings.mode = message.value === 'manual' ? 'manual' : 'auto';
      if (state.settings.mode === 'auto' && !state.detector) initDetector();
      applyMode();
      saveManualPosition();
      sendResponse({ ok: true, mode: state.settings.mode, detectorAvailable: state.detectorReady });
      return;
    }
    if (cmd === 'setPadding') {
      state.settings.padding = clamp(Number(message.value) || 0, 0, 1.5);
      saveManualPosition();
      sendResponse({ ok: true, padding: state.settings.padding });
      return;
    }
    if (cmd === 'recalibrate') {
      state.target = null;
      state.current = null;
      state.lastFaceSeenAt = 0;
      state.noFaceHintShown = false;
      state.startedAt = performance.now();
      if (!state.detector && state.settings.mode === 'auto') initDetector();
      showBadge('Pumpkin Head: recalibrating...');
      sendResponse({ ok: true });
      return;
    }
  }

  async function init() {
    log('Script loaded.', { url: location.href, readyState: document.readyState });
    await loadSettings();
    ensureOverlay();
    // Start detector init in background (MediaPipe may take a moment).
    initDetector().then(() => applyMode());
    applyMode();

    try {
      chrome.runtime.onMessage.addListener(onMessage);
    } catch (e) {
      // ignore
    }
    try {
      chrome.storage.onChanged.addListener(onSettingsChanged);
    } catch (e) {
      // ignore
    }

    // Wait for the video element, then start.
    state.video = await waitForVideo(20000);
    if (state.video) {
      log('Video found.', state.video);
    } else {
      log('No video found yet; will keep looking.');
    }

    // Watch for video swaps (player may recreate it).
    const obs = new MutationObserver(() => {
      const v = findVideo();
      if (v && v !== state.video) {
        state.video = v;
        state.target = null;
        state.current = null;
        log('Video element changed.');
      }
    });
    obs.observe(document.documentElement || document, { childList: true, subtree: true });
    state.observer = obs;

    state.startedAt = performance.now();
    state.raf = requestAnimationFrame(tick);
    log('Ready.', { mode: state.settings.mode, detectorKind: state.detectorKind, detectorReady: state.detectorReady });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { init().catch((e) => console.error('[PumpkinHead] init failed', e)); }, { once: true });
  } else {
    init().catch((e) => console.error('[PumpkinHead] init failed', e));
  }
})();
