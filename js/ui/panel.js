// The side panel (a sheet on phones). Pages register here; the address bar can reopen any of them.
import { $, esc } from '../dom.js';
import { S } from '../strings.js';
import { state, set } from '../state.js';
import { svg } from './slider.js';
export const pages = {};                                        // name -> async (arg, body) => ({ title, html, after? })
export const ln = p => `<svg class="ln" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
let turn = 0, shown = '', leave = null; const trail = [];
/** Opens a page. extra = other state to change in the same step. */
export function open(panel, arg = null, extra = {}) {
  if (state.panel && (state.panel !== panel || state.arg !== arg)) { trail.push([state.panel, state.arg, state.id]); if (trail.length > 30) trail.shift(); }
  set({ panel, arg, ...extra });
}
export function back() { const p = trail.pop(); if (p) set({ panel: p[0], arg: p[1], id: p[2] }); else set({ panel: null, arg: null }); }
export function shut() { trail.length = 0; set({ panel: null, arg: null, id: null }); }
export function initPanel() {
  $('#panelBack').innerHTML = ln('<path d="M15 5l-7 7 7 7"/>'); $('#panelBack').setAttribute('aria-label', S.back); $('#panelBack').onclick = back;
  $('#panelClose').innerHTML = ln('<path d="M6 6l12 12M18 6L6 18"/>'); $('#panelClose').setAttribute('aria-label', S.close); $('#panelClose').onclick = shut;
  $('#panelBody').addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (!b) return; const [p, ...a] = b.dataset.go.split(':'); if (p === 'card') open('card', null, { id: a[0] }); else open(p, a.join(':') || null); });
}
export async function showPanel(fallback) {
  const name = state.panel || fallback, el = $('#panel'), body = $('#panelBody'); el.hidden = !name; $('#panelBack').style.visibility = trail.length ? '' : 'hidden'; $('#panelClose').style.visibility = state.panel ? '' : 'hidden';
  const key = name + '|' + (state.arg ?? '') + '|' + (name === 'card' ? state.id : ''); if (key === shown) return; shown = key; const my = ++turn; if (leave) { leave(); leave = null; }
  if (!name) { body.textContent = ''; return; }
  const slow = setTimeout(() => { if (my === turn) body.innerHTML = `<p class="small">${S.loading}</p>`; }, 120);
  try {
    const p = await pages[name](state.arg); if (my !== turn) return; clearTimeout(slow);
    $('#panelTitle').textContent = p.title || ''; body.innerHTML = p.html; body.scrollTop = 0; el.classList.toggle('low', !!p.low); leave = p.leave || null; if (p.after) p.after(body); if (state.panel) body.focus({ preventScroll: true });
  } catch (err) {
    clearTimeout(slow); if (my !== turn) return; console.error(err); shown = ''; body.innerHTML = `<p>${esc(S.failed)}</p><button id="again">${S.retry}</button>`; $('#again').onclick = () => showPanel(fallback);
  }
}
export function refresh() { shown = ''; }
export { svg };
