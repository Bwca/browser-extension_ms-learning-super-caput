const DEFAULTS = {
  enabled: true,
  mode: 'auto',
  overlay: 'pumpkin',
  motion: 'smooth',
  padding: 1.4,
  manual: { x: 0.72, y: 0.58, size: 0.28 },
  recalibrateAt: 0
};

const els = {
  enabled: document.getElementById('enabled'),
  mode: document.getElementById('mode'),
  overlay: document.getElementById('overlay'),
  motion: document.getElementById('motion'),
  padding: document.getElementById('padding'),
  paddingValue: document.getElementById('paddingValue'),
  recalibrate: document.getElementById('recalibrate'),
  resetManual: document.getElementById('resetManual'),
  status: document.getElementById('status'),
  customRow: document.getElementById('customRow'),
  customImage: document.getElementById('customImage'),
  customPreview: document.getElementById('customPreview'),
  clearCustom: document.getElementById('clearCustom')
};

let settings = { ...DEFAULTS, manual: { ...DEFAULTS.manual } };
let customImageData = '';

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

async function load() {
  const stored = await chrome.storage.sync.get('phSettings');
  const local = await chrome.storage.local.get('phCustomImage');
  customImageData = (local && local.phCustomImage) || '';
  settings = { ...DEFAULTS, ...(stored.phSettings || {}), manual: { ...DEFAULTS.manual, ...((stored.phSettings || {}).manual || {}) } };
  if (Number(settings.padding) < 0.8) settings.padding = DEFAULTS.padding;
  if (! (stored.phSettings || {}).motion && (settings.overlay === 'bucket' || settings.overlay === 'bag' || settings.overlay === 'custom')) {
    settings.motion = 'stable';
  }
  render();
}

function render() {
  els.enabled.checked = !!settings.enabled;
  els.mode.value = settings.mode === 'manual' ? 'manual' : 'auto';
  els.overlay.value = settings.overlay || 'pumpkin';
  els.motion.value = (settings.motion === 'stable' || settings.motion === 'none') ? settings.motion : 'smooth';
  const isCustom = settings.overlay === 'custom';
  els.customRow.style.display = isCustom ? 'flex' : 'none';
  if (customImageData) {
    els.customPreview.src = customImageData;
    els.customPreview.classList.add('has-image');
  } else {
    els.customPreview.removeAttribute('src');
    els.customPreview.classList.remove('has-image');
  }
  const padPct = Math.round(clamp(Number(settings.padding) || 0, 0, 3.0) * 100);
  els.padding.value = String(padPct);
  els.paddingValue.textContent = `(${padPct}%)`;
  const name = { pumpkin: 'Pumpkin', bucket: 'Bucket', bag: 'Paper bag', custom: 'Custom image' }[settings.overlay] || 'Pumpkin';
  const customNote = (settings.overlay === 'custom' && !customImageData) ? ' (upload an image)' : '';
  els.status.textContent = settings.enabled
    ? (settings.mode === 'auto'
      ? `Auto mode: ${name.toLowerCase()} tracking faces on video pages.${customNote}`
      : `Manual mode: drag/resize the ${name.toLowerCase()} on the video.${customNote}`)
    : 'Pumpkin Head is off.';
}

async function save(patch = {}) {
  settings = {
    ...settings,
    ...patch,
    manual: { ...settings.manual, ...(patch.manual || {}) }
  };
  await chrome.storage.sync.set({ phSettings: settings });
  render();
}

els.enabled.addEventListener('change', () => save({ enabled: els.enabled.checked }));
els.mode.addEventListener('change', () => save({ mode: els.mode.value }));
els.overlay.addEventListener('change', async () => {
  const overlay = els.overlay.value;
  // Solid overlays look better without wobble.
  let motion = settings.motion;
  if ((overlay === 'bucket' || overlay === 'bag' || overlay === 'custom') && settings.motion === 'smooth') motion = 'stable';
  if (overlay === 'pumpkin' && settings.motion === 'stable') motion = 'smooth';
  await save({ overlay, motion });
  if (overlay === 'custom' && customImageData) {
    await sendToActiveTab({ type: 'PH_COMMAND', command: 'setCustomImage', value: customImageData });
    await sendToActiveTab({ type: 'PH_COMMAND', command: 'setOverlay', value: 'custom' });
  }
});
els.motion.addEventListener('change', () => save({ motion: els.motion.value }));
els.padding.addEventListener('input', () => {
  const v = clamp(Number(els.padding.value) / 100, 0, 3.0);
  save({ padding: v });
});
els.recalibrate.addEventListener('click', () => save({ recalibrateAt: Date.now() }));
els.resetManual.addEventListener('click', () => save({ manual: { ...DEFAULTS.manual } }));

function readImageAsDataUrl(file, maxSize) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Could not load image.'));
      img.onload = () => {
        let w = img.width || 1;
        let h = img.height || 1;
        const scale = Math.min(1, maxSize / Math.max(w, h));
        w = Math.max(1, Math.round(w * scale));
        h = Math.max(1, Math.round(h * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        // Prefer PNG (keeps transparency), fall back to JPEG if needed.
        const png = canvas.toDataURL('image/png');
        resolve(png);
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

async function sendToActiveTab(message) {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || !tab.id) return { ok: false, reason: 'no active tab' };
    await chrome.tabs.sendMessage(tab.id, message);
    return { ok: true, tabId: tab.id };
  } catch (e) {
    return { ok: false, reason: (e && e.message) ? e.message : String(e) };
  }
}

els.customImage.addEventListener('change', async () => {
  const file = els.customImage.files && els.customImage.files[0];
  if (!file) return;
  try {
    customImageData = await readImageAsDataUrl(file, 384);
    await chrome.storage.local.set({ phCustomImage: customImageData });
    // Verify round-trip (catches quota/silent failures).
    const check = await chrome.storage.local.get('phCustomImage');
    if (!check || !check.phCustomImage) {
      throw new Error('Image was not saved (storage limit?). Try a smaller image.');
    }
    customImageData = check.phCustomImage;
    // Auto-select custom overlay when an image is uploaded.
    if (settings.overlay !== 'custom') {
      await save({ overlay: 'custom', motion: settings.motion === 'smooth' ? 'stable' : settings.motion });
    } else {
      render();
    }
    // Also send directly to the active tab (works even if storage is scoped differently).
    const r1 = await sendToActiveTab({ type: 'PH_COMMAND', command: 'setCustomImage', value: customImageData });
    const r2 = await sendToActiveTab({ type: 'PH_COMMAND', command: 'setOverlay', value: 'custom' });
    const id = (chrome.runtime && chrome.runtime.id) ? chrome.runtime.id : 'no-id';
    const msg = (r1 && r1.ok) ? 'sent to tab' : `tab send failed: ${(r1 && r1.reason) || 'unknown'}`;
    els.status.textContent = `Custom image saved (${msg}). [ext:${id}]`;
  } catch (err) {
    console.error(err);
    els.status.textContent = (err && err.message) ? err.message : 'Could not load that image.';
  } finally {
    els.customImage.value = '';
  }
});

els.clearCustom.addEventListener('click', async () => {
  customImageData = '';
  await chrome.storage.local.remove('phCustomImage');
  await sendToActiveTab({ type: 'PH_COMMAND', command: 'setCustomImage', value: '' });
  render();
});

load().catch((err) => {
  els.status.textContent = 'Could not load settings.';
  // eslint-disable-next-line no-console
  console.error(err);
});
