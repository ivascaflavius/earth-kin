// Semantic zoom. Pure functions, no drawing.
// The biggest branches open first, in one fixed order, and opening stops at the first one that does not fit.
// So the rows never overflow the height, and a branch never closes while the visitor zooms in.
import { C } from '../config.js';
export const HIDDEN = 0, TIP = 1, CLOSED = 2, OPEN = 3, PIN = 4;
export function makeLayout(m) { return { y: new Float32Array(m.n), vis: new Uint8Array(m.n), rows: new Int16Array(m.n + 8), n: 0, rowH: C.ROW, height: 0 }; }
const orders = new WeakMap();
function openOrder(m, root, lost) {
  let c = orders.get(m); if (!c) orders.set(m, c = new Map()); const key = root + (lost ? 'a' : 'l'); let o = c.get(key);
  if (!o) {
    o = []; const heap = [root];
    while (heap.length) {                                   // parents always come before their children
      let b = 0; for (let k = 1; k < heap.length; k++) if (m.weight[heap[k]] > m.weight[heap[b]]) b = k;
      const i = heap.splice(b, 1)[0]; o.push(i);
      for (const k of m.kids[i]) if (!m.src[k].tip && size(m, k, lost)) heap.push(k);
    }
    c.set(key, o);
  }
  return o;
}
export const size = (m, i, lost) => lost ? m.tips[i] : m.living[i];
/** pins: indexes of tips that must keep their own row. */
export function layout(m, root, height, lost, pins, out) {
  const { y, vis, rows } = out; vis.fill(HIDDEN); let count = 1;
  const pinned = pins.filter(p => size(m, p, lost) && inside(m, p, root)); const cap = Math.max(1, Math.floor(height / C.ROW) - pinned.length);
  vis[root] = m.src[root].tip ? TIP : CLOSED;
  if (vis[root] === CLOSED) for (const i of openOrder(m, root, lost)) {
    let k = 0; for (const c of m.kids[i]) if (size(m, c, lost)) k++;
    if (count - 1 + k > cap && i !== root) break;
    vis[i] = OPEN; count += k - 1;
    for (const c of m.kids[i]) if (size(m, c, lost)) vis[c] = m.src[c].tip ? TIP : CLOSED;
  }
  let n = 0;
  (function walk(i) {
    if (vis[i] === OPEN) { for (const c of m.kids[i]) if (vis[c]) walk(c); return; }
    rows[n++] = i;
    if (vis[i] === CLOSED) for (const p of pinned) if (inside(m, p, i) && !vis[p]) { vis[p] = PIN; rows[n++] = p; }
  })(root);
  out.n = n; out.rowH = Math.min(C.ROW_MAX, Math.max(C.ROW, height / n)); out.height = Math.max(height, n * out.rowH);
  const top = Math.max(0, (height - n * out.rowH) / 2);
  for (let r = 0; r < n; r++) y[rows[r]] = top + (r + .5) * out.rowH;
  (function place(i) {
    if (vis[i] !== OPEN) return y[i]; let a = Infinity, b = -Infinity;
    for (const c of m.kids[i]) if (vis[c]) { const v = place(c); if (v < a) a = v; if (v > b) b = v; }
    return y[i] = (a + b) / 2;
  })(root);
  return out;
}
function inside(m, i, anc) { while (i >= 0 && i !== anc) i = m.parent[i]; return i === anc; }
/** The visible row that stands for node i, or -1. */
export function rowFor(m, out, i) { while (i >= 0 && !out.vis[i]) i = m.parent[i]; return i; }
