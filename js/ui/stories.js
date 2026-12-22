// Events, the extinction view, tours, the opening play-through, and the pages about trust.
import { C } from '../config.js';
import { S, age, between } from '../strings.js';
import { state, set, subscribe, addView, wake } from '../state.js';
import { $, esc, ital, load, store, calm } from '../dom.js';
import { periodAt } from '../time.js';
import { label } from '../tree/model.js';
import { flash } from '../tree/draw.js';
import { pages, open, shut } from './panel.js';
import { confidence, how, sourceList, speciesButton, credit, node } from './card.js';
import { currentPlace } from './where.js';
import { placeAt } from '../globe/rotate.js';
import { plates } from '../globe/draw.js';
import { tempWords, oldClimate } from '../vitals.js';
let m, events, tours, sources, sils;
export const when = e => e.from === e.to ? age(e.from) : between(e.from, e.to);
const kind = { origin: 'Beginning', environment: 'The planet', extinction: 'Extinction' };
export async function initStories(model) { m = model; [events, tours, sources, sils] = await Promise.all(['events.json', 'tours.json', 'sources.json', 'silhouettes.json'].map(load)); return events.events; }
const ev = id => events.events.find(e => e.id === id);
const mid = e => e.peak ?? (e.to === 0 ? 0 : (e.from + e.to) / 2);

// ---- events ----
const eventRow = e => `<li><button data-go="event:${e.id}"><span>${esc(e.title)}</span><small>${S.tick(+mid(e).toPrecision(3))}</small></button></li>`;
pages.events = async () => ({ title: 'Events', html: `<h2>What happened when</h2><ul class="list">${events.events.map(eventRow).join('')}</ul>` });
pages.event = async id => {
  const e = ev(id) || events.events[0], d = e.type === 'extinction';
  return { title: kind[e.type], html: `<h2>${esc(e.title)}</h2><p class="small">${esc(when(e).replace(/^./, c => c.toUpperCase()))}</p><p class="lead">${ital(e.text)}</p>
    <div class="row"><button class="main" data-time="${mid(e)}">${S.take}</button>${d ? `<button data-go="loss:${e.id}">See what was lost</button>` : ''}</div>${confidence(e.conf, e.conf === 3 ? 'experts disagree, as the text says' : '')}
    ${d ? `<h3>Likely causes</h3><ul>${e.causes.map(c => `<li>${esc(c)}</li>`).join('')}</ul>` : ''}${e.species.length ? `<h3>In this tree</h3><ul class="list">${e.species.map(i => speciesButton(i)).join('')}</ul>` : ''}
    ${how(e.type === 'origin' ? 'Fossils show when a group was certainly there. Differences in DNA suggest when its shared ancestor lived. The two rarely agree exactly.' : d ? 'Researchers count which kinds of fossils stop at a layer of rock, and correct for fossils that were never found. The result is an estimate.' : 'Rocks keep traces of ice, lava, air and moving plates. Dating the layers gives the time.', e.src)}` };
};
document.addEventListener('click', e => { const b = e.target.closest('[data-time]'); if (b) set({ t: +b.dataset.time, playing: false }); });

// ---- the extinction view: dots from the published estimate, never from our tree ----
let anim = null; addView((now, dt) => { if (!anim) return false; anim.k = calm() ? 1 : Math.min(1, anim.k + dt / 4000); const a = anim; a.step(a.k); if (a.k >= 1) anim = null; return !!anim; });
pages.loss = async id => {
  const e = events.events.find(q => q.id === id && q.type === 'extinction') || ev('end-cretaceous'), [lo, hi] = e.speciesLossPct, end = Math.min(e.from, e.to), order = [...Array(100).keys()]; let s = 7; for (let i = 99; i; i--) { s = (s * 1103515245 + 12345) % 2147483648; const j = s % (i + 1);[order[i], order[j]] = [order[j], order[i]]; } const rank = []; order.forEach((d, i) => { rank[d] = i; });
  const gone = m.src.filter(d => d.tip && d.last && !d.flagged && d.status === 'extinct' && (d.last[0] + d.last[1]) / 2 >= e.to - .6 && (d.last[0] + d.last[1]) / 2 <= e.from + .6);
  const pct = lo === hi ? `${e.id === 'end-ordovician' ? '' : 'About '}${lo}%` : `${lo} to ${hi}%`; let from = Math.max(e.from, end) + Math.max(4, end * .03);
  return { title: 'What was lost', low: true, html: `<h2>${esc(e.title)}</h2><div class="dots" role="img" aria-label="100 dots; ${pct} fade">${[...Array(100)].map((_, i) => `<i data-r="${rank[i]}"></i>`).join('')}</div><p class="lead">${pct} of species were lost, by published estimates.</p>${e.note ? `<p class="small">${esc(e.note)}</p>` : ''}${lo !== hi ? '<p class="small">Rings mark the part the studies disagree about.</p>' : ''}
      <div class="row"><button class="main" id="after">What came next</button><button id="againLoss">Again</button><button data-go="event:${e.id}">About it</button></div>
      <h3>Species in our tree that ended here</h3>${gone.length ? `<ul class="list">${gone.map(d => speciesButton(d.id)).join('')}</ul>` : '<p class="small">None in our tree have a last record at this moment. The figure above does not come from our tree.</p>'}${confidence(e.conf)}${how('A few hundred chosen species cannot measure an extinction. So the dots show only the published estimate. Researchers count which fossils stop at a layer of rock and correct for gaps.', e.src)}`,
    after(b) {
      const dots = [...b.querySelectorAll('.dots i')], play = () => { dots.forEach(d => { d.className = ''; }); set({ playing: false, focus: 'life', t: from }); anim = { k: 0, step(k) { const n = Math.max(0, (k - .25) / .75); for (const d of dots) { const r = +d.dataset.r; if (r < lo * n) d.className = 'gone'; else if (r < hi * n) d.className = 'maybe'; } set({ t: from + (Math.max(0, end - .001) - from) * Math.min(1, k / .4) }); flash({ from: e.from, to: e.to, k: Math.max(0, (k - .4) / .6) }); } }; wake(); }; play();
      $('#againLoss', b).onclick = play; $('#after', b).onclick = () => { const a = end - .001, z = Math.max(0, end * .55); anim = { k: 0, step(k) { flash(null); set({ t: a + (z - a) * k }); } }; wake(); };
    }, leave() { anim = null; flash(null); } };
};
pages.today = async () => { const d = events.today; return { title: 'Now', html: `<h2>${esc(d.title)}</h2>${d.text.map((t, i) => `<p${i ? '' : ' class="lead"'}>${esc(t)}</p>`).join('')}<p class="small">${esc(d.asOf)}</p><h3>In this tree</h3><ul class="list">${m.src.filter(n => n.tip && n.status === 'recently extinct').map(n => speciesButton(n.id)).join('') || d.extinct.map(i => speciesButton(i)).join('')}</ul>${how('Specialists judge the risk for each species they check. Most species have not been checked, or not even been named. So the true numbers are not known.', d.src)}` }; };

// ---- tours ----
pages.tours = async () => ({ title: 'Tours', html: `<h2>Tours</h2><ul class="list">${tours.tours.map(t => `<li><button data-go="tour:${t.id}"><span>${esc(t.title)}</span><small>${(store.data.toured || []).includes(t.id) ? 'done' : t.stops.length + ' stops'}</small></button></li>`).join('')}</ul>` });
pages.tour = async arg => {
  const [id, n] = (arg || '').split(':'), t = tours.tours.find(q => q.id === id) || tours.tours[0], p = currentPlace(), stops = t.place ? t.stops.filter(s => s.t <= p.crustFrom) : t.stops, i = Math.max(0, Math.min(stops.length - 1, (parseInt(n) || 1) - 1)), s = stops[i], last = i === stops.length - 1; let live = '';
  if (t.place) { const l = placeAt(plates(), p.plate, s.t, p.lon, p.lat)[1], w = tempWords(s.t); live = `<p class="lead">${esc(S.placeAt(p.name, l))}.${w ? ` World average: ${esc(w)}.` : ''}</p>`; }
  const src = [...(s.event ? ev(s.event).src : []), ...s.src, ...(t.place ? ['merdith-2021', 'judd-2024'] : [])];
  return { title: `${t.title} · ${i + 1} of ${stops.length}`, low: true, html: `<h2>${esc(s.title)}</h2><p class="small">${esc(age(s.t))} · ${esc(periodAt(s.t).name)}</p>${live}<p class="lead">${ital(s.text)}</p>${t.place && !i ? '<p class="small">The flag follows the crust under the place. It may have been under the sea.</p>' : ''}
    <div class="row"><button data-go="tour:${t.id}:${i}" ${i ? '' : 'disabled'}>${S.back}</button><button class="main" ${last ? 'id="endTour"' : `data-go="tour:${t.id}:${i + 2}"`}>${last ? S.done : S.next}</button>${s.id ? `<button data-go="card:${s.id}">${esc(label(node(s.id)))}</button>` : ''}</div><details><summary>${S.sources}</summary>${sourceList(src)}</details>`,
    after(b) { set({ playing: false, t: s.t, focus: s.focus, view: s.view, marks: s.id ? { paths: [s.id] } : null }); if (last) { store.put('toured', [...new Set([...(store.data.toured || []), t.id])]); $('#endTour', b).onclick = () => { shut(); open('tours'); }; } }, leave() { set({ marks: null }); } };
};

// ---- trust ----
pages.simplified = async () => ({ title: 'About', html: `<h2>${S.simplified}</h2><ul class="gaps">
  <li><b>A tiny sample.</b> The tree holds ${m.nTips} species, chosen by hand. That says nothing about how many existed. Flowering plants alone have about 300,000 known species.</li>
  <li><b>Dates are estimates.</b> Fossils give a range of rock ages. Genes give a wide interval. Some splits have no published date at all, and those are drawn dashed.</li>
  <li><b>Some joins sit in the middle.</b> Where a study gives only a range, the tree draws the split at its middle.</li>
  <li><b>Time is stretched.</b> Recent time gets more room than old time. Press “Stretched scale” to see it straight.</li>
  <li><b>Continents wear today’s outlines.</b> Real coasts were different, because seas rose and fell. Before 1 billion years ago we show no map.</li>
  <li><b>Microbes are short-changed.</b> They make up most of life’s history and variety, but few of our cards.</li>
  <li><b>Fossil species are cousins, not ancestors.</b> We never know that one fossil species gave rise to another. So each one sits on its own side branch.</li>
  <li><b>Pictures come from outlines.</b> A slab is an illustration, not a photograph of a fossil. Colours and soft parts are unknown for most extinct species.</li>
  <li><b>Experts disagree.</b> Trees change when new fossils and genes are studied. Where we know of a dispute, the card says so.</li>
  <li><b>Card texts are short versions.</b> Most are based on Wikipedia articles, linked on each card, and not on the original papers.</li></ul>${sourceList(['wp-angiosperm'])}` });
pages.sources = async () => ({ title: 'About', html: `<h2>${S.credits}</h2><p>Code: GNU GPL 3.0. Texts: CC BY-SA 4.0. Data and pictures keep the terms of their sources.</p><h3>Pictures</h3><p class="small">All pictures are made from outlines by the people below. We shaded them and drew them as stone or ink. Seven outlines and the inner lines are our own. Pictures made from CC BY-SA outlines are CC BY-SA too.</p><ul class="small">${Object.keys(sils).filter(k => sils[k]).map(k => `<li>${esc(label(node(k)))}: ${credit(k)}</li>`).join('')}</ul><h3>Sources</h3>${sourceList(sources.map(s => s.id))}` });

// ---- home panel: what is going on at this moment ----
const nowBlock = () => { const t = state.t, near = events.events.filter(e => t <= e.from * 1.02 + .001 && t >= e.to * .98 - .001).slice(0, 5); const p = periodAt(t); return `<p class="lead">${esc(age(t))}<br>${esc(p.name)}</p><p class="small">${esc(tempWords(t) || oldClimate(t))}</p>${near.length ? `<h3>Going on now</h3><ul class="list">${near.map(eventRow).join('')}</ul>` : ''}`; };
pages.home = async () => { const h = await pages.menu(); let un, tm; return { title: S.menu, html: `<div id="nowBlock">${nowBlock()}</div>${h.html}`, after(b) { un = subscribe(c => { if (c.t) { clearTimeout(tm); tm = setTimeout(() => { const n = $('#nowBlock', b); if (n) n.innerHTML = nowBlock(); }, 180); } }); }, leave() { un(); clearTimeout(tm); } }; };

// ---- opening play-through ----
const CAPS = ['first-traces', 'great-oxidation', 'mitochondria', 'sturtian', 'ediacaran-life', 'cambrian', 'land-plants', 'four-limbs', 'end-permian', 'flowers-spread', 'end-cretaceous', 'our-species'];
export function intro() {
  const box = document.createElement('div'); box.id = 'intro'; const end = () => { store.put('seen', true); un(); set({ playing: false, pace: 1, t: 0, focus: 'homininae', marks: { paths: ['human'] } }); box.className = 'end'; box.innerHTML = `<h2>You are here</h2><p>${esc(S.tagline)}</p><div class="row"><button class="main" data-x="">Explore</button><button data-x="cousin">Meet your cousin</button><button data-x="tours">Take a tour</button><button data-x="transitions">Great transitions</button></div>`; box.onclick = e => { const b = e.target.closest('button'); if (!b) return; box.remove(); set({ focus: 'life', marks: null }); if (b.dataset.x) open(b.dataset.x); }; box.querySelector('button').focus(); };
  const list = CAPS.map(ev); let done = false, shown = null, un = () => { }; $('#main').append(box); if (calm()) return end();
  box.innerHTML = `<p id="cap" aria-live="polite">Four billion years, from left to right</p><button id="skip">${S.skip}</button>`; $('#skip').onclick = e => { e.stopPropagation(); done = true; end(); };
  set({ t: C.OLDEST, focus: 'life', pace: C.PLAY_SECONDS / C.INTRO_SECONDS, playing: true });
  un = subscribe(() => { if (done) return; const e = list.filter(q => mid(q) >= state.t).at(-1); if (e && e !== shown) { shown = e; $('#cap').textContent = e.title; } if (!state.playing) { done = true; end(); } });
}
