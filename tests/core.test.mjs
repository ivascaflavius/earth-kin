// node tests/core.test.mjs : time axis, tree model and zoom layout against the spec
import fs from 'node:fs'; import assert from 'node:assert/strict';
import { makeAxis, toX, toT, ticks, setTimescale, periodAt, allPeriods, epochAt } from '../js/time.js';
import { buildModel, common, countAt, knownAt } from '../js/tree/model.js';
import { layout, makeLayout, rowFor, CLOSED } from '../js/tree/layout.js';
import { C } from '../js/config.js';
const J = f => JSON.parse(fs.readFileSync(new URL('../data/' + f, import.meta.url)));
const a = makeAxis(), span = (o, y) => 100 * (toX(a, y) - toX(a, o));
for (const [o, y, w] of [[66, 0, 20.9], [251.902, 66, 23.6], [538.8, 251.902, 14.5], [4567, 538.8, 41]]) assert(Math.abs(span(o, y) - w) < .06, `share ${o}-${y}: ${span(o, y)}`);
const tr = makeAxis(4567, 0, 1); assert(Math.abs(100 * (1 - toX(tr, 538.8)) - 11.8) < .05);
for (const m of [0, .37, 1]) for (const t of [0, .3, 12, 66, 540, 3000, 4567]) { const x = makeAxis(4567, 0, m); assert(Math.abs(toT(x, toX(x, t)) - t) < 1e-3 * (1 + t), `round trip ${m} ${t}`); }
for (const o of [4567, 300, 10, .8]) { const k = ticks(makeAxis(o), .1); assert(k.length > 2, 'ticks ' + o); for (let i = 1; i < k.length; i++) assert(k[i].x - k[i - 1].x >= .0999); }
setTimescale(J('timescale.json'));
assert.equal(periodAt(252).name, 'Permian'); assert.equal(periodAt(66).name, 'Paleogene'); assert.equal(periodAt(66.1).name, 'Cretaceous'); assert.equal(periodAt(0).name, 'Quaternary'); assert.equal(periodAt(4567).name, 'Hadean'); assert.equal(epochAt(0).name, 'Holocene');
{ const p = allPeriods(); for (let i = 1; i < p.length; i++) assert.equal(p[i].start, p[i - 1].end, p[i].name); }
const m = buildModel(J('tree.json')), out = makeLayout(m), ix = s => m.index.get(s);
for (const i of m.order) { const p = m.parent[i]; if (p >= 0 && !m.src[i].tip) assert(m.age[i] < m.age[p], m.src[i].id + ' not younger than its parent'); if (m.src[i].tip && m.src[i].first && !m.src[i].flagged) assert(m.src[i].first[1] <= m.age[p] + 1e-9, m.src[i].id + ' starts before its join'); }
assert.equal(m.src[common(m, ix('human'), ix('fly-agaric'))].id, 'opisthokonta'); assert.equal(countAt(m, 0), 91); assert(knownAt(m.src[ix('tyrannosaurus')], 67)); assert(!knownAt(m.src[ix('stonewort')], 100));
// no overflow, no closing while zooming in, pins keep a row
let open = new Set();
for (let H = 200; H < 5200; H += 13) {
  layout(m, m.root, H, true, [], out); assert(out.n * C.ROW <= H, 'overflow at ' + H);
  const now = new Set(m.order.filter(i => out.vis[i] === 3)); for (const i of open) assert(now.has(i), 'closed while zooming'); open = now;
}
assert.equal(out.n, 150);
layout(m, m.root, 420, true, [ix('human')], out); assert([...out.rows.slice(0, out.n)].includes(ix('human')));
for (const lost of [true, false]) { layout(m, m.root, 9000, lost, [], out); assert.equal(out.n, lost ? 150 : 91); }
const report = {};
for (const H of [420, 560, 900]) {
  let sum = 0, worst = 0;
  for (const t of m.order) if (m.src[t].tip) { let r = m.root, s = 0; for (;;) { layout(m, r, H, true, [], out); const v = rowFor(m, out, t); if (v === t) break; assert(v !== r && out.vis[v] === CLOSED); r = v; s++; } sum += s; worst = Math.max(worst, s); }
  layout(m, m.root, H, true, [], out); report[H] = `${out.n} rows, taps to any tip: average ${(sum / 150).toFixed(1)}, worst ${worst}`; assert(worst <= 6);
}
console.log(report); console.log('PASS core');
