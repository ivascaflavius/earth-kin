// One shared state and one subscribe function. Everything on screen follows from here.
export const state = {
  t: 0, id: null, focus: 'life', view: 'tree', lost: true, straight: false,
  place: 'Timișoara', panel: null, arg: null, playing: false, pace: 1, marks: null, quality: 'high'
};
const subs = new Set();
export function subscribe(fn) { subs.add(fn); return () => subs.delete(fn); }
export function set(patch) {
  const changed = {}; let any = false;
  for (const k in patch) if (state[k] !== patch[k]) { state[k] = patch[k]; changed[k] = any = true; }
  if (any) for (const fn of subs) fn(changed);
}
// One animation loop for the whole app. It runs only while something needs drawing.
const views = new Set(); let raf = 0, last = 0; export const perf = { work: 0, dt: 0, on: null };
export function addView(fn) { views.add(fn); return () => views.delete(fn); }   // fn(now, dt) returns true to be called again
export function wake() { if (!raf && !document.hidden) raf = requestAnimationFrame(tick); }
function tick(now) {
  raf = 0; const dt = last && now - last < 250 ? now - last : 16; last = now;
  const a = performance.now(); let more = false;
  for (const fn of views) if (fn(now, dt)) more = true;
  perf.work = performance.now() - a; perf.dt = dt; if (perf.on) perf.on(now);
  if (more) wake(); else last = 0;
}
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => {
  if (document.hidden) { cancelAnimationFrame(raf); raf = 0; last = 0; set({ playing: false }); } else wake();
});
