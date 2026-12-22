// The time slider: period bands, handle, event ticks, readout, play and true scale.
import { C } from '../config.js';
import { S, age } from '../strings.js';
import { state, set, wake, addView } from '../state.js';
import { surface } from '../canvas.js';
import { makeAxis, toX, toT, ticks, allPeriods, periodAt, epochAt } from '../time.js';
import { $, calm } from '../dom.js';
export const axis = makeAxis(); export const PAD = 14;      // vitals share this axis
let sf, g, events = [], dirty = true, playX = 0; const icon = { play: '<path d="M7 4l13 8-13 8z"/>', pause: '<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>' };
export const svg = p => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
export const xOf = (t, w) => PAD + toX(axis, t) * (w - 2 * PAD);
export const tOf = (x, w) => Math.max(0, Math.min(C.OLDEST, toT(axis, Math.max(0, Math.min(1, (x - PAD) / (w - 2 * PAD))))));
export function setEvents(list) { events = list; dirty = true; wake(); }
export function readout() {
  const p = periodAt(state.t), e = epochAt(state.t); $('#age').textContent = age(state.t); $('#period').textContent = p.name; $('#epoch').textContent = e && e.name !== p.name ? e.name : ''; $('#swatch').style.background = p.colour;
  const s = $('#slider'); s.setAttribute('aria-valuenow', Math.round(C.OLDEST - state.t)); s.setAttribute('aria-valuetext', age(state.t) + ', ' + p.name);
}
export function step(dir) {
  const ts = [C.OLDEST, ...events.map(e => (e.from + e.to) / 2), 0].sort((a, b) => b - a), t = state.t, e = Math.max(1e-6, t * 1e-4);
  const n = dir > 0 ? ts.find(v => v < t - e) : ts.reverse().find(v => v > t + e); if (n !== undefined) set({ t: n, playing: false });
}
export function initSlider(cv) {
  sf = surface(cv, () => { dirty = true; wake(); }); g = sf.g; const box = $('#slider'); let last = null;
  const pos = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, d: Math.max(0, r.top - e.clientY, e.clientY - r.bottom) }; };
  let x = 0;
  box.addEventListener('pointerdown', e => { box.setPointerCapture(e.pointerId); const p = pos(e); x = p.x; last = p.x; box.classList.add('held'); set({ t: tOf(x, sf.w), playing: false }); });
  box.addEventListener('pointermove', e => { if (last === null) return; const p = pos(e), fine = p.d > C.FINE_DISTANCE; x = fine ? x + (p.x - last) * C.FINE_FACTOR : p.d > 0 ? x + (p.x - last) : p.x; x = Math.max(PAD, Math.min(sf.w - PAD, x)); last = p.x; box.classList.toggle('fine', fine); set({ t: tOf(x, sf.w) }); });
  const end = () => { last = null; box.classList.remove('held', 'fine'); }; box.addEventListener('pointerup', end); box.addEventListener('pointercancel', end);
  box.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[e.key]; if (e.key === 'Home') set({ t: C.OLDEST }); else if (e.key === 'End') set({ t: 0 }); else if (d) { const q = toX(axis, state.t) + d * .004; set({ t: Math.max(0, Math.min(C.OLDEST, toT(axis, Math.min(1, Math.max(0, q))))), playing: false }); } else return; e.preventDefault(); });
  $('#play').onclick = () => { if (!state.playing && state.t < 1e-4) set({ t: C.OLDEST }); set({ playing: !state.playing }); };
  $('#prev').onclick = () => step(-1); $('#next').onclick = () => step(1); $('#now').onclick = () => set({ t: 0, playing: false });
  $('#scale').onclick = () => set({ straight: !state.straight });
  addView((now, dt) => {
    let more = false; const goal = state.straight ? 1 : 0;
    if (axis.m !== goal) { const d = goal - axis.m, s = calm() ? 1 : dt / C.SCALE_ANIM; axis.m = Math.abs(d) <= s ? goal : axis.m + Math.sign(d) * s; dirty = more = true; }
    if (state.playing) { const a0 = playAxis; playX = toX(a0, state.t) + dt * state.pace / 1000 / C.PLAY_SECONDS; if (playX >= 1) set({ t: 0, playing: false }); else { set({ t: toT(a0, playX) }); more = true; } }
    if (dirty && sf.visible) { dirty = false; draw(); } return more;
  });
}
const playAxis = makeAxis();
export function sliderChanged(c) {
  if (c.t || c.straight) { dirty = true; } if (c.t) readout();
  if (c.playing) { const b = $('#play'); b.innerHTML = svg(icon[state.playing ? 'pause' : 'play']); b.setAttribute('aria-label', state.playing ? S.pause : S.play); }
  if (c.straight) { $('#scale').textContent = state.straight ? S.straight : S.stretched; $('#scale').setAttribute('aria-pressed', state.straight); }
}
function draw() {
  const w = sf.w, h = sf.h, k = sf.k; g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h); g.textBaseline = 'middle'; const y = 14, bh = h - 32;
  for (const p of allPeriods()) {
    const a = xOf(p.start, w), b = xOf(p.end, w); if (b - a < .3) continue; g.fillStyle = p.colour; g.globalAlpha = state.t <= p.start && state.t > p.end ? 1 : .42; g.fillRect(a, y, Math.max(.5, b - a - .7), bh);
  }
  g.globalAlpha = 1; g.font = `600 11px ${S.sans}`; g.textAlign = 'center';
  for (const p of allPeriods()) {                                              // names on black plaques, so contrast never depends on the colour
    const a = xOf(p.start, w), b = xOf(p.end, w), t = g.measureText(p.name).width; if (b - a < t + 12) continue; const c = (a + b) / 2;
    g.fillStyle = '#000000c8'; g.fillRect(c - t / 2 - 4, y + bh / 2 - 8, t + 8, 16); g.fillStyle = '#e8e2d2'; g.fillText(p.name, c, y + bh / 2 + .5);
  }
  g.fillStyle = '#e8e2d2'; for (const e of events) { const x = xOf((e.from + e.to) / 2, w); g.globalAlpha = e.type === 'extinction' ? 1 : .55; g.beginPath(); if (e.type === 'extinction') { g.moveTo(x - 4, 3); g.lineTo(x + 4, 3); g.lineTo(x, 11); } else g.arc(x, 8, 2, 0, 7); g.fill(); }
  g.globalAlpha = 1; g.font = `11px ${S.sans}`; g.fillStyle = '#a9a391';
  for (const q of ticks(axis, 52 / (w - 2 * PAD))) { g.textAlign = q.x > .985 ? 'right' : q.x < .015 ? 'left' : 'center'; g.fillText(S.tick(q.t), PAD + q.x * (w - 2 * PAD), h - 8); }
  const x = xOf(state.t, w); g.fillStyle = '#000'; g.fillRect(x - 3.5, y - 5, 7, bh + 10); g.fillStyle = '#fff'; g.fillRect(x - 1.5, y - 5, 3, bh + 10); g.beginPath(); g.arc(x, y + bh / 2, 8, 0, 7); g.fill();
}
