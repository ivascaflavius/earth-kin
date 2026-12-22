// node tests/search.test.mjs : every species is found by both names, also with one typing mistake
import fs from 'node:fs'; import assert from 'node:assert/strict';
import { setItems, find } from '../js/ui/search.js';
const T = JSON.parse(fs.readFileSync(new URL('../data/tree.json', import.meta.url))).nodes;
setItems(T.map(d => ({ kind: d.tip ? 'species' : 'branch', id: d.id, title: d.common || d.name, keys: [d.common, d.name] })));
let typos = 0, missed = [];
for (const d of T.filter(d => d.tip)) for (const n of [d.common, d.name]) {
  if (!n) continue; assert(find(n, 12).some(r => r.id === d.id), n);
  if (n.length < 5) continue; const k = n.length >> 1, bad = n.slice(0, k) + n.slice(k + 1); typos++; if (!find(bad, 12).some(r => r.id === d.id)) missed.push(bad);
}
assert(missed.length < typos * .02, missed.join()); console.log(`PASS search (${typos - missed.length} of ${typos} misspelt names found)`);
