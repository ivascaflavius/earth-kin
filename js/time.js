// The time axis and lookups in the official timescale. No drawing here.
import { C } from './config.js';
const f = t => Math.asinh(t / C.STRETCH);
/** An axis from `old` (left) to `young` (right). m = 0 stretched, 1 true scale. Returns 0..1. */
export function makeAxis(old = C.OLDEST, young = 0, m = 0) { return { old, young, m }; }
export function toX(a, t) {
  const s = (f(a.old) - f(t)) / (f(a.old) - f(a.young)), l = (a.old - t) / (a.old - a.young);
  return s + (l - s) * a.m;
}
export function toT(a, x) {
  if (a.m === 0) return C.STRETCH * Math.sinh(f(a.old) - x * (f(a.old) - f(a.young)));
  if (a.m === 1) return a.old - x * (a.old - a.young);
  let hi = a.old * 1.5, lo = 0;
  for (let i = 0; i < 44; i++) { const mid = (hi + lo) / 2; if (toX(a, mid) < x) hi = mid; else lo = mid; }
  return (hi + lo) / 2;
}
const STEPS = [4500, 4000, 3500, 3000, 2500, 2000, 1500, 1000, 750, 500, 400, 300, 250, 200, 150, 100, 75, 50, 40, 30, 20, 15, 10, 5, 4, 3, 2, 1, .5, .2, .1, .05, .02, .01, 0];
/** Round-number ticks at least `gap` (0..1) apart. */
export function ticks(a, gap) {
  const out = [], put = t => { const x = toX(a, t); if (x < -.001 || x > 1.001 || out.some(o => Math.abs(o.x - x) < gap)) return; out.push({ t, x }); };
  put(0); for (const t of [4000, 1000, 500, 100, 2000, 3000, 200, 10, 50, 20, 1, 5, 300, 66, .1, 2, .01]) if (t !== 66) put(t);
  for (const t of STEPS) put(t);
  return out.sort((p, q) => p.x - q.x);
}
let units = [], periods = [], fine = [];
export function setTimescale(d) {
  units = d.units;
  // Hadean and Archean have no periods, so their eon stands in
  periods = units.filter(u => u.rank === 'Period' || u.name === 'Hadean' || u.name === 'Archean').map(u => ({ ...u })).sort((a, b) => b.start - a.start);
  // The official file ends the Ludlow at 419.62; draw it only up to the Pridoli that follows
  fine = units.filter(u => u.rank === 'Epoch').map(u => ({ ...u })); const lud = fine.find(u => /Ludlow/.test(u.name)), pri = fine.find(u => /Pridoli/.test(u.name));
  if (lud && pri) lud.end = pri.start;
}
export const allPeriods = () => periods;
export const periodAt = t => periods.find(p => t <= p.start && t > p.end) || periods[t > 1000 ? 0 : periods.length - 1];
export const epochAt = t => fine.find(p => t <= p.start && t > p.end) || (t <= .0117 ? fine.find(u => u.name === 'Holocene') : null);
