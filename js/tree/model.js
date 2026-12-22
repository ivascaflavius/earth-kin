// Loads the tree into flat arrays, indexed by number, for fast layout and drawing.
import { C } from '../config.js';
export function buildModel(json, stars = []) {
  const src = json.nodes, n = src.length, index = new Map(src.map((d, i) => [d.id, i]));
  const parent = new Int16Array(n).fill(-1), kids = src.map(() => []), star = new Uint8Array(n);
  src.forEach((d, i) => { if (d.parent) { parent[i] = index.get(d.parent); kids[parent[i]].push(i); } });
  stars.forEach(s => { if (index.has(s)) star[index.get(s)] = 1; });
  const order = []; (function walk(i) { order.push(i); kids[i].forEach(walk); })(index.get('life'));      // parents first
  const tips = new Int16Array(n), living = new Int16Array(n), weight = new Float32Array(n), depth = new Int16Array(n);
  const age = new Float64Array(n), end = new Float64Array(n).fill(Infinity), oldest = new Float64Array(n), chain = new Int16Array(n);
  for (let k = order.length - 1; k >= 0; k--) {
    const i = order[k], d = src[i];
    if (d.tip) {
      tips[i] = 1; living[i] = d.status === 'living' ? 1 : 0; weight[i] = 1 + star[i] * C.STAR_WEIGHT;
      end[i] = living[i] ? 0 : d.last ? d.last[1] : 0; oldest[i] = d.first && !d.flagged ? d.first[1] : 0;
      if (!d.last && !living[i]) end[i] = NaN;
    } else for (const c of kids[i]) {
      tips[i] += tips[c]; living[i] += living[c]; weight[i] += weight[c]; oldest[i] = Math.max(oldest[i], oldest[c]);
      if (!(end[c] >= end[i])) end[i] = Number.isNaN(end[c]) ? end[i] : end[c];
      if (undated(src[c]) && !src[c].tip) chain[i] = Math.max(chain[i], chain[c] + 1);
    }
  }
  // An age for drawing. Published mean, else the middle of the interval; limits-only joins are spread between their neighbours.
  for (const i of order) {
    const d = src[i], p = parent[i]; depth[i] = p < 0 ? 0 : depth[p] + 1; if (d.tip) continue;
    const top = p < 0 ? C.OLDEST : age[p]; let a;
    if (undated(d)) { const lo = Math.max(d.split ? d.split.lo : 0, oldest[i]), k = chain[i] + 1; a = lo + (top - lo) * k / (k + 1); }
    else a = d.split.mean ?? (d.split.lo + d.split.hi) / 2;
    age[i] = Math.min(Math.max(a, oldest[i]), top * .9995);
  }
  // tips without a last record (one fungus): treat as gone where its branch is dated
  src.forEach((d, i) => { if (Number.isNaN(end[i])) end[i] = age[parent[i]] * .9; });
  const nTips = tips[index.get('life')];
  return { src, n, index, parent, kids, order, tips, living, weight, depth, age, end, star, nTips, root: index.get('life') };
}
export const undated = d => !d.split || d.splitKind === 'derived';
export const id = (m, i) => m.src[i].id;
export function path(m, i) { const out = []; while (i >= 0) { out.push(i); i = m.parent[i]; } return out; }
export function common(m, a, b) { const A = new Set(path(m, a)); while (!A.has(b)) b = m.parent[b]; return b; }
export function within(m, i, anc) { while (i >= 0 && i !== anc) i = m.parent[i]; return i === anc; }
/** Is this species known from time T? Ranges in doubt count only for today. */
export function knownAt(d, T) {
  if (T < 1e-4) return d.status === 'living';
  if (!d.first || d.flagged) return false;
  return d.first[0] >= T && d.last[1] <= T;
}
export function countAt(m, T) { let c = 0; for (const d of m.src) if (d.tip && knownAt(d, T)) c++; return c; }
export const label = d => d.common || d.name;
export const midAge = d => !d.first || d.flagged ? (d.status === 'living' ? 0 : null) : ((d.first[0] + d.first[1]) / 2 + (d.last[0] + d.last[1]) / 2) / 2;
