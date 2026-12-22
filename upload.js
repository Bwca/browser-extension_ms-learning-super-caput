// WIP: Custom image upload feature is hidden/paused for now. Resume later.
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
  file: document.getElementById('file'),
  clear: document.getElementById('clear'),
  preview: document.getElementById('preview'),
  status: document.getElementById('status')
};

let customImageData = '';

function setStatus(msg) { els.status.textContent = msg; }

function renderPreview() {
  if (customImageData) {
    els.preview.src = customImageData;
    els.preview.classList.remove('empty');
  } else {
    els.preview.removeAttribute('src');
    els.preview.classList.add('empty');
  }
}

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
        resolve(canvas.toDataURL('image/png'));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

async function sendToLearnTabs(message) {
  try {
    const tabs = await chrome.tabs.query({ url: ['https://learn.microsoft.com/*'] });
    for (const tab of tabs) {
      try { await chrome.tabs.sendMessage(tab.id, message); } catch (e) {}
    }
  } catch (e) {}
}

async function load() {
  const local = await chrome.storage.local.get('phCustomImage');
  customImageData = (local && local.phCustomImage) || '';
  renderPreview();
  if (customImageData) setStatus('Custom image is saved. You can replace it or clear it.');
}

els.file.addEventListener('change', async () => {
  const file = els.file.files && els.file.files[0];
  if (!file) return;
  try {
    setStatus('Loading image...');
    customImageData = await readImageAsDataUrl(file, 384);
    await chrome.storage.local.set({ phCustomImage: customImageData });
    const check = await chrome.storage.local.get('phCustomImage');
    if (!check || !check.phCustomImage) {
      throw new Error('Image was not saved (storage limit?). Try a smaller image.');
    }
    customImageData = check.phCustomImage;
    renderPreview();

    // Select custom overlay in settings.
    const stored = await chrome.storage.sync.get('phSettings');
    const settings = { ...DEFAULTS, ...(stored.phSettings || {}), manual: { ...DEFAULTS.manual, ...((stored.phSettings || {}).manual || {}) } };
    settings.overlay = 'custom';
    if (settings.motion === 'smooth') settings.motion = 'stable';
    await chrome.storage.sync.set({ phSettings: settings });

    // Notify open Learn tabs directly.
    await sendToLearnTabs({ type: 'PH_COMMAND', command: 'setCustomImage', value: customImageData });
    await sendToLearnTabs({ type: 'PH_COMMAND', command: 'setOverlay', value: 'custom' });

    setStatus('Custom image saved and selected. Reload the Learn video page if needed.');
  } catch (err) {
    console.error(err);
    setStatus((err && err.message) ? err.message : 'Could not load that image.');
  } finally {
    els.file.value = '';
  }
});

els.clear.addEventListener('click', async () => {
  customImageData = '';
  await chrome.storage.local.remove('phCustomImage');
  renderPreview();
  await sendToLearnTabs({ type: 'PH_COMMAND', command: 'setCustomImage', value: '' });
  setStatus('Custom image cleared.');
});

load().catch((err) => {
  console.error(err);
  setStatus('Could not load custom image settings.');
});
