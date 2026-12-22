const DEFAULTS = {
  enabled: true,
  mode: 'auto',
  padding: 0.35,
  manual: { x: 0.72, y: 0.58, size: 0.28 },
  recalibrateAt: 0
};

const els = {
  enabled: document.getElementById('enabled'),
  mode: document.getElementById('mode'),
  padding: document.getElementById('padding'),
  paddingValue: document.getElementById('paddingValue'),
  recalibrate: document.getElementById('recalibrate'),
  resetManual: document.getElementById('resetManual'),
  status: document.getElementById('status')
};

let settings = { ...DEFAULTS, manual: { ...DEFAULTS.manual } };

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

async function load() {
  const stored = await chrome.storage.sync.get('phSettings');
  settings = { ...DEFAULTS, ...(stored.phSettings || {}), manual: { ...DEFAULTS.manual, ...((stored.phSettings || {}).manual || {}) } };
  render();
}

function render() {
  els.enabled.checked = !!settings.enabled;
  els.mode.value = settings.mode === 'manual' ? 'manual' : 'auto';
  const padPct = Math.round(clamp(Number(settings.padding) || 0, 0, 1.5) * 100);
  els.padding.value = String(padPct);
  els.paddingValue.textContent = `(${padPct}%)`;
  els.status.textContent = settings.enabled
    ? (settings.mode === 'auto'
      ? 'Auto mode: tracking faces on Learn video pages.'
      : 'Manual mode: drag the pumpkin on the video; scroll to resize.')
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
els.padding.addEventListener('input', () => {
  const v = clamp(Number(els.padding.value) / 100, 0, 1.5);
  save({ padding: v });
});
els.recalibrate.addEventListener('click', () => save({ recalibrateAt: Date.now() }));
els.resetManual.addEventListener('click', () => save({ manual: { ...DEFAULTS.manual } }));

load().catch((err) => {
  els.status.textContent = 'Could not load settings.';
  // eslint-disable-next-line no-console
  console.error(err);
});
