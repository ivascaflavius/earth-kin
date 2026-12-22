// node tests/perf.test.mjs : times the tree layout with 600 species and the globe with full outlines. Limit 2 ms each.
import fs from 'node:fs'; import assert from 'node:assert/strict';
import { buildModel } from '../js/tree/model.js';
import { layout, makeLayout } from '../js/tree/layout.js';
const J = f => JSON.parse(fs.readFileSync(new URL('../data/' + f, import.meta.url)));
const tree = J('tree.json'), nodes = [];
for (let c = 0; c < 4; c++) for (const n of tree.nodes) { if (n.id === 'life') { if (!c) nodes.push(n); continue; } nodes.push({ ...n, id: n.id + '~' + c, parent: n.parent === 'life' ? 'life' : n.parent + '~' + c }); }
const m = buildModel({ nodes }), out = makeLayout(m); assert.equal(m.nTips, 600);
function median(f, n = 400) { for (let i = 0; i < 200; i++) f(i); const t = []; for (let i = 0; i < n; i++) { const a = performance.now(); f(i); t.push(performance.now() - a); } return t.sort((a, b) => a - b)[n >> 1]; }
const report = {}; report['tree layout, 600 species, ms'] = median(i => layout(m, m.root, 400 + i * 40 % 14000, true, [], out));
if (fs.existsSync(new URL('../js/globe/rotate.js', import.meta.url))) {
  const R = await import('../js/globe/rotate.js'); const g = R.makePlates(J('plates.json')), c = R.makeCoast(J('coast.json'), g); const v = R.view(20, 30);
  report['globe, full outlines, ms'] = median(i => { R.rotateAll(g, i * 2.4 % 1000, v); R.moveCoast(c, g); });
}
for (const k in report) { console.log(k, report[k].toFixed(3)); assert(report[k] < 2, k + ' is over 2 ms'); }
console.log('PASS perf');
