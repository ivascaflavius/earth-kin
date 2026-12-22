// Plate rotations. Pure functions on typed arrays; no drawing.
const D = Math.PI / 180;
/** Unpacks plates.json: keyframes t,w,x,y,z per plate, normalised. */
export function makePlates(json) {
  const ids = Object.keys(json.plates), n = ids.length, index = new Map(ids.map((p, i) => [+p, i]));
  const keys = ids.map(p => { const a = Float64Array.from(json.plates[p]); for (let i = 0; i < a.length; i += 5) { const l = Math.hypot(a[i + 1], a[i + 2], a[i + 3], a[i + 4]) || 1; for (let k = 1; k < 5; k++) a[i + k] /= l; } return a; });
  return { index, keys, n, mat: new Float64Array(n * 9), q: new Float64Array(4) };
}
/** Rotation of plate number i at t million years ago, into g.q. */
export function quat(g, i, t) {
  const a = g.keys[i], q = g.q, n = a.length / 5; let lo = 0, hi = n - 1; if (t >= a[hi * 5]) lo = hi; else { while (hi - lo > 1) { const m = (lo + hi) >> 1; if (a[m * 5] <= t) lo = m; else hi = m; } }
  const p = lo * 5, r = lo === hi || lo === n - 1 ? p : p + 5, f = r === p ? 0 : (t - a[p]) / (a[r] - a[p]); let d = a[p + 1] * a[r + 1] + a[p + 2] * a[r + 2] + a[p + 3] * a[r + 3] + a[p + 4] * a[r + 4]; const s = d < 0 ? -1 : 1; d *= s;
  let u = 1 - f, v = f * s; if (d < .9999) { const w = Math.acos(d), z = Math.sin(w); u = Math.sin(u * w) / z; v = Math.sin(f * w) / z * s; }
  for (let k = 0; k < 4; k++) q[k] = a[p + 1 + k] * u + a[r + 1 + k] * v; const l = Math.hypot(q[0], q[1], q[2], q[3]); for (let k = 0; k < 4; k++) q[k] /= l; return q;
}
/** Camera looking at lon, lat. Rows: right, up, towards the viewer. */
export function view(lon, lat) { const a = Math.cos(lon * D), b = Math.sin(lon * D), c = Math.cos(lat * D), s = Math.sin(lat * D); return [-b, a, 0, -s * a, -s * b, c, c * a, c * b, s]; }
/** One matrix per plate: camera times plate rotation. */
export function rotateAll(g, t, V) {
  const M = g.mat;
  for (let i = 0; i < g.n; i++) {
    const [w, x, y, z] = quat(g, i, t), o = i * 9;
    const r0 = 1 - 2 * (y * y + z * z), r1 = 2 * (x * y - w * z), r2 = 2 * (x * z + w * y), r3 = 2 * (x * y + w * z), r4 = 1 - 2 * (x * x + z * z), r5 = 2 * (y * z - w * x), r6 = 2 * (x * z - w * y), r7 = 2 * (y * z + w * x), r8 = 1 - 2 * (x * x + y * y);
    for (let k = 0; k < 3; k++) { const a = V[k * 3], b = V[k * 3 + 1], c = V[k * 3 + 2]; M[o + k * 3] = a * r0 + b * r3 + c * r6; M[o + k * 3 + 1] = a * r1 + b * r4 + c * r7; M[o + k * 3 + 2] = a * r2 + b * r5 + c * r8; }
  }
}
export function toXyz(lon, lat) { const c = Math.cos(lat * D); return [c * Math.cos(lon * D), c * Math.sin(lon * D), Math.sin(lat * D)]; }
export function toLonLat(x, y, z) { return [Math.atan2(y, x) / D, Math.asin(Math.max(-1, Math.min(1, z))) / D]; }
/** Outlines as one flat list of points, with start offsets. */
export function makeCoast(json, g) {
  const o = json.outlines.filter(l => g.index.has(l.p)), n = o.length, total = o.reduce((s, l) => s + l.xy.length / 2, 0), start = new Int32Array(n + 1), plate = new Int16Array(n), id = new Int32Array(n), from = new Float64Array(n), to = new Float64Array(n), pts = new Float32Array(total * 3); let k = 0;
  o.forEach((l, i) => { start[i] = k; plate[i] = g.index.get(l.p); id[i] = l.p; from[i] = l.from; to[i] = l.to; for (let j = 0; j < l.xy.length; j += 2, k++) pts.set(toXyz(l.xy[j], l.xy[j + 1]), k * 3); }); start[n] = k;
  return { n, start, plate, id, from, to, pts, out: new Float32Array(total * 3) };
}
export function moveCoast(c, g) {
  const M = g.mat, P = c.pts, O = c.out;
  for (let i = 0; i < c.n; i++) { const o = c.plate[i] * 9, a = M[o], b = M[o + 1], d = M[o + 2], e = M[o + 3], f = M[o + 4], h = M[o + 5], p = M[o + 6], q = M[o + 7], r = M[o + 8]; for (let k = c.start[i] * 3, z = c.start[i + 1] * 3; k < z; k += 3) { const x = P[k], y = P[k + 1], w = P[k + 2]; O[k] = a * x + b * y + d * w; O[k + 1] = e * x + f * y + h * w; O[k + 2] = p * x + q * y + r * w; } }
}
/** Where a present-day point on a plate was at t: [lon, lat]. */
export function placeAt(g, plate, t, lon, lat) { const i = g.index.get(plate); if (i === undefined) return [lon, lat]; const q = quat(g, i, t); return toLonLat(...turn(q, toXyz(lon, lat))); }
export function turn([w, x, y, z], [a, b, c]) { const u = 2 * (y * c - z * b), v = 2 * (z * a - x * c), s = 2 * (x * b - y * a); return [a + w * u + y * s - z * v, b + w * v + z * u - x * s, c + w * s + x * v - y * u]; }
/** The present-day position of a point seen at t on a plate. */
export function backToToday(g, plate, t, lon, lat) { const q = quat(g, g.index.get(plate), t); return toLonLat(...turn([q[0], -q[1], -q[2], -q[3]], toXyz(lon, lat))); }
/** Distance in km on a globe of radius 6371. */
export function km(a, b) { const p = toXyz(...a), q = toXyz(...b); return 6371 * Math.acos(Math.max(-1, Math.min(1, p[0] * q[0] + p[1] * q[1] + p[2] * q[2]))); }
