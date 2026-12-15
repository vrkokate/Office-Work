// Med. Bill v74 – shared safe text and calculation utilities.
export function escapeHTML(value) { return String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
export function multiplyRateDays(rate, days) { return (Number(rate) || 0) * (Number(days) || 0); }
