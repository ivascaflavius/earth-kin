// Draws the tree and handles its gestures. Layout lives in layout.js.
import { C } from '../config.js';
import { S, age } from '../strings.js';
import { state, set, wake, addView } from '../state.js';
import { surface } from '../canvas.js';
import { makeAxis, toX, toT, ticks, allPeriods } from '../time.js';
import { layout, makeLayout, rowFor, size, TIP, CLOSED, OPEN, PIN } from './layout.js';
import { undated, label, path, within } from './model.js';
import { calm } from '../dom.js';

const BONE = '#e8e2d2', TOP = 26;
let m, sf, g, out, cur, had, icons, sheet, dirty = true, need = true, grad = null, W = 0, H = 0, P0 = 12, P1 = 0, root = 0, zoom = 1, scroll = 0;
let hover = -1, armed = -1, onAct, links = [], loss = null;
const ax = makeAxis(), goal = { old: C.OLDEST, m: 0 }, texts = new Map(), brown = { c: null };

export function initTree(cv, model, opts) {
  m = model; out = makeLayout(m); cur = new Float32Array(m.n).fill(-1); had = new Uint8Array(m.n); root = m.root; onAct = opts.act; links = opts.links;
  sf = surface(cv, (w, h) => { W = w; H = h; P1 = w - Math.min(270, Math.max(132, w * (w < 500 ? .43 : .3))); grad = null; need = true; poke(); });
  g = sf.g; gestures(cv); addView(frame);
}
export function setIcons(img, map) { sheet = img; icons = map; const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const q = c.getContext('2d'); q.drawImage(img, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#b98f5e'; q.fillRect(0, 0, c.width, c.height); brown.c = c; poke(); }
export function poke() { dirty = true; wake(); }
export function relayout() { need = true; poke(); }
export const treeInfo = () => ({ root, zoom, rows: out.n, rowH: out.rowH });
export function resetZoom() { zoom = 1; scroll = 0; relayout(); }
export function setZoom(z) { const c = (H - TOP) / 2; zoomAt(z / zoom, c + TOP); }
export function flash(ev) { loss = ev; poke(); }                                       // extinction view: {from,to,k 0..1}
export const nodeY = i => cur[rowFor(m, out, i)] + TOP - scroll;

const axisOld = r => m.parent[r] < 0 ? C.OLDEST : Math.max(.05, m.src[r].tip ? m.age[m.parent[r]] * 1.05 : Math.min(C.OLDEST, m.age[r] + (m.age[m.parent[r]] - m.age[r]) * .5));
function maxZoom() { const n = size(m, root, state.lost) || 1; return Math.max(1, n * C.ROW_MAX / Math.max(1, H - TOP)); }

function sync() {
  need = false; const r = m.index.get(state.focus) ?? m.root;
  if (r !== root) { root = r; zoom = 1; scroll = 0; armed = -1; }
  goal.old = axisOld(root); goal.m = state.straight ? 1 : 0; zoom = Math.min(zoom, maxZoom());
  const pins = []; if (state.id && m.index.has(state.id)) pins.push(m.index.get(state.id));
  if (state.marks) for (const p of state.marks.paths) if (m.index.has(p) && m.src[m.index.get(p)].tip && state.marks.pin !== false) pins.push(m.index.get(p));
  had.set(out.vis); layout(m, root, (H - TOP - 6) * zoom, state.lost, [...new Set(pins)], out);
  for (let i = 0; i < m.n; i++) if (out.vis[i] && !had[i]) { let p = m.parent[i]; while (p >= 0 && !had[p]) p = m.parent[p]; cur[i] = p >= 0 && cur[p] >= 0 ? cur[p] : out.y[i]; }
  if (calm()) cur.set(out.y); clampScroll();
}
function clampScroll() { scroll = Math.max(0, Math.min(scroll, out.height - (H - TOP - 6))); }

function frame(now, dt) {
  if (!sf.visible) return false;
  if (need) { sync(); dirty = true; }
  let moving = false; const f = calm() ? 1 : 1 - Math.exp(-dt * 4 / C.TREE_ANIM), fa = calm() ? 1 : 1 - Math.exp(-dt * 4 / C.AXIS_ANIM), fm = calm() ? 1 : dt / C.SCALE_ANIM;
  for (let i = 0; i < m.n; i++) if (out.vis[i]) { const d = out.y[i] - cur[i]; if (Math.abs(d) > .3) { cur[i] += d * f; moving = true; } else cur[i] = out.y[i]; }
  const lo = Math.log(ax.old), lg = Math.log(goal.old); if (Math.abs(lo - lg) > .002) { ax.old = Math.exp(lo + (lg - lo) * fa); grad = null; moving = true; } else if (ax.old !== goal.old) { ax.old = goal.old; grad = null; }
  if (ax.m !== goal.m) { const d = goal.m - ax.m; ax.m = Math.abs(d) <= fm ? goal.m : ax.m + Math.sign(d) * fm; grad = null; moving = true; }
  if (moving) dirty = true; if (dirty) { dirty = false; draw(); }
  return moving;
}
const X = t => P0 + Math.max(0, Math.min(1.002, toX(ax, t))) * (P1 - P0);
function makeGrad() {
  grad = g.createLinearGradient(P0, 0, P1, 0); let last = 0;
  for (const p of allPeriods()) { const a = Math.max(0, Math.min(1, toX(ax, p.start))), b = Math.max(0, Math.min(1, toX(ax, p.end))); if (b <= a) continue; grad.addColorStop(Math.max(last, a), p.colour); grad.addColorStop(b, p.colour); last = b; }
}
// what each lineage is doing at T
const started = i => m.parent[i] < 0 || m.age[m.parent[i]] >= state.t;
const lives = i => m.end[i] <= state.t + 1e-9;
const SOLID = 0, FADE = 1, DOT = 2, JOIN = 3, FAINT = 4;
function trace(what, bright) {                                       // adds every line of one kind to the current path
  for (let i = 0; i < m.n; i++) {
    const v = out.vis[i]; if (!v || (i === root && v === OPEN && m.parent[i] < 0)) continue;
    if (bright !== null && lives(i) !== bright) continue;
    const d = m.src[i], p = m.parent[i], y = cur[i], x0 = i === root || p < 0 ? P0 : X(m.age[p]);
    if (what === JOIN || what === FAINT) {
      if (i === root || p < 0) continue; const soft = undated(m.src[p]); if (soft !== (what === FAINT)) continue;
      const py = cur[v === PIN ? upVisible(p) : p]; if (Math.abs(py - y) > .5) { g.moveTo(x0, py); g.lineTo(x0, y); } continue;
    }
    if (!d.tip) { if (what === SOLID) { g.moveTo(x0, y); g.lineTo(X(m.age[i]), y); } continue; }
    const known = d.first && !d.flagged, a = known ? X(d.first[1]) : 0, z = known ? X(d.last[0]) : 0;
    if (what === SOLID) { if (known) { g.moveTo(Math.min(a, z), y); g.lineTo(Math.max(z, Math.min(a, z) + 2), y); } }
    else if (what === FADE) { if (known) { const o = X(d.first[0]), e = X(d.last[1]); if (a - o > 1) { g.moveTo(Math.max(o, x0), y); g.lineTo(a, y); } if (e - z > 1) { g.moveTo(z, y); g.lineTo(e, y); } } }
    else if (what === DOT) { const e = known ? X(d.first[0]) : d.last ? X(d.last[1]) : x0 + 14; if (e - x0 > 2) { g.moveTo(x0, y); g.lineTo(e, y); } }
  }
}
function upVisible(i) { while (i >= 0 && !out.vis[i]) i = m.parent[i]; return i; }
function lines(bright, k, w) {
  g.strokeStyle = grad; g.lineWidth = w;
  g.globalAlpha = k; g.beginPath(); trace(SOLID, bright); trace(JOIN, bright); g.stroke();
  g.globalAlpha = k * .5; g.beginPath(); trace(FADE, bright); g.stroke();
  g.lineWidth = 1.2; g.globalAlpha = k * .8; g.setLineDash([1.5, 4]); g.beginPath(); trace(DOT, bright); g.stroke();
  g.globalAlpha = k * .55; g.setLineDash([3, 4]); g.beginPath(); trace(FAINT, bright); g.stroke(); g.setLineDash([]);
}
function wedges(bright, k) {
  g.fillStyle = grad; g.globalAlpha = k * .55; g.beginPath();
  for (let r = 0; r < out.n; r++) { const i = out.rows[r]; if (out.vis[i] !== CLOSED || (bright !== null && lives(i) !== bright)) continue; const y = cur[i], h = Math.min(9, out.rowH * .3), a = X(m.age[i]), b = Math.max(a + 3, X(m.end[i])); g.moveTo(a, y); g.lineTo(b, y - h); g.lineTo(b, y + h); g.closePath(); }
  g.fill();
}
function shorten(s, w, font) {
  const key = font + w + s; let t = texts.get(key); if (t !== undefined) return t; t = s;
  if (g.measureText(t).width > w) { while (t.length > 2 && g.measureText(t + '…').width > w) t = t.slice(0, -1); t = t.trimEnd() + '…'; }
  if (texts.size > 3000) texts.clear(); texts.set(key, t); return t;
}
function draw() {
  const k = sf.k; g.setTransform(k, 0, 0, k, 0, 0); g.globalAlpha = 1; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); if (!grad) makeGrad();
  const T = state.t, tx = X(T), before = T > ax.old;
  // period strip and round-number ticks
  g.fillStyle = grad; g.fillRect(P0, 0, P1 - P0, 5); g.font = '11px ' + S.sans; g.textBaseline = 'middle'; g.fillStyle = '#a9a391'; g.strokeStyle = '#26241f'; g.lineWidth = 1; g.beginPath();
  for (const q of ticks(ax, 46 / (P1 - P0))) { const x = P0 + q.x * (P1 - P0); g.moveTo(x, TOP); g.lineTo(x, H); g.textAlign = q.x > .97 ? 'right' : q.x < .04 ? 'left' : 'center'; g.fillText(S.tick(q.t), x, 16); } g.stroke();
  g.save(); g.beginPath(); g.rect(0, TOP, W, H - TOP); g.clip(); g.translate(0, TOP - scroll); g.lineCap = 'butt';
  const lit = armed >= 0 ? armed : hover, sel = state.id ? rowFor(m, out, m.index.get(state.id)) : -1;
  if (lit >= 0 && out.vis[lit]) { g.fillStyle = '#ffffff14'; g.fillRect(0, cur[lit] - out.rowH / 2, W, out.rowH); }
  if (sel >= 0) { g.fillStyle = '#ffffff1f'; g.fillRect(0, cur[sel] - out.rowH / 2, W, out.rowH); }
  lines(null, .2, 1.4); wedges(null, .2);                                   // ghosts: what is still to come
  g.save(); g.beginPath(); g.rect(0, scroll - 4, before ? 0 : tx, H + 8); g.clip(); lines(false, .55, 1.4); wedges(false, .5); lines(true, 1, 2.2); wedges(true, 1); g.restore();
  bars(tx); sym(tx); marks(); ends(T, tx);
  g.globalAlpha = 1; names(T); g.restore();
  if (!before) { g.strokeStyle = BONE; g.globalAlpha = .9; g.lineWidth = 1.2; g.beginPath(); g.moveTo(tx, 5); g.lineTo(tx, H); g.stroke(); g.globalAlpha = 1; }
}
function bars(tx) {                                                          // a small bar where a lineage stops
  g.strokeStyle = grad; g.lineWidth = 2; g.globalAlpha = .7; g.beginPath();
  for (let r = 0; r < out.n; r++) { const i = out.rows[r]; if (m.living[i] || !m.src[i].tip || !m.src[i].last || m.src[i].flagged) continue; const x = X(m.src[i].last[1]); if (x > tx + 1) continue; g.moveTo(x, cur[i] - 5); g.lineTo(x, cur[i] + 5); } g.stroke();
}
function ends(T, tx) {                                                       // dots on every lineage that crosses T
  if (T > ax.old) return; g.fillStyle = BONE; g.globalAlpha = 1; g.beginPath();
  for (let i = 0; i < m.n; i++) if (out.vis[i] && started(i) && lives(i) && (out.vis[i] !== OPEN || m.age[i] < T)) { g.moveTo(tx + 2.4, cur[i]); g.arc(tx, cur[i], 2.4, 0, 7); } g.fill();
}
function sym(tx) {                                                           // cells that moved into other cells
  g.strokeStyle = BONE; g.lineWidth = 1.2; g.setLineDash([2, 3]);
  for (const l of links) {
    const a = rowFor(m, out, l.a), b = rowFor(m, out, l.b); if (a < 0 || b < 0 || a === b || !within(m, l.a, root) || !within(m, l.b, root)) continue;
    const x0 = X(l.hi), x1 = X(l.lo), ya = cur[a], yb = cur[b], x = (x0 + x1) / 2; g.globalAlpha = tx >= x0 ? .75 : .2;
    g.beginPath(); g.moveTo(x, ya); g.bezierCurveTo(x + 26, ya + (yb - ya) * .3, x + 26, ya + (yb - ya) * .7, x, yb); g.stroke();
  }
  g.setLineDash([]);
}
function marks() {                                                           // paths for cousins, tours, groups
  const mk = state.marks; if (!mk) return; g.strokeStyle = BONE; g.lineWidth = 3; g.globalAlpha = .95; g.lineJoin = 'round';
  const stop = mk.meet ? m.index.get(mk.meet) : -1;
  for (const p of mk.paths) {
    let i = m.index.get(p); if (i === undefined || !within(m, i, root)) continue; const at = rowFor(m, out, i); g.beginPath(); const d = m.src[i];
    let x = m.src[at].tip || at === i ? (d.tip ? X(m.end[i]) : X(m.age[i])) : X(m.age[at]); if (mk.short && !d.tip) { dot(X(m.age[at]), cur[at]); continue; }
    i = at; g.moveTo(x, cur[i]);
    while (i !== root && i !== stop && m.parent[i] >= 0) { const q = upVisible(m.parent[i]); const jx = X(m.age[m.parent[i]]); g.lineTo(jx, cur[i]); g.lineTo(jx, cur[q]); i = q; if (mk.short) break; }
    g.stroke();
  }
  if (stop >= 0 && out.vis[stop]) dot(X(m.age[stop]), cur[stop]);
}
function dot(x, y) { g.fillStyle = BONE; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fill(); }
function names(T) {
  const x = P1 + 10, room = W - x - 6, tall = out.rowH, f1 = `13px ${S.serif}`, top = scroll - tall, bot = scroll + H;
  for (let r = 0; r < out.n; r++) {
    const i = out.rows[r], d = m.src[i], y = cur[i]; if (y < top || y > bot) continue;
    const on = started(i) && lives(i) && !(d.tip && d.first && !d.flagged && d.first[0] < T); let tx = x, dead = m.end[i] > T + 1e-9;
    if (d.tip && icons && icons.cells[d.id] && !state.marks?.blind) {
      const c = icons.cells[d.id], h = Math.min(tall - 4, 30), w = h * c[2] / icons.h, slot = h * 1.5; let a = on ? 1 : .38;
      let src = sheet; if (loss && dead && m.end[i] >= loss.to - .6 && m.end[i] <= loss.from + .6) { src = brown.c; a = .35 + .65 * (1 - loss.k); }
      g.globalAlpha = a; g.drawImage(src, c[0], c[1], c[2], icons.h, tx + (slot - w) / 2, y - h / 2, w, h); tx += slot + 6;
    } else if (!d.tip) { g.globalAlpha = on ? 1 : .5; g.fillStyle = BONE; g.beginPath(); g.moveTo(tx + 3, y - 4.5); g.lineTo(tx + 9, y); g.lineTo(tx + 3, y + 4.5); g.fill(); tx += 15; }
    g.globalAlpha = on ? 1 : .62; g.font = f1; g.textAlign = 'left'; g.fillStyle = BONE;
    const star = m.star[i] ? ' ★' : '', n = d.tip ? '' : ' · ' + size(m, i, state.lost);
    g.fillText(shorten(label(d), room - (tx - x) - (n ? 28 : star ? 16 : 0), f1) + n + star, tx, y + .5);
  }
  // names of open branches, where the line is long enough
  g.font = `italic 11px ${S.serif}`; g.fillStyle = BONE; g.textAlign = 'right';
  for (let i = 0; i < m.n; i++) if (out.vis[i] === OPEN && i !== root) {
    const b = X(m.age[i]), a = X(m.age[m.parent[i]]), t = label(m.src[i]); if (b - a < 40) continue; const s = g.measureText(t).width; if (s > b - a - 6) continue;
    g.globalAlpha = started(i) ? .85 : .35; g.fillText(t, b - 4, cur[i] - 8);
  }
}
// ---- gestures ----
function rowAt(py) { const y = py - TOP + scroll; let b = -1, bd = 1e9; for (let r = 0; r < out.n; r++) { const d = Math.abs(cur[out.rows[r]] - y); if (d < bd) { bd = d; b = out.rows[r]; } } return bd < Math.max(24, out.rowH) ? b : -1; }
function zoomAt(f, py) {
  const z = Math.max(1, Math.min(maxZoom(), zoom * f)); if (z === zoom) return false; const r = z / zoom, p = py - TOP; zoom = z;
  for (let i = 0; i < m.n; i++) if (cur[i] >= 0) cur[i] *= r; scroll = (scroll + p) * r - p; relayout(); return true;
}
export function arm(i) { armed = i; poke(); onAct.arm(i); }
export function act(i) { arm(-1); if (i < 0) return; if (out.vis[i] === CLOSED) onAct.focus(m.src[i].id); else onAct.open(m.src[i].id); }
function gestures(cv) {
  const pts = new Map(); let start = null, mode = null, pinch = 0, outward = 0;
  const pos = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); const p = pos(e); pts.set(e.pointerId, p); if (pts.size === 1) { start = { ...p, scroll, t: performance.now(), type: e.pointerType }; mode = null; } else { mode = 'pinch'; pinch = gap(); } });
  const gap = () => { const [a, b] = [...pts.values()]; return Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)); };
  cv.addEventListener('pointermove', e => {
    const p = pos(e);
    if (!pts.has(e.pointerId)) { if (e.pointerType === 'mouse') { const h = p.y > TOP ? rowAt(p.y) : -1; if (h !== hover) { hover = h; cv.style.cursor = h >= 0 ? 'pointer' : ''; poke(); } } return; }
    pts.set(e.pointerId, p);
    if (mode === 'pinch' && pts.size === 2) { const n = gap(), [a, b] = [...pts.values()]; const ok = zoomAt(n / pinch, (a.y + b.y) / 2); if (!ok && n < pinch * .7) { outward = 1; } pinch = ok ? n : pinch; return; }
    if (!start) return; const dx = p.x - start.x, dy = p.y - start.y;
    if (!mode && Math.hypot(dx, dy) > 7) mode = Math.abs(dy) > Math.abs(dx) && out.height > H - TOP ? 'pan' : Math.abs(dx) >= Math.abs(dy) ? 'time' : 'idle';
    if (mode === 'pan') { scroll = start.scroll - dy; clampScroll(); poke(); }
    if (mode === 'time') set({ t: Math.min(C.OLDEST, Math.max(0, toT(ax, Math.max(0, Math.min(1, (p.x - P0) / (P1 - P0)))))), playing: false });
  });
  const up = e => {
    if (!pts.has(e.pointerId)) return; pts.delete(e.pointerId);
    if (outward && !pts.size) { outward = 0; onAct.up(); }
    if (!mode && start && e.type === 'pointerup' && performance.now() - start.t < 700) {
      const i = start.y > TOP ? rowAt(start.y) : -1; if (i < 0) arm(-1); else if (start.type === 'mouse' || out.rowH >= 40 || armed === i) act(i); else arm(i);
    }
    if (!pts.size) { start = null; mode = null; }
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('pointerleave', () => { if (hover >= 0) { hover = -1; poke(); } });
  let spill = 0; cv.addEventListener('wheel', e => { e.preventDefault(); const d = Math.max(-60, Math.min(60, e.deltaY * (e.deltaMode ? 16 : 1))); const ok = zoomAt(Math.exp(-d * (e.ctrlKey ? .02 : .004)), pos(e).y); spill = !ok && d > 0 ? spill + d : 0; if (spill > 260) { spill = 0; onAct.up(); } }, { passive: false });
}
export { m as model, path };
