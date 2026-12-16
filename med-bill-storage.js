// Med. Bill v80 – guarded local storage helpers.
export function readJSON(key, fallback) {
  try { const value = localStorage.getItem(key); return value === null ? fallback : (JSON.parse(value) ?? fallback); }
  catch { return fallback; }
}
export function writeJSON(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; }
  catch (error) { console.error('Med. Bill storage write failed:', error); return false; }
}
export function removeKey(key) {
  try { localStorage.removeItem(key); return true; }
  catch (error) { console.error('Med. Bill storage remove failed:', error); return false; }
}
