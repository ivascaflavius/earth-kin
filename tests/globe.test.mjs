// node tests/globe.test.mjs : the browser's plate maths against the live service's answers (saved in globe-ref.json)
import fs from 'node:fs'; import assert from 'node:assert/strict'; import * as R from '../js/globe/rotate.js';
const J = f => JSON.parse(fs.readFileSync(new URL(f, import.meta.url))), g = R.makePlates(J('../data/plates.json')); let worst = 0;
for (const [n, p, lon, lat, t, a, b] of J('globe-ref.json').rows) { const at = R.placeAt(g, p, t, lon, lat), d = R.km(at, [a, b]) / 111.19; worst = Math.max(worst, d); assert(d < .5, `${n} at ${t}: ${d.toFixed(2)} degrees off`); const back = R.backToToday(g, p, t, ...at); assert(R.km(back, [lon, lat]) < 1); }
const V = R.view(20, 30), P = R.toXyz(20, 30); assert(Math.abs(V[6] * P[0] + V[7] * P[1] + V[8] * P[2] - 1) < 1e-9);
for (const s of Object.values(J('../data/sites.json').tips)) for (const q of s.sites) assert(q.plate == null || g.index.has(q.plate), 'plate ' + q.plate);
console.log('PASS globe, largest difference ' + worst.toFixed(2) + ' degrees');
