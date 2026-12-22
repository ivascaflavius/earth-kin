// Things to do: cousins, the walk home, who lived together, invented twice, the daily puzzle.
import { C } from '../config.js';
import { S, age, between } from '../strings.js';
import { set, state, subscribe } from '../state.js';
import { $, esc, ital, load, store } from '../dom.js';
import { periodAt } from '../time.js';
import { common, path, undated, label, knownAt, midAge, within } from '../tree/model.js';
import { pages, open } from './panel.js';
import { node, speciesButton, ico, iconUrl, how, sourceList, extra, rangeBar, lived } from './card.js';
import { find } from './search.js';
import { tempWords, oldClimate, dayAt, dayText } from '../vitals.js';
let m, cards, twice; const I = i => m.index.get(i);
export const guess = { on: null };                                              // the tree hands taps to the puzzle while it runs
export async function initPlay(model, c) { m = model; cards = c; twice = await load('twice.json'); }

/** When the shared ancestor of a branch lived, always with its range. */
function splitWords(k) { const s = m.src[k].split; if (!s) return 'at a time nobody has dated'; if (undated(m.src[k])) return `some time ${between(s.lo, s.hi)}. Nobody has dated it more closely`; return s.mean && s.mean !== s.lo ? `${age(s.mean)}, with a range ${between(s.lo, s.hi)}` : between(s.lo, s.hi); }
const earth = t => `${periodAt(t).name}. ${(tempWords(t) || oldClimate(t)).replace(/^./, q => q.toUpperCase())}.${dayAt(t) ? ` A day lasted ${dayText(dayAt(t)).replace(/,.*/, '')}.` : ''}`;
async function copy(text, btn) { try { await navigator.clipboard.writeText(text); btn.textContent = 'Copied'; } catch { prompt('Copy this', text); } }
/** A small species picker. done(id) runs on a choice. */
function picker(box, done, first) {
  box.innerHTML = `<input type="search" placeholder="Type a species" aria-label="Type a species" autocomplete="off" spellcheck="false"><ul class="list hits"></ul>`; const q = $('input', box), l = $('.hits', box);
  const run = () => { const r = (q.value.trim() ? find(q.value).filter(i => i.kind === 'species').map(i => i.id) : first || []).slice(0, 7); l.innerHTML = r.map(i => `<li><button data-pick="${i}">${ico(i)}<span>${esc(label(node(i)))}</span></button></li>`).join(''); };
  q.oninput = run; l.onclick = e => { const b = e.target.closest('[data-pick]'); if (b) done(b.dataset.pick); }; run();
}
const valid = i => i && m.index.has(i) && node(i).tip;

// ---- meet your cousin ----
const NICE = ['fly-agaric', 'oak', 'octopus', 'tyrannosaurus', 'honeybee', 'e-coli', 'chimpanzee'];
pages.cousin = async arg => {
  let [a, b] = (arg || '').split(','); if (!valid(a)) a = 'human'; const la = label(node(a));
  if (!valid(b) || a === b) return { title: 'Cousins', html: `<h2>Meet your cousin</h2><p>Everything in this tree is related. Pick a species and see where its line meets ${a === 'human' ? 'yours' : `that of ${esc(la)}`}.</p><div id="pick"></div>`, after(x) { picker($('#pick', x), i => open('cousin', a + ',' + i), NICE.filter(i => i !== a)); } };
  const k = common(m, I(a), I(b)), t = m.age[k], lb = label(node(b)), you = a === 'human', who = you ? 'You' : la, group = m.src[k];
  const bact = within(m, I(a), I('bacteria')) !== within(m, I(b), I('bacteria')) && (within(m, I(a), I('eukaryota')) || within(m, I(b), I('eukaryota')));
  return { title: 'Cousins', low: true, html: `<h2>${esc(who)} and ${esc(lb)}</h2><p class="lead">${you ? 'You and' : 'The two'}${you ? ` this species` : ''} share an ancestor that lived ${esc(splitWords(k))}.</p>
    <div class="pair">${ico(a)}${ico(b)}</div><p><b>Earth then:</b> ${esc(earth(t))}</p><p class="small">That ancestor was neither ${you ? 'a human' : esc(la)} nor ${esc(lb)}. Both lines have changed for the same length of time since then.</p>
    ${bact ? '<p>There is a second link. The mitochondria in your cells, and in those of plants and fungi, come from bacteria that moved in. Look for the dotted curves.</p>' : ''}
    <div class="row"><button class="main" data-go="cousin:${a}">Another cousin</button><button id="swap">Compare ${esc(lb)} with another</button><button id="copyLink">Copy link</button></div><h3>They meet in</h3><ul class="list">${speciesButton(group.id, m.tips[k])}</ul><ul class="list">${speciesButton(a)}${speciesButton(b)}</ul>
    ${how('We follow both lines back through the tree until they join. The date comes from published studies of DNA and fossils. Studies often differ, so read it as a range.', group.src || [])}`,
    after(x) { set({ playing: false, t: Math.min(C.OLDEST, t), focus: group.id, view: 'tree', marks: { paths: [a, b], meet: group.id } }); $('#swap', x).onclick = () => open('cousin', b); $('#copyLink', x).onclick = e => copy(new URL(`?cousin=${a},${b}`, location.href.split('?')[0]).href, e.target); }, leave() { set({ marks: null }); } };
};
extra.push(d => ({ at: 'do', html: `${d.id === 'human' ? '' : `<button data-go="cousin:human,${d.id}">How am I related to it?</button>`}<button data-go="walk:${d.id}">Walk home from here</button>` }));

// ---- walk home ----
/** Branching points from a tip to the first cells. Joins that nobody has dated are taken together with the next dated one. */
export function stops(model, i) { const out = []; let hold = []; const p = path(model, i); for (let k = 1; k < p.length; k++) { hold.push(...model.kids[p[k]].filter(c => c !== p[k - 1])); const last = k === p.length - 1; if (!last && undated(model.src[p[k]])) continue; out.push({ at: p[k], joins: hold }); hold = []; } return out; }
pages.walk = async arg => {
  const [i0, n0] = (arg || 'human').split(':'), i = valid(i0) ? i0 : 'human', st = stops(m, I(i)), n = Math.max(0, Math.min(st.length, parseInt(n0) || 0)), d = node(i);
  if (!n) return { title: 'Walk home', html: `<h2>Walk home</h2><p>Start from any species. Go back one branching point at a time, until you reach the first cells.</p><div class="row"><button class="main" data-go="walk:${i}:1">Start from ${esc(label(d))}</button></div><p class="small">${st.length} stops</p><h3>Or start from another species</h3><div id="pick"></div>`, after(x) { set({ marks: { paths: [i] }, focus: 'life', t: 0 }); picker($('#pick', x), k => open('walk', k + ':1'), ['human', 'oak', 'honeybee', 'tyrannosaurus', 'fly-agaric']); }, leave() { set({ marks: null }); } };
  const s = st[n - 1], last = n === st.length, t = m.age[s.at], list = s.joins.slice().sort((a, b) => m.tips[b] - m.tips[a]);
  return { title: `Walk home · ${n} of ${st.length}`, low: true, html: `<h2>${last ? 'Home: the shared ancestor of all known life' : esc(label(m.src[s.at]))}</h2><p class="small">The branching point lies ${esc(splitWords(s.at))}. ${esc(periodAt(t).name)}.</p><p class="lead">${list.length > 1 ? 'These lines join' : 'This line joins'} the family here:</p>
    <ul class="list">${list.map(k => speciesButton(m.src[k].id, m.src[k].tip ? '' : m.tips[k])).join('')}</ul><div class="row"><button data-go="walk:${i}:${n - 1}">${S.back}</button><button class="main" data-go="${last ? 'walk:' + i : `walk:${i}:${n + 1}`}">${last ? S.done : 'Further back'}</button></div>${last ? '<p>It was not the first living thing. Others lived beside it, but only its line has descendants that we know.</p>' : ''}${how('Each stop is a split in the tree with a published date. Splits without a date are shown together with the next one that has a date.', m.src[s.at].src || [])}`,
    after() { set({ playing: false, t: Math.min(C.OLDEST, t), focus: m.src[s.at].id, view: 'tree', marks: { paths: [i] } }); }, leave() { set({ marks: null }); } };
};

// ---- who lived together ----
const REGION = {}; for (const [r, c] of Object.entries({ Europe: 'AL AT BA BE BG BY CH CZ DE DK EE ES FI FR GR HR HU IE IS IT LT LU LV MC MD ME MK NL NO PL PT RO RS SE SI SJ SK UA UK', Asia: 'AE AF AM AZ BD BN CN CY GE ID IL IN IQ IR JO JP KG KH KP KR KW KZ LA LB LK MM MN MY NP OM PH PK QA SA SY TH TJ TM TR TW UZ VN YE', 'Russia and northern Asia': 'RU', Africa: 'AO CD CF CG CI CM CV DJ DZ EG EH ER ET GA GH GM GN KE LR LS LY MA MG ML MR MU MW MZ NA NE NG RE RW SD SL SN SO SZ TD TG TN TZ UG ZA ZM ZW', 'North America': 'AG BB BS BZ CA CR CU DO GL GT HN HT JM MX NI PA PR SV TT US VI', 'South America': 'AR BO BR CL CO EC FK PE PY SR UY VE', 'Australia and Pacific islands': 'AS AU CK FJ FM KI MH MP NC NU NZ PF PG PN SB TO UM VU WF', Antarctica: 'AQ TF' })) for (const k of c.split(' ')) REGION[k] = r;
const seaOr = cc => REGION[cc] || 'Drilled from the sea floor';
async function groups(t) { const sites = (await load('sites.json')).tips, out = {}, rest = []; for (const d of m.src) { if (!d.tip || !knownAt(d, t)) continue; const r = new Set(t < .012 && cards[d.id].regions ? cards[d.id].regions.map(q => q[2]) : (sites[d.id]?.sites || []).filter(s => s.max >= t && s.min <= t).map(s => seaOr(s.cc))); if (!r.size) rest.push(d.id); else if (t < .012) (out['Living today, with their regions'] ??= []).push(d.id); else for (const k of r) (out[k] ??= []).push(d.id); } return [out, rest]; }
/** Compares two species in time. Works from the edges of the records, so gaps are "at least". */
export function compare(a, b) {
  if (!a.first || !b.first || a.flagged || b.flagged) return 'One of the two has no dated record, so they cannot be compared.'; const A = label(a), B = label(b);
  if (a.first[0] >= b.last[1] && b.first[0] >= a.last[1]) return `${A} and ${B} may have lived at the same time. Their records overlap${a.first[1] >= b.last[0] && b.first[1] >= a.last[0] ? '' : ' only within the uncertainty of the dates'}.`;
  const [y, o] = a.last[1] < b.last[1] ? [a, b] : [b, a], L = label(y), O = label(o), gap = o.last[1] - y.first[0], us = y.last[1], sure = o.last[1] - us; const n = v => age(v).replace(/ ago$/, '');
  let out = `${L} and ${O} never met. At least ${n(gap)} lie between their records.`; if (y.status !== 'living' && us > .02) out += us < sure ? ` ${L} lived closer in time to you than to ${O}. From its last record it is ${n(us)} to us, and at least ${n(sure)} back to ${O}.` : ` ${L} lived closer in time to ${O} than to you.`; return out;
}
pages.together = async arg => {
  let [a, b] = (arg || '').split(','); if (!valid(a)) a = 'tyrannosaurus'; if (!valid(b)) b = 'stegosaurus'; let un, tm, run = 0;
  const body = async () => { const t = state.t, [g, rest] = await groups(t), ks = Object.keys(g).sort((x, y) => g[y].length - g[x].length); return `<p class="lead">${esc(age(t))}, ${esc(periodAt(t).name)}</p>${ks.map(k => `<details${ks.length < 4 ? ' open' : ''}><summary>${esc(k)} · ${g[k].length}</summary><ul class="list">${g[k].map(i => speciesButton(i)).join('')}</ul></details>`).join('') || '<p>No fossils in our tree are dated to exactly this moment.</p>'}${rest.length ? `<details><summary>Known then, without a dated site · ${rest.length}</summary><ul class="list">${rest.map(i => speciesButton(i)).join('')}</ul></details>` : ''}`; };
  return { title: 'Who lived together?', html: `<h2>Who lived together?</h2><p class="small">Regions are named after today’s continents, where the fossils were found. Move the time slider and the list follows.</p><div id="who">${await body()}</div>
    <h3>Did these two ever meet?</h3><div class="row"><button id="pa">${ico(a)} ${esc(label(node(a)))}</button><button id="pb">${ico(b)} ${esc(label(node(b)))}</button></div><div id="pick"></div>${[a, b].map(i => `<p class="small">${esc(label(node(i)))}: ${esc(lived(node(i)))}</p>${rangeBar(node(i))}`).join('')}<p class="lead">${esc(compare(node(a), node(b)))}</p>${how('We compare the oldest and youngest dates of the known fossils. A species usually lived longer than its fossils show, so the real gap can be smaller.', ['pbdb'])}`,
    after(x) {
      un = subscribe(c => { if (!c.t) return; clearTimeout(tm); tm = setTimeout(async () => { const my = ++run, h = await body(); if (my === run && $('#who', x)) $('#who', x).innerHTML = h; }, 200); });
      $('#pa', x).onclick = () => picker($('#pick', x), i => open('together', i + ',' + b)); $('#pb', x).onclick = () => picker($('#pick', x), i => open('together', a + ',' + i));
    }, leave() { un?.(); clearTimeout(tm); } };
};

// ---- invented twice ----
pages.twice = async id => {
  const t = twice.items.find(q => q.id === id); if (!t) return { title: 'Invented twice', html: `<h2>Invented twice</h2><p>Some features came up more than once, in lines that did not share them before.</p><ul class="list">${twice.items.map(q => `<li><button data-go="twice:${q.id}"><span>${esc(q.title)}</span><small>${esc(q.count.split(',')[0])}</small></button></li>`).join('')}</ul>` };
  let c = I(t.origins[0].node); for (const o of t.origins) c = common(m, c, I(o.node));
  return { title: 'Invented twice', low: true, html: `<h2>${esc(t.title)}</h2><p class="lead">${esc(t.count)}</p><p>${esc(t.text)}</p><ul class="list">${t.origins.map(o => speciesButton(o.node).replace(/<span>.*?<\/span>/, `<span>${esc(o.name)}${o.note ? `<br><small>${esc(o.note)}</small>` : ''}</span>`)).join('')}</ul><p class="small">${esc(t.note)} The number comes from the sources. Our small tree cannot count origins.</p><div class="row"><button data-go="twice">${S.back}</button></div><details><summary>${S.sources}</summary>${sourceList(t.src)}</details>`,
    after() { set({ playing: false, t: 0, focus: m.src[c].id, view: 'tree', marks: { paths: t.origins.map(o => o.node), short: true } }); }, leave() { set({ marks: null }); } };
};

// ---- daily puzzle ----
export function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const today = () => new Date().toISOString().slice(0, 10);
export function mystery(model, day) { const all = model.src.filter(d => d.tip && !d.flagged && (d.first || d.status === 'living') && d.id !== 'human').map(d => d.id).sort(); return all[Math.floor(mulberry32(+day.replace(/-/g, ''))() * all.length)]; }
export function closeness(model, a, b) { if (a === b) return 5; const k = model.depth[common(model, model.index.get(a), model.index.get(b))], d = model.depth[model.index.get(b)] - 1; return Math.min(4, Math.floor(5 * k / Math.max(1, d))); }
const bar = n => '▰'.repeat(n) + '▱'.repeat(5 - n);
pages.puzzle = async () => {
  const day = today(), id = mystery(m, day), d = node(id), c = cards[id], sites = (await load('sites.json')).tips[id]; let p = store.data.puzzle; if (!p || p.day !== day) p = { day, tries: [] };
  const names = [label(d), d.name, d.name.split(' ')[0]].sort((a, b) => b.length - a.length), hide = s => names.reduce((q, n) => q.replace(new RegExp(n.replace(/[^\w ]/g, '.') + '\\w*', 'gi'), 'this species'), s).replace(/^./, k => k.toUpperCase()).replace(/\*/g, '');
  let kin = null; for (const q of path(m, I(id)).slice(1)) { const r = m.order.find(k => m.src[k].tip && k !== I(id) && within(m, k, q)); if (r !== undefined) { kin = m.src[r]; break; } }
  const where = d.status === 'living' && c.regions?.length ? 'Lives in: ' + c.regions.map(r => r[2]).slice(0, 4).join(', ') : sites?.sites.length ? 'Fossils found in: ' + [...new Set(sites.sites.map(s => seaOr(s.cc)))].slice(0, 4).join(', ') : 'We have no place on record.';
  const clues = [`When: ${lived(d)}.`, `Where: ${where}`, `A feature: ${hide(c.why)}`, `A close relative in this tree: ${label(kin)}.`];
  const draw = b => {
    const won = p.tries.at(-1) === id, over = won || p.tries.length >= C.PUZZLE_TRIES; guess.on = over ? null : i => { if (p.tries.includes(i)) return; p.tries.push(i); store.put('puzzle', p); draw(b); };
    const near = p.tries.length ? m.src[common(m, I(p.tries.at(-1)), I(id))] : null;
    b.innerHTML = `<h2>${over ? won ? 'You found it' : 'Out of tries' : 'Who is this?'}</h2><div class="mystery" role="img" aria-label="Silhouette of the mystery species" style='${iconUrl(id)}'></div>
      ${over ? `<ul class="list">${speciesButton(id)}</ul>${won ? '' : `<p>Your last guess and ${esc(label(d))} share an ancestor in the branch “${esc(label(near))}”, ${esc(splitWords(I(near.id)))}.</p>`}<pre id="share">Earth Kin ${day} ${won ? p.tries.length : 'x'}/${C.PUZZLE_TRIES}\n${p.tries.map(i => bar(closeness(m, i, id))).join('\n')}</pre><div class="row"><button class="main" id="copyIt">Copy result</button></div><p class="small">A new species comes tomorrow, at midnight UTC.</p>`
        : `<p>Tap a species on the tree, or type its name. You have ${C.PUZZLE_TRIES - p.tries.length} ${C.PUZZLE_TRIES - p.tries.length === 1 ? 'try' : 'tries'} left. Each wrong try gives a clue.</p>${p.tries.length ? `<ol>${clues.slice(0, p.tries.length).map(q => `<li>${esc(q)}</li>`).join('')}</ol>` : ''}<div id="pick"></div>`}
      ${p.tries.length ? `<h3>Your tries</h3><ul class="tries">${p.tries.map(i => `<li><span aria-hidden="true">${bar(closeness(m, i, id))}</span> ${esc(label(node(i)))}<small> ${i === id ? 'correct' : `shared history: ${closeness(m, i, id)} of 5`}</small></li>`).join('')}</ul>` : ''}`;
    if (over) { $('#copyIt', b).onclick = e => copy($('#share', b).textContent, e.target); set({ marks: { paths: [id] } }); } else picker($('#pick', b), i => guess.on(i));
  };
  return { title: 'Daily puzzle', low: true, html: '', after(b) { set({ playing: false, view: 'tree', focus: 'life', t: 0, marks: { paths: [], blind: true } }); draw(b); }, leave() { guess.on = null; set({ marks: null }); } };
};
