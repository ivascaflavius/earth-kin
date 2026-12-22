// One pixel budget shared by every visible canvas (spec 14.2).
import { C } from './config.js';
import { state } from './state.js';
const all = []; export const pixels = { scale: 1, total: 0 };
/** Registers a canvas that fills its parent. onsize(w, h) runs after each size change. */
export function surface(cv, onsize) {
  const s = { cv, g: cv.getContext('2d'), w: 0, h: 0, k: 1, onsize, visible: false }; all.push(s);
  new ResizeObserver(resize).observe(cv.parentElement); return s;
}
export function resize() {
  let area = 0;
  for (const s of all) { const r = s.cv.parentElement; s.nw = r.clientWidth; s.nh = r.clientHeight; s.visible = s.nw > 0 && s.nh > 0; if (s.visible) area += s.nw * s.nh; }
  const k = Math.min(devicePixelRatio || 1, 2, Math.sqrt(C.BUDGET[state.quality] / Math.max(1, area))); pixels.scale = k; pixels.total = 0;
  for (const s of all) {
    if (!s.visible) { s.w = s.h = 0; if (s.cv.width > 1) s.cv.width = s.cv.height = 1; continue; }
    const W = Math.round(s.nw * k), H = Math.round(s.nh * k); pixels.total += W * H;
    if (s.cv.width !== W || s.cv.height !== H || s.w !== s.nw || s.h !== s.nh) { s.cv.width = W; s.cv.height = H; s.w = s.nw; s.h = s.nh; s.k = k; s.onsize(s.w, s.h); }
  }
}
let mq; (function watch() { if (typeof matchMedia === 'undefined') return; mq = matchMedia(`(resolution: ${devicePixelRatio}dppx)`); mq.addEventListener('change', () => { resize(); watch(); }, { once: true }); })();
