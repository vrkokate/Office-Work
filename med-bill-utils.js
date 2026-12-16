// Med. Bill v80 – common safe formatting and calculation utilities.
export function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
export function multiplyRateDays(rate, days) { return (Number(rate) || 0) * (Number(days) || 0); }
export function formatDateDDMMYYYY(value) {
  if (!value) return ''; const text = String(value).trim();
  let m = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (m) return `${m[3].padStart(2,'0')}/${m[2].padStart(2,'0')}/${m[1]}`;
  m = text.match(/^(\d{1,2})[/. -](\d{1,2})[/. -](\d{4})$/);
  return m ? `${m[1].padStart(2,'0')}/${m[2].padStart(2,'0')}/${m[3]}` : text;
}
export function normalizeDateTyping(value) {
  const digits = String(value ?? '').replace(/\D/g, '').slice(0, 8);
  if (digits.length > 4) return `${digits.slice(0,2)}/${digits.slice(2,4)}/${digits.slice(4)}`;
  if (digits.length > 2) return `${digits.slice(0,2)}/${digits.slice(2)}`;
  return digits;
}
