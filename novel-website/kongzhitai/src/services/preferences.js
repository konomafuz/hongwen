// 用户外观/动效偏好，持久化到 localStorage，应用到 body data 属性
const STORAGE_KEY = 'yh.settings.v1';

const DEFAULTS = {
  fontSize: 'm', // s | m | l
  contrast: 'normal', // normal | high
  motion: 'on', // on | off
};

let memoryStore = null;

function readRaw() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (_) {
    return memoryStore;
  }
}

function writeRaw(value) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch (_) {
    memoryStore = value;
  }
}

export function getPrefs() {
  const stored = readRaw() || {};
  return { ...DEFAULTS, ...stored };
}

export function setPref(key, value) {
  const next = { ...getPrefs(), [key]: value };
  writeRaw(next);
  applyPrefs();
  return next;
}

export function applyPrefs() {
  if (typeof document === 'undefined' || !document.body) return;
  const p = getPrefs();
  document.body.dataset.yhFont = p.fontSize;
  document.body.dataset.yhContrast = p.contrast;
  document.body.dataset.yhMotion = p.motion;
}
