// Typo-tolerant search over species, branches, everyday groups and tools.
import { S } from '../strings.js';
const flat = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
let items = [];
export function setItems(list) { items = list.map(i => ({ ...i, keys: i.keys.filter(Boolean).map(flat) })); }
/** Edit distance with an early stop; swapped neighbours count once. */
export function distance(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1; let p2 = [], p = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const c = [i]; let low = i;
    for (let j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], p2[j - 2] + 1); low = Math.min(low, c[j]); }
    if (low > max) return max + 1; p2 = p; p = c;
  }
  return p[b.length];
}
export function find(q, n = 12) {
  q = flat(q); if (!q) return []; const max = q.length < 3 ? 0 : q.length < 8 ? 1 : 2, out = [];
  for (const it of items) {
    let best = 99;
    for (const [n, k] of it.keys.entries()) {
      let s = k === q ? 0 : k.startsWith(q) ? 1 : k.split(' ').some(w => w.startsWith(q)) ? 2 : k.includes(q) && q.length > 2 ? 4 : 99;
      if (s === 99 && max) for (const w of [k, ...k.split(' ')]) { const d = Math.min(distance(q, w, max), w.length > q.length ? distance(q, w.slice(0, q.length), max) + .5 : 99); if (d <= max + .5) s = Math.min(s, 5 + d); }
      best = Math.min(best, s + (n > 1 ? .6 : 0));
    }
    if (best < 90) out.push([best + (it.kind === 'species' ? 0 : .3), it]);
  }
  return out.sort((a, b) => a[0] - b[0] || a[1].title.length - b[1].title.length).slice(0, n).map(o => o[1]);
}
