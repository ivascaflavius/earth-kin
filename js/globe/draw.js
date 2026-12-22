// The globe: orthographic drawing on a canvas, pins, and gestures.
import { C } from '../config.js';
import { S } from '../strings.js';
import { state, wake, addView } from '../state.js';
import { surface } from '../canvas.js';
import { periodAt } from '../time.js';
import { load, calm } from '../dom.js';
import * as R from './rotate.js';
const BONE = '#e8e2d2', LAND = '#2f2b23';
let g, simple, full = null, asked = false, sf, dirty = true, lon = 15, lat = 25, zoom = 1, touched = -1e9, movedAt = 0, still = false, pins = { sites: [], regions: [] }, place = null, flying = null, tapFn = null;
export const plates = () => g;
export async function loadGlobe() { const [p, s] = await Promise.all([load('plates.json'), load('coast-simple.json')]); g = R.makePlates(p); simple = R.makeCoast(s, g); }
export function initGlobe(cv, onTap) { tapFn = onTap; sf = surface(cv, () => { dirty = true; wake(); }); gestures(cv); addView(frame); }
export function globeChanged(time) { if (time) movedAt = performance.now(); still = false; dirty = true; wake(); }
export function setPins(p) { pins = p; touched = -1e9; globeChanged(false); }
export function setPlace(p) { place = p; globeChanged(false); }
export function lookAt(a, b) { flying = [a, b]; touched = -1e9; dirty = true; wake(); }
/** The mean of points, as [lon, lat], or null. */
export function middle(list) { let x = 0, y = 0, z = 0; for (const [a, b] of list) { const p = R.toXyz(a, b); x += p[0]; y += p[1]; z += p[2]; } return Math.hypot(x, y, z) < 1e-3 * list.length + 1e-9 ? list[0] || null : R.toLonLat(...[x, y, z].map(v => v / Math.hypot(x, y, z))); }
export const sitesAt = (sites, t) => sites.filter(s => s.plate != null && t <= s.crustFrom && t <= C.MAP_LIMIT);
function target(t) {
  const near = sitesAt(pins.sites, t); if (near.length) { const best = near.filter(s => s.max >= t && s.min <= t); return middle((best.length ? best : near).map(s => R.placeAt(g, s.plate, t, s.lon, s.lat))); }
  if (pins.regions.length && t < .02) return middle(pins.regions.map(r => [r[0], r[1]])); if (place && t <= place.crustFrom && t <= C.MAP_LIMIT) return R.placeAt(g, place.plate, t, place.lon, place.lat); return null;
}
function frame(now, dt) {
  if (!sf.visible) return false; let more = false; const t = state.t;
  if (now - touched > C.GLOBE_HANDS_OFF) {
    const goal = target(t) || flying; if (goal) { let d = ((goal[0] - lon + 540) % 360) - 180, e = Math.max(-60, Math.min(60, goal[1])) - lat; if (Math.abs(d) + Math.abs(e) > .4) { const f = calm() ? 1 : 1 - Math.exp(-dt / 1000 * C.GLOBE_TURN * 1.6); lon += d * f; lat += e * f; dirty = more = true; movedAt = now; } else flying = null; }
  }
  const moving = now - movedAt < C.GLOBE_SETTLE || more;
  if (!moving && !still) { still = true; dirty = true; if (!full && !asked && t <= C.MAP_LIMIT) { asked = true; load('coast.json').then(c => { full = R.makeCoast(c, g); globeChanged(false); }, () => { asked = false; }); } } else if (moving) still = false;
  if (dirty) { dirty = false; const w = sf.w, h = sf.h, r = Math.min(w, h, C.GLOBE_MAX) / 2 - 8; paint(sf.g, sf.k, w, h, { t, lon, lat, r: r * zoom, coast: still && full && t <= C.MAP_UNCERTAIN ? full : simple, pins, place }); }
  return moving || !still;
}
/** Draws one globe. Used for the main view and for the small globes on cards. */
export function paint(c, k, w, h, o) {
  const { t, r } = o, cx = w / 2, cy = h / 2, V = R.view(o.lon, o.lat); c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, w, h); c.globalAlpha = 1; c.lineJoin = 'round';
  c.fillStyle = '#0b0b0a'; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill();
  c.strokeStyle = '#4a4538'; c.lineWidth = 1; for (const a of [0, 23.44, -23.44, 66.56, -66.56]) parallel(c, V, a, cx, cy, r, a === 0 ? [] : [2, 5]); c.setLineDash([]);
  if (t <= C.MAP_LIMIT) {
    R.rotateAll(g, t, V); R.moveCoast(o.coast, g); land(c, o.coast, t, cx, cy, r);
    for (const s of o.pins.sites) { if (s.plate == null || t > s.crustFrom) continue; const p = seen(g, s.plate, s.lon, s.lat); if (p[2] < .02) continue; const now = s.max >= t && s.min <= t; pin(c, cx + p[0] * r, cy - p[1] * r, o.small ? 2.6 : 4.2, now); }
    if (t < .02) for (const q of o.pins.regions) { const p = at(V, q[0], q[1]); if (p[2] < .02) continue; const x = cx + p[0] * r, y = cy - p[1] * r; c.strokeStyle = BONE; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, 9, 0, 7); c.stroke(); pin(c, x, y, 3, true); }
    if (o.place && t <= o.place.crustFrom) { const p = seen(g, o.place.plate, o.place.lon, o.place.lat); if (p[2] > 0) flag(c, cx + p[0] * r, cy - p[1] * r, o.place.name); }
  }
  c.strokeStyle = periodAt(t).colour; c.lineWidth = o.small ? 2 : 3; c.beginPath(); c.arc(cx, cy, r + 1.5, 0, 7); c.stroke();
}
const at = (V, a, b) => { const p = R.toXyz(a, b); return [V[0] * p[0] + V[1] * p[1] + V[2] * p[2], V[3] * p[0] + V[4] * p[1] + V[5] * p[2], V[6] * p[0] + V[7] * p[1] + V[8] * p[2]]; };
function seen(q, plate, a, b) { const o = q.index.get(plate) * 9, M = q.mat, p = R.toXyz(a, b); return [M[o] * p[0] + M[o + 1] * p[1] + M[o + 2] * p[2], M[o + 3] * p[0] + M[o + 4] * p[1] + M[o + 5] * p[2], M[o + 6] * p[0] + M[o + 7] * p[1] + M[o + 8] * p[2]]; }
function parallel(c, V, la, cx, cy, r, dash) { c.setLineDash(dash); c.beginPath(); let on = false; for (let a = 0; a <= 360; a += 5) { const p = at(V, a, la); if (p[2] < 0) { on = false; continue; } const x = cx + p[0] * r, y = cy - p[1] * r; if (on) c.lineTo(x, y); else c.moveTo(x, y); on = true; } c.stroke(); }
function land(c, L, t, cx, cy, r) {
  // Outlines first, then the fill on top: borders shared by two pieces of crust disappear, and only the outer edge stays
  const P = L.out; c.beginPath();
  for (let i = 0; i < L.n; i++) {
    if (t > L.from[i] || t < L.to[i]) continue; const a = L.start[i], n = L.start[i + 1] - a; let on = false;
    for (let j = 0; j <= n; j++) { const q = (a + j % n) * 3; if (P[q + 2] <= 0) { on = false; continue; } const x = cx + P[q] * r, y = cy - P[q + 1] * r; if (on) c.lineTo(x, y); else c.moveTo(x, y); on = true; }
  }
  c.strokeStyle = BONE; c.lineWidth = 3.4; if (t > C.MAP_UNCERTAIN) c.setLineDash([4, 4]); c.stroke(); c.setLineDash([]); c.fillStyle = LAND; c.beginPath();
  for (let i = 0; i < L.n; i++) {                                               // hidden points slide to the rim, so shapes close along it
    if (t > L.from[i] || t < L.to[i]) continue; const a = L.start[i], b = L.start[i + 1]; let any = false; for (let j = a; j < b; j++) if (P[j * 3 + 2] > 0) { any = true; break; } if (!any) continue;
    for (let j = a; j < b; j++) { let x = P[j * 3], y = P[j * 3 + 1]; if (P[j * 3 + 2] < 0) { const l = 1 / (Math.hypot(x, y) || 1); x *= l; y *= l; } if (j === a) c.moveTo(cx + x * r, cy - y * r); else c.lineTo(cx + x * r, cy - y * r); } c.closePath();
  }
  c.fill('nonzero'); c.strokeStyle = LAND; c.lineWidth = 1.3; c.stroke();                // closes hairline gaps between the pieces
}
function pin(c, x, y, r, on) { c.globalAlpha = on ? 1 : .45; c.fillStyle = BONE; c.strokeStyle = '#000'; c.lineWidth = 1.4; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); c.globalAlpha = 1; }
function flag(c, x, y, name) { c.strokeStyle = BONE; c.fillStyle = BONE; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 22); c.stroke(); c.beginPath(); c.arc(x, y - 24, 5, 0, 7); c.fill(); c.font = `600 13px ${S.sans}`; c.textBaseline = 'middle'; c.textAlign = 'left'; const w = c.measureText(name).width; c.fillStyle = '#000c'; c.fillRect(x + 8, y - 34, w + 8, 20); c.fillStyle = BONE; c.fillText(name, x + 12, y - 23.5); }
/** Which plate lies under a point on the screen: { plate, crustFrom, lon, lat } in present-day coordinates. */
export function under(px, py) {
  const r = (Math.min(sf.w, sf.h, C.GLOBE_MAX) / 2 - 8) * zoom, x = (px - sf.w / 2) / r, y = -(py - sf.h / 2) / r, t = state.t; if (x * x + y * y > 1 || t > C.MAP_LIMIT) return null;
  const z = Math.sqrt(1 - x * x - y * y), V = R.view(lon, lat), L = full || simple; R.rotateAll(g, t, V); R.moveCoast(L, g); let hit = -1;
  for (let i = 0; i < L.n && hit < 0; i++) { if (t > L.from[i] || t < L.to[i]) continue; let inside = false; const a = L.start[i], b = L.start[i + 1], P = L.out; for (let j = a, q = b - 1; j < b; q = j++) { if (P[j * 3 + 2] < -.2 || P[q * 3 + 2] < -.2) { inside = false; break; } const yi = P[j * 3 + 1], yj = P[q * 3 + 1]; if (yi > y !== yj > y && x < (P[q * 3] - P[j * 3]) * (y - yi) / (yj - yi) + P[j * 3]) inside = !inside; } if (inside) hit = i; }
  if (hit < 0) return null; const w = R.toLonLat(V[0] * x + V[3] * y + V[6] * z, V[1] * x + V[4] * y + V[7] * z, V[2] * x + V[5] * y + V[8] * z); const [a, b] = R.backToToday(g, L.id[hit], t, w[0], w[1]); return { plate: L.id[hit], crustFrom: L.from[hit], lon: +a.toFixed(2), lat: +b.toFixed(2) };
}
function gestures(cv) {
  const pts = new Map(); let gap = 0, moved = 0; const pos = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const span = () => { const [a, b] = [...pts.values()]; return Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)); };
  const go = () => { touched = performance.now(); flying = null; movedAt = touched; still = false; dirty = true; wake(); };
  const scale = f => { zoom = Math.max(1, Math.min(5, zoom * f)); go(); };
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, pos(e)); if (pts.size === 1) moved = 0; else gap = span(); });
  cv.addEventListener('pointermove', e => { const was = pts.get(e.pointerId); if (!was) return; const p = pos(e); pts.set(e.pointerId, p); if (pts.size === 2) { const n = span(); scale(n / gap); gap = n; moved = 99; return; } moved += Math.abs(p.x - was.x) + Math.abs(p.y - was.y); if (moved < 6) return; const k = 57.3 / ((Math.min(sf.w, sf.h, C.GLOBE_MAX) / 2 - 8) * zoom); lon = ((lon - (p.x - was.x) * k / Math.max(.4, Math.cos(lat / 57.3)) + 540) % 360) - 180; lat = Math.max(-85, Math.min(85, lat + (p.y - was.y) * k)); go(); });
  const up = e => { if (!pts.delete(e.pointerId)) return; if (e.type === 'pointerup' && moved < 6 && !pts.size) { const p = pos(e); tapFn(under(p.x, p.y)); } }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => { e.preventDefault(); scale(Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * .004)); }, { passive: false });
}
/** A still globe for a card. */
export function cardGlobe(cv, t, sites, regions) {
  const w = cv.clientWidth || 160, h = cv.clientHeight || 160, k = Math.min(2, devicePixelRatio || 1); cv.width = w * k; cv.height = h * k; const near = sitesAt(sites, t), c = near.length ? middle(near.map(s => R.placeAt(g, s.plate, t, s.lon, s.lat))) : regions.length ? middle(regions.map(q => [q[0], q[1]])) : [15, 25];
  paint(cv.getContext('2d'), k, w, h, { t, lon: c[0], lat: Math.max(-50, Math.min(50, c[1])), r: Math.min(w, h) / 2 - 5, coast: simple, pins: { sites, regions }, small: true });
}
