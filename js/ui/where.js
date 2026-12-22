// Place and climate: globe pins, the parts of a card about where and when, the pinned place, and large charts.
import { C } from '../config.js';
import { S, age } from '../strings.js';
import { state, subscribe } from '../state.js';
import { $, esc, load, store } from '../dom.js';
import { midAge, knownAt, label } from '../tree/model.js';
import { pages, open } from './panel.js';
import { extra, how, ico } from './card.js';
import * as G from '../globe/draw.js';
import { km, placeAt } from '../globe/rotate.js';
import * as V from '../vitals.js';
let m, cards, places, place = null, pinned = '';
const none = { sites: [], regions: [] };
export async function pinsOf(id) { const s = (await load('sites.json')).tips[id]; return { sites: s ? s.sites : [], regions: cards[id]?.regions || [] }; }
/** Species with a fossil site near `where` ([lon, lat] at time t), closest first. */
export async function neighbours(t, where, skip, limit = 3) {
  const S_ = (await load('sites.json')).tips, out = [];
  for (const d of m.src) { if (!d.tip || d.id === skip || !S_[d.id] || !knownAt(d, t)) continue; let best = 1e9; for (const s of G.sitesAt(S_[d.id].sites, t)) if (s.max >= t && s.min <= t) best = Math.min(best, km(where, placeAt(G.plates(), s.plate, t, s.lon, s.lat))); if (best < C.NEAR_KM) out.push([best, d.id]); }
  return out.sort((a, b) => a[0] - b[0]).slice(0, limit).map(o => o[1]);
}
export async function initWhere(model, cardTexts) {
  m = model; cards = cardTexts; const [climate, day, oxygen, pl] = await Promise.all(['climate.json', 'daylength.json', 'oxygen.json', 'places.json'].map(load).concat(G.loadGlobe())); places = pl;
  V.setVitals(climate, day, oxygen); G.initGlobe($('#globeCanvas'), tapped); V.initVitals($('#vitalsCanvas'), id => open('chart', id));
  $('#globeCanvas').setAttribute('aria-label', S.globeLabel); $('#vitalsCanvas').setAttribute('aria-label', S.vitalsLabel); $('#placeBtn').textContent = S.pinPlace; $('#placeBtn').onclick = () => open('place'); $('#globeNote').textContent = S.mapNote;
  const saved = store.data.place; setPlace(saved && saved.name ? saved : places.places.find(p => p.name === places.default), false);
}
function setPlace(p, save = true) { place = p; G.setPlace(p); if (save) store.put('place', p); note(); }
export const currentPlace = () => place;
function note() {
  const t = state.t, st = $('#globeState'); st.textContent = t > C.MAP_LIMIT ? S.noMap : t > C.MAP_UNCERTAIN ? S.lessCertain : ''; st.classList.toggle('low', t <= C.MAP_LIMIT); let s = '';
  if (place && t <= C.MAP_LIMIT) s = t > place.crustFrom ? S.noCrust(place.name, place.crustFrom) : S.placeAt(place.name, placeAt(G.plates(), place.plate, t, place.lon, place.lat)[1]); $('#globePlace').textContent = s;
}
export async function whereChanged(c) {
  if (c.t) { G.globeChanged(true); V.vitalsChanged(); note(); } if (c.view || c.straight) { G.globeChanged(false); V.vitalsChanged(); }
  if (c.id || c.pins) { const id = state.id; if (id === pinned) return; pinned = id; const p = id ? await pinsOf(id).catch(() => none) : none; if (state.id === id) G.setPins(p); }
}
function tapped(hit) { if (!hit) return; setPlace({ name: S.custom, ...hit }); if (state.panel === 'place') open('place', String(Date.now())); }
pages.place = async () => ({
  title: S.pinPlace, html: `<h2>${S.placeTitle}</h2><p>Pick a city, or tap land on the globe. The flag follows the piece of crust under the place back through time. That crust may have been under the sea.</p>${place.crustFrom < C.MAP_LIMIT ? `<p><b>${esc(place.name)}</b>: ${S.noCrust(place.name, place.crustFrom)}</p>` : `<p><b>${esc(place.name)}</b></p>`}
    <ul class="list">${places.places.map((p, i) => `<li><button data-city="${i}"><span>${esc(p.name)}</span>${p.name === place.name ? '<small>pinned</small>' : ''}</button></li>`).join('')}</ul>${how('A model of moving plates gives each piece of crust a path. We read the path of the piece under this place. Older positions are less certain.', ['merdith-2021', 'wikipedia-coords'])}`,
  after(b) { b.addEventListener('click', pick); }, leave() { $('#panelBody').removeEventListener('click', pick); }
});
function pick(e) { const b = e.target.closest('[data-city]'); if (b) { setPlace(places.places[b.dataset.city]); open('place', String(b.dataset.city)); } }
pages.chart = async id => { const c = V.CHARTS.find(q => q.id === id) || V.CHARTS[0], x = V.CHART_TEXT[c.id]; let un; return { title: c.name, html: `<h2>${c.name}</h2><p class="small">${x.unit}</p><canvas class="bigchart" role="img" aria-label="${c.name}"></canvas><p class="lead" id="chartNow"></p>${x.text.map(t => `<p>${esc(t)}</p>`).join('')}${how(x.how, x.src)}`, after(b) { const d = () => { V.bigChart($('.bigchart', b), c.id); $('#chartNow').textContent = `${age(state.t)}: ${c.now(state.t)}`; }; d(); un = subscribe(k => { if (k.t || k.straight) requestAnimationFrame(d); }); }, leave() { un?.(); } }; };
/** Mini globe, climate and neighbours for one species. */
export async function worldOf(d) {
  const p = await pinsOf(d.id), living = d.status === 'living', t = living ? 0 : midAge(d) ?? 0, here = G.sitesAt(p.sites, t); let near = [];
  if (!living && here.length && !d.flagged) { const now = here.filter(s => s.max >= t && s.min <= t); near = await neighbours(t, G.middle((now.length ? now : here).map(s => placeAt(G.plates(), s.plate, t, s.lon, s.lat))), d.id); }
  const show = !d.flagged && t <= C.MAP_LIMIT && (living ? p.regions.length : here.length), pins = living ? { sites: [], regions: p.regions } : { sites: p.sites, regions: [] };
  const words = living ? '' : `<p class="small">${age(t)}</p><dl><dt>Temperature</dt><dd>${esc(V.tempWords(t) || V.oldClimate(t))}</dd><dt>Day length</dt><dd>${esc(V.dayText(V.dayAt(t)))}</dd></dl>`;
  return { t, near, html: `<h3>${S.where}</h3>${show ? `<button class="mini" data-act="globe" aria-label="${S.openGlobe}"><canvas></canvas></button><p class="small" style="text-align:center">${living ? `${S.livesHere}: ${esc(p.regions.map(r => r[2]).join(', '))}` : S.sitesHere}</p>` : `<p class="small">${S.noPlace}.</p>`}`,
    world: d.flagged || living ? '' : `<h3>${S.world}</h3>${words}${here.length ? `<h3>${S.neighbours}</h3>${near.length ? `<ul class="list">${near.map(i => `<li><button data-go="card:${i}">${ico(i)}<span>${esc(label(m.src[m.index.get(i)]))}</span></button></li>`).join('')}</ul>` : `<p class="small">${S.noNeighbours}</p>`}` : ''}`,
    after(b) { const c = $('.mini canvas', b); if (c) G.cardGlobe(c, t, pins.sites, pins.regions); } };
}
extra.push(async d => { const w = await worldOf(d); return { at: 'where', html: w.html + w.world, after: w.after }; });
