// The whole tree as a nested HTML list, for screen readers and for anyone who prefers reading.
import { S, age, between } from '../strings.js';
import { esc } from '../dom.js';
import { label, undated } from '../tree/model.js';
import { pages } from './panel.js';
import { ico, lived } from './card.js';
let m; export function initList(model) { m = model; }
const when = d => !d.split ? '' : undated(d) ? '' : d.split.mean ? `, split about ${age(d.split.mean)}` : `, split ${between(d.split.lo, d.split.hi)}`;
function item(i, deep) {
  const d = m.src[i];
  if (d.tip) return `<li><button class="leaf" data-go="card:${d.id}">${ico(d.id)}<span>${esc(label(d))}${m.star[i] ? ' ★' : ''}<br><small>${d.status === 'living' ? 'Living' : esc(lived(d))}</small></span></button></li>`;
  return `<li><details${deep < 2 ? ' open' : ''}><summary>${esc(label(d))} <small>${m.tips[i]} species${esc(when(d))}</small></summary><ul>${m.kids[i].map(k => item(k, deep + 1)).join('')}</ul></details></li>`;
}
pages.list = async () => ({ title: S.list, html: `<h2>${S.list}</h2><p class="small">Every branch and species, nested by who is related to whom. The numbers count species in this tree only.</p><div class="row"><button id="allOpen">Open all</button><button id="allShut">Close all</button></div><ul class="nest">${item(m.root, 0)}</ul>`,
  after(b) { const all = v => b.querySelectorAll('.nest details').forEach(d => { d.open = v; }); b.querySelector('#allOpen').onclick = () => all(true); b.querySelector('#allShut').onclick = () => all(false); } });
