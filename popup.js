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
  status: document.getElementById('status')
};

let settings = { ...DEFAULTS, manual: { ...DEFAULTS.manual } };

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

async function load() {
  const stored = await chrome.storage.sync.get('phSettings');
  settings = { ...DEFAULTS, ...(stored.phSettings || {}), manual: { ...DEFAULTS.manual, ...((stored.phSettings || {}).manual || {}) } };
  if (Number(settings.padding) < 0.8) settings.padding = DEFAULTS.padding;
  if (! (stored.phSettings || {}).motion && (settings.overlay === 'bucket' || settings.overlay === 'bag')) {
    settings.motion = 'stable';
  }
  render();
}

function render() {
  els.enabled.checked = !!settings.enabled;
  els.mode.value = settings.mode === 'manual' ? 'manual' : 'auto';
  els.overlay.value = settings.overlay || 'pumpkin';
  els.motion.value = (settings.motion === 'stable' || settings.motion === 'none') ? settings.motion : 'smooth';
  const padPct = Math.round(clamp(Number(settings.padding) || 0, 0, 3.0) * 100);
  els.padding.value = String(padPct);
  els.paddingValue.textContent = `(${padPct}%)`;
  const name = { pumpkin: 'Pumpkin', bucket: 'Bucket', bag: 'Paper bag' }[settings.overlay] || 'Pumpkin';
  els.status.textContent = settings.enabled
    ? (settings.mode === 'auto'
      ? `Auto mode: ${name} tracking faces on video pages.`
      : `Manual mode: drag/resize the ${name.toLowerCase()} on the video.`)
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
els.overlay.addEventListener('change', () => {
  const overlay = els.overlay.value;
  // Solid overlays look better without wobble.
  let motion = settings.motion;
  if ((overlay === 'bucket' || overlay === 'bag') && settings.motion === 'smooth') motion = 'stable';
  if (overlay === 'pumpkin' && settings.motion === 'stable') motion = 'smooth';
  save({ overlay, motion });
});
els.motion.addEventListener('change', () => save({ motion: els.motion.value }));
els.padding.addEventListener('input', () => {
  const v = clamp(Number(els.padding.value) / 100, 0, 3.0);
  save({ padding: v });
});
els.recalibrate.addEventListener('click', () => save({ recalibrateAt: Date.now() }));
els.resetManual.addEventListener('click', () => save({ manual: { ...DEFAULTS.manual } }));

load().catch((err) => {
  els.status.textContent = 'Could not load settings.';
  // eslint-disable-next-line no-console
  console.error(err);
});
