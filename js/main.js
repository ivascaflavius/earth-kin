// Boot, layout mode, address bar, and wiring between state and views.
import { C } from './config.js';
import { S } from './strings.js';
import { state, set, subscribe, wake } from './state.js';
import { $, esc, load, store } from './dom.js';
import { resize } from './canvas.js';
import { setTimescale } from './time.js';
import { buildModel, countAt, label, path, midAge } from './tree/model.js';
import { initTree, setIcons, poke, relayout, setZoom, treeInfo, act } from './tree/draw.js';
import { initSlider, sliderChanged, setEvents } from './ui/slider.js';
import { pages, open, initPanel, showPanel, ln, refresh } from './ui/panel.js';
import { initCards, cardPage, branchPage, groupPage, speciesButton, node } from './ui/card.js';
import { setItems, find } from './ui/search.js';
import { initPerf } from './perf.js';
import { initWhere, whereChanged } from './ui/where.js';
import { initStories, intro } from './ui/stories.js';
import { initDeep } from './ui/deep.js';
import { initPlay, guess } from './ui/play.js';
import { initList } from './ui/list.js';
import { tempAt, dayAt, dayText } from './vitals.js';

const STARS = ['dimetrodon', 'tyrannosaurus', 'spinosaurus', 'tiktaalik', 'indohyus', 'basilosaurus', 'archaeopteryx', 'anomalocaris', 'dickinsonia', 'meganeura', 'trilobite', 'woolly-mammoth'];
let m, mode = 'phone', ready = false;

// ---- layout: by window size, never by device ----
function pickMode() {
  const w = innerWidth, h = innerHeight, r = w / h;
  mode = h < C.SHORT || w < C.TABLET ? 'phone' : w >= C.WIDE && r >= 2 ? 'wide' : w >= C.DESKTOP ? 'desk' : r > 1 ? 'tablet-l' : 'tablet-p';
  const app = $('#app'); app.dataset.mode = mode; app.classList.toggle('short', h < C.SHORT); return mode;
}
const side = () => mode === 'desk' || mode === 'wide';

// ---- address bar ----
function readUrl() {
  const q = new URLSearchParams(location.search), out = {}, t = parseFloat(q.get('t')); if (t >= 0 && t <= C.OLDEST) out.t = t;
  const id = q.get('id'); if (id && m.index.has(id)) { const d = node(id); if (d.tip) { out.id = id; out.panel = 'card'; out.focus = q.has('at') ? 'life' : near(id); } else { out.focus = id; } }
  const at = q.get('at'); if (at && m.index.has(at) && !node(at).tip) out.focus = at; const v = q.get('view'); if (v in S.tabs) out.view = v;
  if (q.get('scale') === 'true') out.straight = true; if (q.get('lost') === '0') out.lost = false;
  for (const k of ['star', 'cousin', 'transition', 'tour']) if (q.get(k)) { out.panel = k; out.arg = q.get(k) + (q.get('step') ? ':' + q.get('step') : ''); }
  const p = q.get('page'); if (p && pages[p.split(':')[0]]) { out.panel = p.split(':')[0]; out.arg = p.slice(out.panel.length + 1) || null; }
  if (out.panel && !pages[out.panel]) delete out.panel; return out;
}
let urlTimer = 0;
export function urlNow() {
  const q = []; const put = (k, v) => q.push(k + '=' + encodeURIComponent(v).replace(/%2C/g, ',').replace(/%3A/g, ':')); const old = new URLSearchParams(location.search);
  put('t', +state.t.toPrecision(6)); if (state.id) put('id', state.id); if (state.focus !== 'life') put('at', state.focus); if (state.view !== 'tree') put('view', state.view); if (state.straight) put('scale', 'true'); if (!state.lost) put('lost', '0');
  if (['star', 'cousin', 'transition', 'tour'].includes(state.panel)) { const [a, s] = (state.arg || '').split(':'); put(state.panel, a); if (s) put('step', s); } else if (state.panel && state.panel !== 'card') put('page', state.panel + (state.arg ? ':' + state.arg : ''));
  if (old.get('perf')) put('perf', old.get('perf')); return location.pathname + '?' + q.join('&');
}
function saveUrl() { clearTimeout(urlTimer); if (state.playing || $('#intro')) return; urlTimer = setTimeout(() => history.replaceState(null, '', urlNow()), C.URL_DELAY); }

// ---- moving around ----
const near = i => { let k = m.index.get(i); for (let s = 0; s < 3 && m.parent[k] >= 0; s++) k = m.parent[k]; return m.src[k].id; };
export function openSpecies(i) { open('card', null, { id: i }); }
export function takeMeThere(i) { const t = midAge(node(i)); set({ t: t ?? 0, id: i, focus: near(i), playing: false }); }
export function goUp() { const k = m.index.get(state.focus); if (m.parent[k] >= 0) set({ focus: m.src[m.parent[k]].id }); }

function crumbs() {
  const p = path(m, m.index.get(state.focus)).reverse().map(i => m.src[i]); const keep = p.length > 5 ? [p[0], null, ...p.slice(-3)] : p;
  $('#crumbs').innerHTML = keep.map((d, n) => d === null ? '<i>…</i>' : `<button data-id="${d.id}">${esc(d.id === 'life' && p.length > 1 ? 'Life' : label(d))}</button>`).join('<i>›</i>'); const c = $('#crumbs'); c.scrollLeft = c.scrollWidth;
}
export const summaryParts = [];                                           // later views add temperature and day length
function summary() { const n = countAt(m, state.t); $('#summary').textContent = [...summaryParts.map(f => f(state.t)).filter(Boolean), S.aliveShort(n, m.nTips)].join(' · '); $('#summary').title = S.alive(n, m.nTips); }

// ---- pages that belong here ----
pages.card = cardPage; pages.branch = branchPage; pages.group = groupPage;
const kindName = { species: S.species, branch: S.branch, group: S.group, page: '' };
pages.search = async () => ({
  title: S.search, html: `<input type="search" id="q" placeholder="${S.searchHint}" aria-label="${S.searchHint}" autocomplete="off" autocorrect="off" spellcheck="false"><p class="small" id="count" aria-live="polite"></p><ul class="list" id="hits"></ul>`,
  after(b) {
    const q = $('#q', b); const run = () => { const r = find(q.value); $('#count').textContent = q.value.trim() ? r.length ? S.results(r.length) : S.nothing : ''; $('#hits').innerHTML = r.map(i => i.kind === 'species' ? speciesButton(i.id, STARS.includes(i.id) ? S.star : '') : `<li><button data-go="${i.go}"><span>${esc(i.title)}</span><small>${kindName[i.kind]}</small></button></li>`).join(''); };
    q.oninput = run; q.onkeydown = e => { if (e.key === 'Enter') { const f = $('#hits button', b); if (f) f.click(); } }; q.focus();
  }
});
export const menu = [];                                                   // { title, items: [[page, label]] }
pages.menu = async () => ({ title: S.menu, html: menu.map(s => `<h3>${s.title}</h3><ul class="list">${s.items.map(([p, t, sub]) => `<li><button data-go="${p}"><span>${esc(t)}${sub ? `<br><small>${esc(sub)}</small>` : ''}</span></button></li>`).join('')}</ul>`).join('') });
pages.legend = async () => ({ title: S.legend, html: `<h2>${S.legend}</h2><p>Time runs from left to right. The tall white line is the moment you have chosen.</p><ul>
  <li><b>Bright lines</b> are lineages alive at that moment. <b>Dim lines</b> had already ended. <b>Faint lines</b> to the right are still to come.</li><li><b>Solid line:</b> the time between the oldest and the youngest known record. It fades where the date is uncertain.</li>
  <li><b>Dotted line:</b> no fossils yet, but the lineage must have existed, because its relatives did. A split between two lineages is usually older than the first fossil of either.</li><li><b>Dashed upright line:</b> a split nobody has dated. Only the limits are known, so its place on the tree is a guess between them.</li>
  <li><b>Triangle and arrow:</b> a closed branch with more species inside. The number counts species in this tree, not in nature.</li><li><b>Curved dotted links:</b> bacteria that moved into other cells and became part of them.</li><li><b>Star:</b> a species with a full story.</li></ul>
  <h3>Stone and ink</h3><p>Pictures of extinct species look like sandstone. Pictures of living species look like prints from an old book.</p><h3>How sure are we?</h3>${[1, 2, 3, 4].map(n => `<p><b>${S.conf[n][0]}:</b> ${S.conf[n][1]}.</p>`).join('')}
  <h3>Moving</h3><p>Drag sideways to move through time. Pinch or use the wheel to open more branches. Tap a closed branch to go inside it.</p>` });

function searchItems(notes) {
  const out = m.src.map(d => ({ kind: d.tip ? 'species' : 'branch', id: d.id, title: label(d), go: (d.tip ? 'card:' : 'branch:') + d.id, keys: [d.common, d.name, d.group && d.tip ? null : d.id.replace(/-/g, ' ')] }));
  for (const [k, g] of Object.entries(notes.groups)) out.push({ kind: 'group', id: k, title: g.name, go: 'group:' + k, keys: g.keys }); return out;
}

// ---- boot ----
function fatal(e) { console.error(e); $('#main').innerHTML = `<div style="padding:24px"><p>${S.failed}</p><button onclick="location.reload()">${S.retry}</button></div>`; }
async function boot() {
  store.read(); pickMode(); const saved = store.data;
  const [tree, scale] = await Promise.all([load('tree.json'), load('timescale.json')]); setTimescale(scale); m = buildModel(tree, STARS);
  const I = i => m.index.get(i), sym = (await load('splits.json')).endosymbiosis;
  const t = $('#treeCanvas'); t.setAttribute('aria-label', S.treeLabel(m.nTips));
  initTree(t, m, {
    act: { focus: i => set({ focus: i }), open: i => guess.on ? guess.on(i) : openSpecies(i), up: goUp, arm(i) { const b = $('#rowAct'); b.hidden = i < 0; if (i >= 0) { const d = m.src[i]; b.textContent = d.tip ? S.openCard(label(d)) : S.openBranch(label(d)); b.onclick = () => act(i); } } },
    links: [{ a: I('proteobacteria'), b: I('eukaryota'), ...sym.mitochondria }, { a: I('cyanobacteria'), b: I('archaeplastida'), ...sym.chloroplast }]
  });
  initSlider($('#sliderCanvas')); initPanel(); if (saved.lost === false) state.lost = false; if (saved.straight) state.straight = true;
  // buttons
  const txt = { searchBtn: S.search, menuBtn: S.menu, listBtn: S.list, now: S.now }; for (const k in txt) $('#' + k).textContent = txt[k];
  const ics = { prev: ['<path d="M15 5l-7 7 7 7"/><path d="M19 5v14" opacity=".5"/>', S.prevEvent], next: ['<path d="M9 5l7 7-7 7"/><path d="M5 5v14" opacity=".5"/>', S.nextEvent], zoomIn: ['<path d="M12 5v14M5 12h14"/>', S.zoomIn], zoomOut: ['<path d="M5 12h14"/>', S.zoomOut] };
  for (const k in ics) { $('#' + k).innerHTML = ln(ics[k][0]); $('#' + k).setAttribute('aria-label', ics[k][1]); } $('#scale').title = S.scaleHint; $('#lost').title = S.lostHint; $('#slider').setAttribute('aria-label', S.slider);
  $('#searchBtn').onclick = () => open('search'); $('#menuBtn').onclick = () => open('menu'); $('#listBtn').onclick = () => open('list');
  $('#lost').onclick = () => set({ lost: !state.lost }); $('#zoomIn').onclick = () => setZoom(treeInfo().zoom * 1.7);
  $('#zoomOut').onclick = () => { if (treeInfo().zoom <= 1.01) goUp(); else setZoom(treeInfo().zoom / 1.7); }; $('#crumbs').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.id === state.focus) open('branch', b.dataset.id); else set({ focus: b.dataset.id }); };
  document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b) return; if (b.dataset.act === 'take') { takeMeThere(b.dataset.id || state.id); if (mode === 'phone') set({ panel: null }); } if (b.dataset.act === 'globe') { const t = midAge(node(state.id)); set({ t: node(state.id).status === 'living' ? 0 : t ?? 0, view: 'globe', ...(side() ? {} : { panel: null }) }); } if (b.dataset.act === 'path') { set({ focus: near(state.id), marks: { paths: [state.id] } }); if (!side()) set({ panel: null, view: 'tree' }); } if (b.dataset.act === 'focus') { const i = b.dataset.id; set({ focus: i, view: 'tree', ...(side() ? {} : { panel: null }) }); } });
  addEventListener('keydown', e => { if (e.key === 'Escape' && state.panel) $('#panelClose').click(); if (e.key === '/' && !/INPUT/.test(e.target.tagName)) { e.preventDefault(); open('search'); } });
  addEventListener('resize', () => { const was = mode; pickMode(); resize(); if (was !== mode) { refresh(); showPanel(side() ? 'home' : null); } }); addEventListener('popstate', () => set(readUrl()));
  subscribe(changed);
  // the card texts, needed for the panel
  const [cards, pics, sils, sources, notes] = await Promise.all(['cards.json', 'pictures.json', 'silhouettes.json', 'sources.json', 'notes.json'].map(load));
  initCards(m, { cards: cards.cards, pics, sils, sources, notes }); setItems(searchItems(notes)); menu.push({ title: 'Stories', items: [['tours', 'Tours'], ['transitions', 'Great transitions'], ['stars', 'Full stories'], ['events', 'What happened when'], ['today', 'Today’s losses']] },
    { title: 'Things to do', items: [['cousin', 'Meet your cousin'], ['walk', 'Walk home'], ['together', 'Who lived together?'], ['twice', 'Invented twice'], ['puzzle', 'Daily puzzle']] },
    { title: 'Look things up', items: [['search', S.search], ['list', S.list], ['legend', S.legend], ['simplified', S.simplified], ['sources', S.credits]] });
  await startParts(cards.cards); ready = true; const u = readUrl(); Object.assign(state, u); resize(); changed({ t: 1, id: 1, focus: 1, view: 1, lost: 1, straight: 1, playing: 1, panel: 1, marks: 1 }); initPerf(new URLSearchParams(location.search).get('perf') === '1');
  if (!location.search.replace(/[?&]perf=1/, '') && !store.data.seen) intro();
  Promise.all([load('icons.json'), picture('data/img/icons.webp')]).then(([map, img]) => setIcons(img, map));
}
const picture = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
async function startParts(cards) {
  await initWhere(m, cards); setEvents(await initStories(m)); await initDeep(m, cards); await initPlay(m, cards); initList(m); summaryParts.push(t => { const v = tempAt(t); return v === null ? '' : Math.round(v) + ' °C'; }, t => { const d = dayAt(t); return d ? S.day(dayText(d)) : ''; });
  $('#tabs').onclick = e => { const b = e.target.closest('button'); if (b) set({ view: b.dataset.view, panel: null }); }; for (const b of document.querySelectorAll('#tabs button')) b.textContent = S.tabs[b.dataset.view];
  const order = ['tree', 'globe', 'vitals']; let from = null;                        // swiping works on the tabs and the header only
  for (const el of [$('#tabs'), $('#top')]) { el.addEventListener('pointerdown', e => { from = e.clientX; }); el.addEventListener('pointerup', e => { if (from === null || mode !== 'phone') return; const d = e.clientX - from; from = null; if (Math.abs(d) > 60) set({ view: order[Math.max(0, Math.min(2, order.indexOf(state.view) - Math.sign(d)))] }); }); }
}
function changed(c) {
  if (!ready) return; sliderChanged(c); whereChanged(c);
  if (c.t) { summary(); poke(); }
  if (c.focus) crumbs(); if (c.focus || c.lost || c.straight || c.id || c.marks) relayout();
  if (c.lost) { $('#lost').textContent = state.lost ? S.lostOn : S.lostOff; $('#lost').setAttribute('aria-pressed', state.lost); store.put('lost', state.lost); }
  if (c.straight) store.put('straight', state.straight); if (c.view) { $('#app').dataset.view = state.view; for (const b of document.querySelectorAll('#tabs button')) b.setAttribute('aria-pressed', b.dataset.view === state.view); resize(); }
  if (c.panel || c.arg || c.id) { showPanel(side() ? 'home' : null); }
  if (c.playing && state.playing) wake(); wake(); saveUrl();
}
boot().catch(fatal);
// Offline copy. Not on localhost, where it would hide changes; add ?sw=1 to test it there.
if ('serviceWorker' in navigator && (location.protocol === 'https:' || /[?&]sw=1/.test(location.search))) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
