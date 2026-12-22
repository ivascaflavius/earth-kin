// Small helpers for building panels.
export const $ = (s, r = document) => r.querySelector(s);
export const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const ital = s => esc(s).replace(/\*([^*]+)\*/g, '<i>$1</i>');          // *Tiktaalik* in texts
export const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const cache = new Map();
export function load(file) {
  if (!cache.has(file)) cache.set(file, fetch('data/' + file).then(r => { if (!r.ok) throw new Error(file + ' ' + r.status); return r.json(); }).catch(e => { cache.delete(file); throw e; }));
  return cache.get(file);
}
export const store = {
  key: 'earth-kin.v1', data: { schemaVersion: 1 },
  read() { try { const d = JSON.parse(localStorage.getItem(this.key)); if (d && d.schemaVersion === 1) this.data = d; } catch { /* storage off */ } },
  put(k, v) { this.data[k] = v; try { localStorage.setItem(this.key, JSON.stringify(this.data)); } catch { /* storage off */ } }
};
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
