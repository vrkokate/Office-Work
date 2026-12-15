// Med. Bill v74 – storage helpers. Uses existing local device storage; no backend is introduced.
export function readJSON(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } }
export function writeJSON(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
export function removeKey(key) { localStorage.removeItem(key); }
