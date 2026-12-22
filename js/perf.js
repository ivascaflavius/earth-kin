// Quality levels (always on) and the ?perf=1 overlay with its 20-second test.
import { C } from './config.js';
import { state, set, perf } from './state.js';
import { pixels, resize } from './canvas.js';
const levels = ['high', 'medium', 'low']; let slow = 0, calmFrom = 0, raised = false, rec = null, box = null, shown = 0, sum = 0, worst = 0, n = 0, dts = 0;
const target = () => matchMedia('(pointer: coarse)').matches ? C.FRAME_TARGET.touch : C.FRAME_TARGET.wide;
function change(d) { const q = levels[Math.max(0, Math.min(2, levels.indexOf(state.quality) + d))]; if (q !== state.quality) { set({ quality: q }); resize(); } slow = 0; calmFrom = performance.now(); }
export function initPerf(show) {
  perf.on = now => {
    const w = perf.work, limit = target();
    if (w > limit) { if (++slow >= C.SLOW_FRAMES) change(1); calmFrom = now; } else { slow = Math.max(0, slow - 1); if (state.quality !== 'high' && !raised && now - calmFrom > C.CALM_MS) { raised = true; change(-1); } }
    if (rec) { rec.work.push(w); rec.dt.push(perf.dt); }
    if (box) { sum += w; worst = Math.max(worst, w); n++; dts += perf.dt; if (now - shown > 500) { box.firstChild.data = `${(1000 * n / dts).toFixed(0)} frames/s\nwork ${(sum / n).toFixed(1)} ms, worst ${worst.toFixed(1)}\n${(pixels.total / 1e6).toFixed(2)} M pixels, scale ${pixels.scale.toFixed(2)}\nquality ${state.quality}`; shown = now; sum = worst = n = dts = 0; } }
  };
  if (!show) return; box = document.createElement('div'); box.id = 'perf'; box.append('move time to measure'); const b = document.createElement('button'); b.textContent = '20-second test'; const out = document.createElement('div'); out.style.whiteSpace = 'pre-wrap'; box.append(b, out); document.body.append(box);
  b.onclick = () => run(out);
}
/** A fixed drag: four sweeps over all of time in 20 seconds. */
export function run(out, seconds = 20) {
  return new Promise(done => {
    rec = { work: [], dt: [] }; const t0 = performance.now();
    (function move(now) {
      const p = Math.max(0, now - t0) / 1000 / seconds; if (p >= 1) return end(); const x = .5 - .5 * Math.cos(p * Math.PI * 8);
      set({ t: C.STRETCH * Math.sinh(x * Math.asinh(C.OLDEST / C.STRETCH)), playing: false }); requestAnimationFrame(move);
    })(t0);
    function end() {
      const s = [...rec.work].sort((a, b) => a - b), avg = s.reduce((a, b) => a + b, 0) / s.length, late = rec.dt.filter(d => d > 25).length;
      const text = `Earth Kin 20-second test\n${innerWidth} x ${innerHeight}, scale ${pixels.scale.toFixed(2)}, ${(pixels.total / 1e6).toFixed(2)} M pixels, quality ${state.quality}\n${s.length} frames, ${(s.length / seconds).toFixed(0)} per second\nwork: average ${avg.toFixed(2)} ms, 95% under ${s[Math.floor(s.length * .95)].toFixed(2)} ms, worst ${s.at(-1).toFixed(2)} ms\nframes later than 25 ms: ${late}\ntarget: ${target()} ms ${s[Math.floor(s.length * .95)] <= target() ? 'met' : 'MISSED'}`;
      rec = null; if (out) { out.textContent = text; const c = document.createElement('button'); c.textContent = 'Copy result'; c.onclick = () => navigator.clipboard?.writeText(text); out.append(c); } done(text);
    }
  });
}
