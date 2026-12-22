// The things to do: puzzle, walk home, comparing two species, cousins.
import fs from 'node:fs'; import assert from 'node:assert/strict';
import { buildModel, common, path } from '../js/tree/model.js';
import { stops, compare, mystery, closeness, mulberry32 } from '../js/ui/play.js';
const m = buildModel(JSON.parse(fs.readFileSync(new URL('../data/tree.json', import.meta.url)))), I = i => m.index.get(i), n = i => m.src[I(i)];
assert.equal(mulberry32(1)(), mulberry32(1)()); assert.equal(mystery(m, '2026-12-22'), mystery(m, '2026-12-22'));
const seen = new Set(); for (let k = 0; k < 365; k++) { const id = mystery(m, new Date(Date.UTC(2027, 0, 1 + k)).toISOString().slice(0, 10)); assert(n(id).tip && id !== 'human'); seen.add(id); } assert(seen.size > 90, 'variety ' + seen.size);
for (const d of m.src) if (d.tip) {
  const s = stops(m, I(d.id)); assert(s.length >= 1 && s.at(-1).at === m.root, d.id); for (let k = 1; k < s.length; k++) assert(m.age[s[k].at] >= m.age[s[k - 1].at], 'walk goes back in time: ' + d.id);
  const all = new Set(s.flatMap(q => q.joins).flatMap(function f(i) { return m.src[i].tip ? [i] : m.kids[i].flatMap(f); })); assert.equal(all.size, m.nTips - 1, 'everyone joins on the way home: ' + d.id);
  assert.equal(closeness(m, d.id, d.id), 5); for (const e of ['human', 'oak', 'e-coli']) if (e !== d.id) assert(closeness(m, e, d.id) < 5);
}
const w = compare(n('tyrannosaurus'), n('stegosaurus')); assert.match(w, /closer in time to you than to Stegosaurus/); assert.match(w, /66 million years to us, and at least 77/);
assert.equal(m.src[common(m, I('human'), I('fly-agaric'))].id, 'opisthokonta'); assert(path(m, I('human')).length > 25);
console.log(`PASS play, walk home from humans: ${stops(m, I('human')).length} stops, ${seen.size} different puzzles in a year`);
