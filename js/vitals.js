// Small charts that share the slider's time axis. Curves are drawn once to a stored image; dragging only moves the marker.
import { S } from './strings.js';
import { state, wake, addView } from './state.js';
import { surface } from './canvas.js';
import { toX, ticks, periodAt } from './time.js';
import { axis, PAD } from './ui/slider.js';
const BONE = '#e8e2d2', MUTE = '#a9a391'; let D = null, sf, img = null, dirty = true, key = '', onTap;
export function setVitals(climate, day, oxygen) { D = { rows: climate.rows.slice().sort((a, b) => a.age - b.age), day, oxygen }; D.end = D.rows.at(-1).start; key = ''; poke(); }
const poke = () => { dirty = true; wake(); };
// ---- values at T ----
function curve(k, t) { if (!D || t > D.end) return null; const r = D.rows; let i = r.findIndex(q => q.age >= t); if (i < 0) i = r.length - 1; if (i <= 0) return r[Math.max(0, i)][k][2]; const a = r[i - 1], b = r[i], f = (t - a.age) / (b.age - a.age); return a[k][2] + (b[k][2] - a[k][2]) * f; }
export const tempAt = t => curve('tempC', t), co2At = t => curve('co2ppm', t);
/** The span of the measurements on either side of t: { lo, hi } hours, or null. Nothing is joined up. */
export function dayAt(t) {
  if (!D) return null; if (t < .05) return { lo: 24, hi: 24 }; const p = D.day.points, ages = [...new Set(p.map(q => q.age))].sort((a, b) => a - b); if (t > ages.at(-1)) return null;
  const y = ages.filter(a => a <= t).at(-1), o = ages.find(a => a >= t), near = p.filter(q => q.age === y || q.age === o); return { lo: Math.min(...near.map(q => q.hours - (q.err || 0))), hi: Math.max(...near.map(q => q.hours + (q.err || 0))) };
}
export function oxygenAt(t) {
  if (!D) return null; const o = D.oxygen; if (t < 1) return 'about 21% today'; const b = o.bands.find(q => t <= q.from + 4 && t >= q.to - 4); if (b) return b.lo === b.hi ? `about ${b.lo}%` : `${b.lo} to ${b.hi}%`; if (t < 300) return `above about ${o.after300.min}%`; if (t <= 538.8) return 'models disagree'; return t > 2400 ? o.steps[0].text : 'a little';
}
const r1 = v => +v.toFixed(1);
export const dayText = d => !d ? 'no measurements this far back' : r1(d.hi) === r1(d.lo) ? `${r1(d.lo)} hours` : `${r1(d.lo)} to ${r1(d.hi)} hours`;
const daysOf = h => Math.round(8766 / h);
export function tempWords(t) { const v = tempAt(t); if (v === null) return null; const d = Math.round(v - D.rows[0].tempC[2]); return `${Math.round(v)} °C` + (t < .02 ? ', before industry' : d === 0 ? ', like the time before industry' : `, ${Math.abs(d)} °C ${d > 0 ? 'warmer' : 'cooler'} than before industry`); }
/** What can be said about climate where no curve exists. */
export function oldClimate(t) { return t <= 717 && t >= 660 || t <= 639 && t >= 635 ? 'Snowball Earth: ice may have reached the equator' : t <= 2400 && t >= 2100 ? 'A long ice age falls in this span' : 'no reliable curve this far back'; }
export const CHARTS = [
  { id: 'temp', name: 'Temperature', lo: 5, hi: 40, now: t => tempWords(t) || oldClimate(t), draw: (c, X, Y) => band(c, X, Y, 'tempC') },
  { id: 'co2', name: 'Carbon dioxide', lo: Math.log(100), hi: Math.log(8000), now: t => { const v = co2At(t); return v === null ? 'no reliable curve this far back' : `about ${Math.round(v / 10) * 10} parts per million`; }, draw: (c, X, Y) => band(c, X, v => Y(Math.log(v)), 'co2ppm') },
  { id: 'day', name: 'Day length', lo: 15.5, hi: 25, now: t => { const d = dayAt(t); return dayText(d) + (d ? `, ${daysOf(d.hi)}${daysOf(d.hi) !== daysOf(d.lo) ? ' to ' + daysOf(d.lo) : ''} days a year` : ''); }, draw: dayChart },
  { id: 'o2', name: 'Oxygen', lo: 0, hi: 35, now: oxygenAt, draw: oxygenChart }
];
function band(c, X, Y, k) {
  const r = D.rows; c.fillStyle = BONE; c.globalAlpha = .2; c.beginPath(); r.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](X(q.age), Y(q[k][0]))); for (let i = r.length - 1; i >= 0; i--) c.lineTo(X(r[i].age), Y(r[i][k][4])); c.fill();
  c.globalAlpha = 1; c.lineWidth = 1.8; for (let i = 1; i < r.length; i++) { c.strokeStyle = periodAt((r[i].age + r[i - 1].age) / 2).colour; c.beginPath(); c.moveTo(X(r[i - 1].age), Y(r[i - 1][k][2])); c.lineTo(X(r[i].age), Y(r[i][k][2])); c.stroke(); }
}
function dayChart(c, X, Y, h) {
  const m = D.day.model; c.fillStyle = BONE; c.globalAlpha = .13; c.fillRect(X(m.from), Y(m.hours + .5), X(m.to) - X(m.from), Y(m.hours - .5) - Y(m.hours + .5)); c.globalAlpha = 1;
  if (h > 60) { c.font = `11px ${S.sans}`; c.fillStyle = MUTE; c.textAlign = 'left'; c.fillText('Debated', X(m.from) + 5, Y(m.hours + .5) - 7); }
  for (const p of D.day.points) { const x = X(p.age), y = Y(p.hours); c.strokeStyle = c.fillStyle = p.age ? periodAt(p.age).colour : BONE; c.lineWidth = 1.5; if (p.err) { c.beginPath(); c.moveTo(x, Y(p.hours - p.err)); c.lineTo(x, Y(p.hours + p.err)); c.stroke(); } c.beginPath(); c.arc(x, y, 2.6, 0, 7); c.fill(); }
}
function oxygenChart(c, X, Y) {
  for (const b of D.oxygen.bands) { const a = X(b.from), z = X(b.to), w = Math.max(5, z - a), y = Y(b.hi), h = Math.max(3, Y(b.lo) - y); c.fillStyle = periodAt((b.from + b.to) / 2).colour; c.globalAlpha = .8; c.fillRect(a - (z - a < 5 ? 2.5 : 0), y, w, h); } c.globalAlpha = 1;
  c.strokeStyle = MUTE; c.setLineDash([3, 3]); c.lineWidth = 1; c.beginPath(); c.moveTo(X(296), Y(18)); c.lineTo(X(0), Y(18)); c.stroke(); c.setLineDash([]); c.fillStyle = BONE; c.beginPath(); c.arc(X(0), Y(21), 2.6, 0, 7); c.fill();
}
// ---- the strip ----
export function initVitals(cv, tap) { onTap = tap; sf = surface(cv, () => { key = ''; poke(); }); addView(() => { if (dirty && sf.visible && D) { dirty = false; draw(); } return false; }); cv.addEventListener('click', e => { const r = cv.getBoundingClientRect(); onTap(CHARTS[Math.min(3, Math.max(0, Math.floor((e.clientY - r.top) / r.height * 4)))].id); }); }
export const vitalsChanged = poke;
/** Paints one chart (without its marker). */
export function chart(c, o, w, y0, h, ax = axis, pad = PAD) {
  const X = t => pad + toX(ax, t) * (w - 2 * pad), top = y0 + (h > 54 ? 24 : 4), bot = y0 + h - (h > 100 ? 20 : 5), Y = v => bot - (Math.max(o.lo, Math.min(o.hi, v)) - o.lo) / (o.hi - o.lo) * (bot - top);
  c.save(); c.beginPath(); c.rect(0, y0, w, h); c.clip(); c.textBaseline = 'middle'; o.draw(c, X, Y, h); c.restore(); return { X, Y, top, bot };
}
function draw() {
  const { g, w, h, k } = sf, hh = h / 4, id = [w, h, k, axis.m].join();
  if (id !== key) {
    key = id; img ||= document.createElement('canvas'); img.width = sf.cv.width; img.height = sf.cv.height; const c = img.getContext('2d'); c.setTransform(k, 0, 0, k, 0, 0);
    CHARTS.forEach((o, i) => { c.strokeStyle = '#2b2822'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, i * hh + .5); c.lineTo(w, i * hh + .5); c.stroke(); chart(c, o, w, i * hh, hh); });
  }
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, sf.cv.width, sf.cv.height); g.drawImage(img, 0, 0); g.setTransform(k, 0, 0, k, 0, 0); g.textBaseline = 'middle'; const x = PAD + toX(axis, state.t) * (w - 2 * PAD);
  g.strokeStyle = BONE; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke();
  CHARTS.forEach((o, i) => { const y = i * hh + 13, x0 = o.id === 'day' && hh < 54 && w > 900 ? PAD + toX(axis, 610) * (w - 2 * PAD) : PAD; g.font = `600 12px ${S.sans}`; const a = g.measureText(o.name).width; g.font = `13px ${S.sans}`; const s = o.now(state.t) || '', b = g.measureText(s).width; g.fillStyle = '#000000d0'; g.fillRect(x0 - 6, y - 9, a + b + 22, 19); g.textAlign = 'left'; g.fillStyle = BONE; g.fillText(s, x0 + a + 10, y); g.font = `600 12px ${S.sans}`; g.fillStyle = MUTE; g.fillText(o.name, x0, y); });
}
// ---- one large chart for the panel ----
export function bigChart(cv, id) {
  const o = CHARTS.find(q => q.id === id), w = cv.clientWidth, h = cv.clientHeight, k = Math.min(2, devicePixelRatio || 1); cv.width = w * k; cv.height = h * k; const c = cv.getContext('2d'); c.scale(k, k);
  const { X, Y, top, bot } = chart(c, o, w, 0, h, axis, 34); c.font = `11px ${S.sans}`; c.textBaseline = 'middle'; c.fillStyle = MUTE; c.textAlign = 'right';
  const lv = { temp: [10, 20, 30], co2: [200, 1000, 5000], day: [16, 18, 20, 22, 24], o2: [0, 10, 20, 30] }[id]; for (const v of lv) { const y = Y(id === 'co2' ? Math.log(v) : v); c.fillText(v, 28, y); c.strokeStyle = '#2b2822'; c.beginPath(); c.moveTo(34, y); c.lineTo(w - 34, y); c.stroke(); }
  c.textAlign = 'center'; for (const q of ticks(axis, 56 / (w - 68))) c.fillText(S.tick(q.t), 34 + q.x * (w - 68), h - 8); c.strokeStyle = BONE; c.beginPath(); c.moveTo(X(state.t), top); c.lineTo(X(state.t), bot); c.stroke();
}
export const CHART_TEXT = {
  temp: { unit: 'Average surface temperature, °C', text: ['The line is the middle estimate. The pale band holds 90% of the results.', 'The newest point describes the long average before industry, not today.'], how: 'Scientists combined chemical traces in fossils and rock with climate models. Both have gaps, so the result is a range. It starts 485 million years ago.', src: ['judd-2024'] },
  co2: { unit: 'Parts per million in the air, on a stretched scale', text: ['The line is the middle estimate. The pale band holds 90% of the results.', 'The newest point describes the long average before industry, not today.'], how: 'These values come from the same study as the temperatures, which combined chemical traces and climate models.', src: ['judd-2024'] },
  day: { unit: 'Hours in one day', text: ['The Earth spins more slowly than it used to. The year hardly changed, but the days were shorter, so more of them fitted in.', 'The points disagree: at about 2.45 billion years ago one method gives 18.8 hours and another 16.9. So we do not join them with a line. The pale band shows an idea that is debated: that the day stayed near 19.5 hours for over a billion years.', 'Between points, the number shown is the span of the nearest measurements.'], how: 'Shells grew a layer a day. Tides left layers in mud. Slow wobbles of the Earth left rhythms in rock. Counting these layers gives the number of days in a year or month.', src: ['agu-2020', 'cyclo650-2024', 'daher-2021', 'cyclo-meso-2024', 'bif-2022', 'thermal-tide-2023'] },
  o2: { unit: 'Share of the air, %', text: ['Models of ancient oxygen disagree strongly. We show only the ranges that one study states in words, and leave the rest empty.', 'The dashed line means “above about 18%”. In the middle of the Triassic, burnt wood suggests 18.5%, but a model gives 30%.'], how: 'Nobody can measure ancient air this old directly. Scientists use chemistry in rocks, traces of fire, and models of how carbon and sulphur moved.', src: ['krause-2018', 'betts-2018', 'wp-goe'] }
};
