// Cards for species and for branches.
import { C } from '../config.js';
import { S, age, between, span } from '../strings.js';
import { state } from '../state.js';
import { esc, ital, cap, load } from '../dom.js';
import { makeAxis, toX, allPeriods } from '../time.js';
import { label, undated, midAge, within } from '../tree/model.js';
import { ln } from './panel.js';
let m, cards, pics, sils, sources, notes; export const extra = [];               // later parts of the card: fn(node, model) -> { at, html, after }
export function initCards(model, d) { m = model; ({ cards, pics, sils, sources, notes } = d); }
export const node = i => m.src[m.index.get(i)];
export const iconUrl = i => sils[i] ? `--u:url("${new URL('data/' + sils[i].file, document.baseURI)}")` : '';
export const ico = i => sils[i] ? `<i class="ico" style='${iconUrl(i)}'></i>` : '<i class="ico" style="background:none"></i>';
export const speciesButton = (i, note = '') => { const d = node(i); return `<li><button data-go="${d.tip ? 'card' : 'branch'}:${i}">${d.tip ? ico(i) : ''}<span>${esc(label(d))}</span>${note ? `<small>${note}</small>` : ''}</button></li>`; };
export const licName = l => /zero|publicdomain/.test(l) ? 'public domain' : /by-sa\/([\d.]+)/.test(l) ? 'CC BY-SA ' + l.match(/by-sa\/([\d.]+)/)[1] : /by\/([\d.]+)/.test(l) ? 'CC BY ' + l.match(/by\/([\d.]+)/)[1] : l;
export function credit(i) { const s = sils[i]; if (!s) return ''; const who = s.attribution || s.contributor; return `<a href="${esc(s.page)}" target="_blank" rel="noopener">${esc(S.outlineBy(who, licName(s.licence)))}</a>`; }
export function sourceLine(k) { const s = sources.find(x => x.id === k); return s ? `<li>${esc(s.cite)} <a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.url.replace(/^https?:\/\/(www\.)?/, '').slice(0, 44))}</a> <span class="small">Read ${esc(s.read)}${s.licence ? ', ' + esc(s.licence) : ''}</span></li>` : ''; }
export const sourceList = ks => `<ul class="small">${[...new Set(ks)].map(sourceLine).join('')}</ul>`;
export function confidence(n, why) {
  if (!n) return ''; const bars = [1, 2, 3, 4].map(i => `<rect x="${(i - 1) * 6}" y="${(i - 1) * 2.4}" width="4" height="${12 - (i - 1) * 2.4}" fill="${i <= 5 - n ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width=".8"/>`).join('');
  return `<span class="conf"><svg viewBox="-.5 -.5 24 13" aria-hidden="true">${bars}</svg>${S.conf[n][0]}: ${esc(why || S.conf[n][1])}</span>`;
}
export const how = (text, ks) => `<details><summary>${S.how}</summary><p>${ital(text)}</p>${ks ? sourceList(ks) : ''}</details>`;
const ax = makeAxis(), pc = t => (100 * toX(ax, t)).toFixed(2);
export function rangeBar(d) {
  const bg = allPeriods().map(p => `<i style="width:${(pc(p.end) - pc(p.start)).toFixed(2)}%;background:${p.colour}"></i>`).join(''); let b = '';
  if (d.first && !d.flagged) { const a = +pc(d.first[1]), z = +pc(d.last[0]), o = +pc(d.first[0]), e = +pc(d.last[1]); b = `<em style="left:${o}%;width:${Math.max(0, e - o)}%"></em><b style="left:${Math.min(a, z)}%;width:${Math.max(0, z - a)}%"></b>`; }
  return `<div class="bar" aria-hidden="true"><div class="bg">${bg}</div>${b}</div>`;
}
export function lived(d) {
  if (d.flagged || !d.first) { const w = d.first ? S.uncertain : S.noRecord; return d.status === 'living' ? `${S.status.living}; ${w}` : cap(w); }
  const a = d.first, z = d.last; const from = a[0] === a[1] ? age(a[0]) : between(a[0], a[1]);
  if (d.status === 'living') return `First known ${from}; alive today`;
  const flat = a[0] === z[0] && a[1] === z[1]; if (flat) return cap(`some time ${between(a[0], a[1]).replace(/^about/, 'about')}`);
  return `First known ${from}, last known ${z[0] === z[1] ? (z[0] < .001 ? age(z[0]) : age(z[0])) : between(z[0], z[1])}`;
}
export function figure(i, big) {
  const d = node(i), p = pics.items[i], s = sils[i], c = cards[i]; if (!p) return `<p class="small">${S.noPicture}</p>`;
  const what = p.review === 'redraw' || s.match === 'relative' ? S.relative : s.match === 'same genus' ? S.sameGenus(s.title) : ''; const cap = [what && what + '.', d.status === 'living' ? '' : S.slab(c.fossils)].filter(Boolean).join(' ');
  return `<figure${big ? ' class="big"' : ''}><img src="data/${p.file}" width="${p.w}" height="${p.h}" loading="lazy" decoding="async" alt="${esc(label(d))}, ${p.style === 'stone' ? 'shown as a sandstone slab' : 'drawn as an engraving'}">${cap ? `<figcaption>${esc(cap)}</figcaption>` : ''}</figure>`;
}
const PARTIAL = new Set(['octopus', 'cat', 'house-mouse', 'red-kangaroo', 'sago-cycad', 'fly-agaric', 'anomalocaris', 'morganucodon', 'dictyostelium']);  // the sourced size is not that of the outline
export function sizeBlock(i) {
  const c = cards[i], s = sils[i], p = pics.items[i]; if (!c.size) return `<p class="small">${S.sizeUnknown}</p>`; let pic = '';
  if (c.metres >= .03 && s && p && !PARTIAL.has(i)) {
    const r = p.w / p.h, tall = /tall|shoulder|high/.test(c.size) || (r < 1 && !/wingspan|across/.test(c.size)), h = tall ? c.metres : c.metres / r, w = h * r, hand = c.metres < .6, ref = hand ? .18 : 1.7, rw = hand ? .1 : 1.38;
    const k = Math.min(112 / Math.max(h, ref), 300 / (w + rw)); if (ref * k > 5) pic = `<div class="scale" role="img" aria-label="${esc(c.size)}, next to ${hand ? S.hand : S.person}"><i class="it" style='${iconUrl(i)};width:${(w * k).toFixed(1)}px;height:${(h * k).toFixed(1)}px'></i><i style='${hand ? `--u:url("${HAND}")` : iconUrl('human')};width:${(rw * k).toFixed(1)}px;height:${(ref * k).toFixed(1)}px'></i></div><p class="small">${hand ? S.hand : S.person}</p>`;
  }
  return `<p>${esc(cap(c.size))}</p>${pic}`;
}
const HAND = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 180"><path d="M32 178V140C18 124 8 106 3 92c-3-9 7-14 13-6l14 20V32c0-11 14-11 14 0v46h3V12c0-12 15-12 15 0v66h3V20c0-11 14-11 14 0v62h3V44c0-10 13-10 13 0v66c0 14-6 24-13 32v36z"/></svg>').replace(/'/g, '%27');
function howText(d) {
  if (d.flagged) return 'The oldest fossils listed under this name are doubtful, and no paper we could read settles the date. So we give none.';
  if (!d.first) return 'We found no dated fossil of this species in the sources we read. That does not mean that none exists.';
  if (d.checked) return 'Its first date comes from a published study, listed below, that dated the rock its fossils lay in. Later finds can make it older.';
  return 'These dates come from the Paleobiology Database, where scientists list fossils and the age of the rock they lay in. We have not checked them against a separate paper.';
}
export const wikiLine = w => w ? `<li>Text based on the Wikipedia article <a href="https://en.wikipedia.org/w/index.php?oldid=${w.rev}" target="_blank" rel="noopener">${esc(w.title)}</a>, CC BY-SA 4.0, shortened and rewritten.</li>` : '';
export async function cardPage() {
  const d = node(state.id), i = d.id, c = cards[i], ex = (await Promise.all(extra.map(f => f(d, m)))).filter(Boolean), at = k => ex.filter(e => e.at === k).map(e => e.html).join('');
  const oldest = d.first && !d.flagged; let chip = '';
  if (d.status === 'living') chip = !d.first ? `<p class="small">${S.noRecord}.</p>` : `<button class="chip" id="chip">${S.chip} · ${d.flagged ? S.uncertain : S.chipOld(d.first[0] === d.first[1] ? age(d.first[0]) : between(...d.first))}</button>`;
  const rel = []; let q = m.index.get(i); const seen = new Set([q]);
  while (rel.length < 4 && m.parent[q] >= 0) { q = m.parent[q]; const more = m.order.filter(t => m.src[t].tip && !seen.has(t) && within(m, t, q)).sort((a, b) => m.depth[a] - m.depth[b]); for (const t of more) { seen.add(t); if (rel.length < 4) rel.push(m.src[t].id); } }
  const ranks = Object.entries(c.ranks || {}).map(([k, v]) => `<dt>${S.rank[k] || cap(k)}</dt><dd>${k === 'genus' ? `<i>${esc(v)}</i>` : esc(v)}</dd>`).join('');
  return {
    title: S.status[d.status], after: b => ex.forEach(e => e.after && e.after(b)),
    html: `${figure(i)}<h2>${esc(label(d))}</h2><p class="sci">${esc(d.name)}</p><p class="lead">${ital(c.why)}</p>
      <div class="row"><button class="main" data-act="take">${S.take}</button>${at('top')}</div>
      <h3>${S.lived}</h3>${rangeBar(d)}<p>${esc(lived(d))}.</p>${oldest && !d.checked ? `<p class="small">${cap(S.fossilDb)}.</p>` : ''}${d.first && d.rangeOf && d.rangeOf !== d.name ? `<p class="small">${ital(S.rangeGenus('*' + d.rangeOf + '*'))}</p>` : ''}${confidence(d.conf)}${chip ? `<p>${chip}</p>` : ''}
      <h3>${S.size}</h3>${sizeBlock(i)}<p>${ital(c.story)}</p>${at('where')}${at('world')}
      <h3>${S.kin}</h3><ul class="list">${rel.map(r => speciesButton(r)).join('')}</ul>
      <div class="row"><button data-act="path">${S.show}</button>${at('do')}</div>
      ${ranks ? `<details><summary>${S.ranks}</summary><dl>${ranks}</dl></details>` : ''}
      ${how(howText(d))}<details><summary>${S.sources}</summary><ul class="small">${d.src.map(sourceLine).join('')}${wikiLine(c.wiki)}${c.fossils ? '' : ''}</ul><p class="small">${S.credit}: ${credit(i) || S.noPicture}</p></details>`
  };
}
export async function branchPage(i) {
  const d = node(i), k = m.index.get(i), n = notes.branches[i], s = d.split, p = m.parent[k]; let when;
  if (!s) when = S.noSplit; else if (undated(d)) when = S.undated(s.lo, s.hi); else when = s.mean ? `${S.splitIn} that lived about ${age(s.mean)}.` : `${S.splitIn} that lived ${between(s.lo, s.hi)}.`;
  if (s && !undated(d) && m.kids[k].some(c => m.src[c].tip && m.src[c].status !== 'living')) when = when.replace(S.splitIn, S.split.replace('split', 'share an ancestor'));
  return {
    title: S.branch, html: `<h2>${esc(label(d))}</h2>${d.name && d.name !== d.common ? `<p class="sci">${esc(d.name)}</p>` : ''}<p class="lead">${S.holds(m.tips[k], m.living[k])}</p>
      <div class="row"><button class="main" data-act="focus" data-id="${i}">${S.show}</button></div>
      <h3>When it split</h3><p>${esc(when)}</p>${s && !undated(d) ? `<p class="small">${S.range95}: ${esc(between(s.lo, s.hi))}. ${s.mean ? '' : S.midpoint}</p>` : ''}${confidence(d.conf, n && n.debate)}
      ${n ? n.text.map(t => `<p>${ital(t)}</p>`).join('') : ''}
      <h3>${S.inside}</h3><ul class="list">${m.kids[k].map(c => speciesButton(m.src[c].id, m.src[c].tip ? '' : m.tips[c])).join('')}</ul>
      ${p >= 0 ? `<h3>${S.partOf}</h3><ul class="list">${speciesButton(m.src[p].id, m.tips[p])}</ul>` : ''}
      ${how(s ? undated(d) ? 'No study we could read dates this split. The limits come from the dated splits and fossils around it.' : 'Researchers count the differences in DNA between living species and use dated fossils to turn them into time. Different methods give different ages, so read this as a range.' : 'We looked for a study with a date and found none we could read.')}
      <details><summary>${S.sources}</summary>${sourceList([...(d.src || []), ...(n ? n.src : [])])}</details>`
  };
}
export async function groupPage(i) {
  const g = notes.groups[i];
  return { title: S.group, html: `<h2>${esc(g.name)}</h2>${g.text.map((t, n) => `<p${n ? '' : ' class="lead"'}>${ital(t)}</p>`).join('')}<h3>Branches involved</h3><ul class="list">${g.nodes.map(n => speciesButton(n)).join('')}</ul><details><summary>${S.sources}</summary>${sourceList(g.src)}</details>` };
}
export { midAge, span, load, ln, C };
