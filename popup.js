const DEFAULTS = {
  enabled: true,
  mode: 'auto',
  overlay: 'pumpkin',
  motion: 'smooth',
  padding: 1.4,
  scanIntervalMs: 180,
  hideDelayMs: 250,
  fadeMs: 70,
  manual: { x: 0.72, y: 0.58, size: 0.28 },
  recalibrateAt: 0
};

const SOLID_OVERLAYS = ['bucket', 'bag', 'box', 'lampshade', 'trashcan', 'tv', 'robot', 'custom'];

const els = {
  enabled: document.getElementById('enabled'),
  mode: document.getElementById('mode'),
  overlay: document.getElementById('overlay'),
  motion: document.getElementById('motion'),
  scanInterval: document.getElementById('scanInterval'),
  scanIntervalValue: document.getElementById('scanIntervalValue'),
  hideDelay: document.getElementById('hideDelay'),
  hideDelayValue: document.getElementById('hideDelayValue'),
  fade: document.getElementById('fade'),
  fadeValue: document.getElementById('fadeValue'),
  padding: document.getElementById('padding'),
  paddingValue: document.getElementById('paddingValue'),
  recalibrate: document.getElementById('recalibrate'),
  resetManual: document.getElementById('resetManual'),
  status: document.getElementById('status'),
  // WIP: custom image upload feature hidden for now.
  customRow: document.getElementById('customRow'),
  customPreview: document.getElementById('customPreview'),
  openUpload: document.getElementById('openUpload'),
  clearCustom: document.getElementById('clearCustom')
};

let settings = { ...DEFAULTS, manual: { ...DEFAULTS.manual } };
let customImageData = '';

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function numSetting(v, fallback, min, max) {
  const n = Number(v);
  return Number.isFinite(n) ? clamp(n, min, max) : fallback;
}

function normalizeSpeedSettings() {
  settings.scanIntervalMs = Math.round(numSetting(settings.scanIntervalMs, DEFAULTS.scanIntervalMs, 60, 500));
  settings.hideDelayMs = Math.max(
    Math.round(numSetting(settings.hideDelayMs, DEFAULTS.hideDelayMs, 100, 1000)),
    settings.scanIntervalMs + 40
  );
  settings.fadeMs = Math.round(numSetting(settings.fadeMs, DEFAULTS.fadeMs, 0, 400));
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

async function load() {
  const stored = await chrome.storage.sync.get('phSettings');
  const local = await chrome.storage.local.get('phCustomImage');
  customImageData = (local && local.phCustomImage) || '';
  settings = { ...DEFAULTS, ...(stored.phSettings || {}), manual: { ...DEFAULTS.manual, ...((stored.phSettings || {}).manual || {}) } };
  normalizeSpeedSettings();
  if (Number(settings.padding) < 0.8) settings.padding = DEFAULTS.padding;
  if (! (stored.phSettings || {}).motion && SOLID_OVERLAYS.includes(settings.overlay)) {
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
  // WIP: custom image upload UI hidden for now.
  if (els.customRow) els.customRow.style.display = isCustom ? 'flex' : 'none';
  if (els.customPreview) {
    if (customImageData) {
      els.customPreview.src = customImageData;
      els.customPreview.classList.add('has-image');
    } else {
      els.customPreview.removeAttribute('src');
      els.customPreview.classList.remove('has-image');
    }
  }
  els.scanInterval.value = String(settings.scanIntervalMs);
  els.scanIntervalValue.textContent = `(${settings.scanIntervalMs} ms)`;
  els.hideDelay.value = String(settings.hideDelayMs);
  els.hideDelayValue.textContent = `(${settings.hideDelayMs} ms)`;
  els.fade.value = String(settings.fadeMs);
  els.fadeValue.textContent = `(${settings.fadeMs} ms)`;
  const padPct = Math.round(clamp(Number(settings.padding) || 0, 0, 3.0) * 100);
  els.padding.value = String(padPct);
  els.paddingValue.textContent = `(${padPct}%)`;
  const name = { pumpkin: 'Pumpkin', bucket: 'Bucket', bag: 'Paper bag', box: 'Cardboard box', lampshade: 'Lamp shade', trashcan: 'Metal trash can', tv: 'Retro CRT TV', robot: 'Robot head', custom: 'Custom image' }[settings.overlay] || 'Pumpkin';
  const customNote = (settings.overlay === 'custom' && !customImageData) ? ' (upload an image)' : '';
  els.status.textContent = settings.enabled
    ? (settings.mode === 'auto'
      ? `Auto mode: ${name.toLowerCase()} tracking faces on video pages.${customNote}`
      : `Manual mode: drag/resize the ${name.toLowerCase()} on the video.${customNote}`)
    : 'Super Caput is off.';
}

async function save(patch = {}) {
  settings = {
    ...settings,
    ...patch,
    manual: { ...settings.manual, ...(patch.manual || {}) }
  };
  normalizeSpeedSettings();
  await chrome.storage.sync.set({ phSettings: settings });
  render();
}

els.enabled.addEventListener('change', () => save({ enabled: els.enabled.checked }));
els.mode.addEventListener('change', () => save({ mode: els.mode.value }));
els.overlay.addEventListener('change', async () => {
  const overlay = els.overlay.value;
  // Solid overlays look better without wobble.
  let motion = settings.motion;
  // WIP: 'custom' overlay option hidden in UI for now.
  if (SOLID_OVERLAYS.includes(overlay) && settings.motion === 'smooth') motion = 'stable';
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
els.scanInterval.addEventListener('input', () => {
  const v = clamp(Math.round(Number(els.scanInterval.value)), 60, 500);
  save({ scanIntervalMs: v });
});
els.hideDelay.addEventListener('input', () => {
  const v = clamp(Math.round(Number(els.hideDelay.value)), 100, 1000);
  save({ hideDelayMs: v });
});
els.fade.addEventListener('input', () => {
  const v = clamp(Math.round(Number(els.fade.value)), 0, 400);
  save({ fadeMs: v });
});
els.recalibrate.addEventListener('click', () => save({ recalibrateAt: Date.now() }));
els.resetManual.addEventListener('click', () => save({ manual: { ...DEFAULTS.manual } }));

// WIP: custom image upload feature hidden for now (resume later).
if (els.openUpload) {
  els.openUpload.addEventListener('click', () => {
    chrome.tabs.create({ url: chrome.runtime.getURL('upload.html') });
  });
}

if (els.clearCustom) {
  els.clearCustom.addEventListener('click', async () => {
    customImageData = '';
    await chrome.storage.local.remove('phCustomImage');
    await sendToActiveTab({ type: 'PH_COMMAND', command: 'setCustomImage', value: '' });
    render();
  });
}

load().catch((err) => {
  els.status.textContent = 'Could not load settings.';
  // eslint-disable-next-line no-console
  console.error(err);
});
