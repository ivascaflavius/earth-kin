// Star pages and great transitions.
import { S, age } from '../strings.js';
import { set, state } from '../state.js';
import { $, esc, ital, load } from '../dom.js';
import { label } from '../tree/model.js';
import { pages, ln } from './panel.js';
import { confidence, sourceList, speciesButton, sizeBlock, node, extra, wikiLine, ico, rangeBar, lived, credit } from './card.js';
import { limb, neck, nose } from './diagrams.js';
let m, stars, trans, cards, pics, draws;
export async function initDeep(model, c) { m = model; cards = c; [stars, trans, pics, draws] = await Promise.all(['stars.json', 'transitions.json', 'pictures.json', 'drawings.json'].map(load)); }
const inTrans = i => trans.items.map(t => [t, t.steps.findIndex(s => s.id === i)]).find(q => q[1] >= 0);
extra.push(d => { const q = inTrans(d.id), s = stars.items[d.id]; return s || q ? { at: 'top', html: `<div class="row">${s ? `<button class="main" data-go="star:${d.id}">★ Full story</button>` : ''}${q ? `<button data-go="transition:${q[0].id}:${q[1] + 1}">${esc(q[0].title)}</button>` : ''}</div>` } : null; });
pages.stars = async () => ({ title: 'Full stories', html: `<h2>Full stories</h2><ul class="list">${Object.keys(stars.items).map(i => `<li><button data-go="star:${i}">${ico(i)}<span>${esc(label(node(i)))}<br><small>${esc(stars.items[i].line)}</small></span></button></li>`).join('')}</ul>` });
pages.star = async i => {
  const d = stars.items[i]; if (!d) return pages.stars(); const n = node(i), c = cards[i], p = pics.items[i], q = inTrans(i), dr = draws.items[i];
  return { title: '★ ' + label(n), html: `<h2>${esc(label(n))}</h2><p class="lead">${ital(d.line)}</p>
    <figure class="big"><div class="labelled" style="aspect-ratio:${p.w}/${p.h}"><img src="data/${p.file}" width="${p.w}" height="${p.h}" alt="${esc(label(n))}, shown as a sandstone slab">${d.f.map((f, k) => `<button class="pin" style="left:${f.x * 100}%;top:${f.y * 100}%" data-f="${k}" aria-label="${esc(f.title)}">${k + 1}</button>`).join('')}</div><figcaption>Our illustration, not a photograph of the fossil. ${credit(i)} Inner lines drawn by us: <a href="${esc(dr.url)}" target="_blank" rel="noopener">${esc(dr.after)}</a>.</figcaption></figure>
    <ol class="feats">${d.f.map((f, k) => `<li id="feat${k}"><b>${esc(f.title)}</b><p>${esc(f.did)}</p><p class="small">How we know: ${esc(f.how)}</p></li>`).join('')}</ol>
    ${d.s.map(([h, t]) => `<h3>${esc(h)}</h3><p>${ital(t)}</p>`).join('')}<h3>Size</h3>${sizeBlock(i)}<h3>When</h3>${rangeBar(n)}<p>${esc(lived(n))}</p>
    <h3>Its world</h3><p>${ital(d.world)}</p><div class="row"><button class="main" data-act="take" data-id="${i}">${S.take}</button></div>${d.near.length ? `<ul class="list">${d.near.map(x => speciesButton(x)).join('')}</ul>` : ''}
    <h3>How it was found</h3><p>${ital(d.found)}</p>${d.links.length ? `<ul class="small">${d.links.map(([t, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('')}</ul>` : ''}
    <h3>What people got wrong</h3><p>${ital(d.wrong)}</p><h3>Its place in the tree</h3><p>${ital(d.place)}</p><div class="row"><button data-go="card:${i}">Short card</button>${q ? `<button data-go="transition:${q[0].id}:${q[1] + 1}">${esc(q[0].title)}</button>` : ''}</div>
    <h3>${S.sources}</h3><ul class="small">${wikiLine(c.wiki)}</ul>${sourceList(d.src)}`,
    after(b) { set({ marks: { paths: [i] } }); b.querySelectorAll('.pin').forEach(x => { x.onclick = () => { const li = $('#feat' + x.dataset.f, b); b.querySelectorAll('.on').forEach(e => e.classList.remove('on')); li.classList.add('on'); x.classList.add('on'); li.scrollIntoView({ block: 'nearest' }); }; }); }, leave() { set({ marks: null }); } };
};
// ---- transitions ----
pages.transitions = async () => ({ title: 'Great transitions', html: `<h2>Great transitions</h2><ul class="list">${trans.items.map(t => `<li><button data-go="transition:${t.id}:1"><span>${esc(t.title)}<br><small>${t.steps.map(s => esc(label(node(s.id)))).join(', ')}</small></span></button></li>`).join('')}</ul><p>${esc(trans.line)}</p>` });
const mid = d => d.status === 'living' ? 0 : (d.first[0] + d.first[1] + d.last[0] + d.last[1]) / 4;
const gap = (a, b) => { const g = Math.abs(mid(node(a)) - mid(node(b))); return g < 4 ? 'These two are about the same age.' : `About ${+g.toPrecision(g < 10 ? 1 : 2)} million years lie between the two. We show nothing in that gap.`; };
pages.transition = async arg => {
  const [id, n] = (arg || '').split(':'), t = trans.items.find(q => q.id === id) || trans.items[0], i = Math.max(0, Math.min(t.steps.length - 1, (parseInt(n) || 1) - 1)), s = t.steps[i], d = node(s.id), whale = t.id === 'whales', nm = label(d);
  const a = s.limb || s.leg, dia = `<figure class="dia"><figcaption>${s.hind ? 'Hind limb' : t.parts[0]} of ${esc(nm)}</figcaption>${limb(a, t.parts[0] + ' of ' + nm + ', simplified')}</figure><figure class="dia"><figcaption>${t.parts[1]}: ${esc(whale ? s.noseNote : s.neck === 'joined' ? 'head joined to the shoulder' : 'head moves on its own')}</figcaption>${whale ? nose(s.nose, 'Position of the nostrils in ' + nm) : neck(s.neck, 'Head and shoulder of ' + nm)}</figure>`;
  return { title: t.title, low: true, html: `<h2>${esc(t.title)}</h2><p>${esc(trans.line)}</p><div class="steps" role="group" aria-label="Steps">${t.steps.map((q, k) => `<button data-go="transition:${t.id}:${k + 1}" aria-pressed="${k === i}" aria-label="${esc(label(node(q.id)))}">${ico(q.id)}<small>${esc(label(node(q.id)))}</small></button>`).join('')}</div>
    <h3>${esc(nm)}</h3><p class="small">${esc(lived(d))}</p><p class="lead">${ital(s.text)}</p>${dia}<p class="legend">${t.legend.map(([c, w]) => `<span><i class="${c}"></i>${esc(w)}</span>`).join('')}</p><p class="small">Simplified. The same colour marks the same bone in every step. ${ital(t.figure[0])}: <a href="${esc(t.figure[1])}" target="_blank" rel="noopener">source</a>.</p>
    ${i ? `<p class="small">${gap(t.steps[i - 1].id, s.id)}</p>` : ''}
    <div class="row"><button data-go="transition:${t.id}:${i}" ${i ? '' : 'disabled'}>${S.back}</button><button class="main" data-go="${i === t.steps.length - 1 ? 'transitions' : `transition:${t.id}:${i + 2}`}">${i === t.steps.length - 1 ? S.done : S.next}</button><button data-go="${stars.items[s.id] ? 'star' : 'card'}:${s.id}">${stars.items[s.id] ? '★ Full story' : 'Card'}</button></div>
    <h3>On the side</h3><p>${ital(t.side)}</p>${t.sideId ? `<ul class="list">${speciesButton(t.sideId)}</ul>` : ''}${confidence(2, 'the pattern is clear, the exact order of branches is still studied')}<details><summary>${S.sources}</summary><ul class="small">${wikiLine(cards[s.id].wiki)}</ul>${sourceList([...s.src, ...t.sideSrc])}</details>`,
    after() { set({ playing: false, t: mid(d), focus: whale ? 'whales-indohyus' : 'tetrapodomorpha', view: 'tree', marks: { paths: t.steps.map(q => q.id), short: true } }); }, leave() { set({ marks: null }); } };
};
