// Simplified bone diagrams. One tone for one bone, in every species. All drawn here from the patterns named on the page.
const b = (c, ...p) => p.map(([x1, y1, x2, y2, w]) => `<line class="b ${c}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-width="${w}"/>`).join('');
const rays = (n, x0, x1, y, h, len) => [...Array(n)].map((_, i) => { const u = i / (n - 1), s = u < .5 ? -1 : 1, v = Math.abs(u - .5) * 2, x = x0 + (x1 - x0) * (1 - v); return `<path class="ray" d="M${x.toFixed(1)} ${(y + s * h * (.35 + .65 * v)).toFixed(1)}q${(len * .5).toFixed(1)} ${(s * 6).toFixed(1)} ${(len * (1 - .35 * v)).toFixed(1)} ${(s * 24 * v).toFixed(1)}"/>`; }).join('');
function digits(n, x, y, gap, len, seg, w, fan = 5) {                              // n toes side by side, each of `seg` bones
  let o = ''; for (let i = 0; i < n; i++) { const c = i - (n - 1) / 2, l = len * (1 - .09 * Math.abs(c)), k = l / seg; for (let j = 0; j < seg; j++) o += b('di', [x + j * k + 3, y + c * gap + c * fan * j / seg * 2, x + (j + 1) * k - 3, y + c * gap + c * fan * (j + .8) / seg * 2, w]); } return o;
}
const LIMB = {
  eus: b('up', [22, 65, 56, 63, 17]) + b('lo', [72, 50, 108, 42, 11], [72, 72, 98, 76, 11]) + b('wr', [112, 66, 130, 62, 8], [112, 82, 126, 86, 8], [140, 62, 150, 60, 6]) + rays(17, 96, 160, 64, 26, 120),
  tik: b('up', [22, 65, 64, 63, 19]) + b('lo', [82, 47, 130, 41, 13], [82, 74, 110, 78, 13]) + b('wr', [124, 62, 142, 58, 9], [126, 82, 138, 83, 13], [156, 56, 164, 54, 7], [154, 70, 164, 69, 7], [154, 84, 163, 85, 7], [153, 97, 161, 100, 7], [177, 54, 184, 52, 6], [177, 69, 186, 69, 6], [175, 86, 183, 88, 6]) + rays(15, 120, 186, 68, 30, 70),
  ich: b('up', [22, 65, 72, 63, 19]) + b('lo', [90, 50, 122, 46, 16], [90, 80, 122, 84, 16]) + b('wr', [138, 48, 142, 48, 13], [138, 66, 144, 66, 15], [138, 86, 143, 87, 14], [158, 57, 160, 57, 11], [158, 76, 160, 77, 11]) + digits(7, 172, 66, 13, 84, 3, 7, 3),
  aca: b('up', [22, 65, 74, 64, 18]) + b('lo', [92, 48, 138, 44, 12], [92, 78, 122, 82, 12]) + b('wr', [148, 72, 151, 72, 10]) + digits(8, 164, 65, 12, 96, 3, 6, 3),
  axo: b('up', [22, 65, 92, 65, 13]) + b('lo', [108, 55, 160, 54, 10], [108, 76, 160, 77, 10]) + b('wr', [174, 54, 177, 54, 9], [174, 68, 177, 68, 9], [174, 82, 177, 82, 9], [189, 60, 191, 60, 8], [189, 76, 191, 76, 8]) + digits(4, 202, 67, 17, 92, 3, 7, 5)
};
const LEG = {
  ind: b('up', [22, 65, 82, 65, 12]) + b('lo', [98, 65, 164, 65, 9]) + b('wr', [178, 60, 188, 60, 11], [180, 73, 192, 73, 9]) + digits(4, 204, 66, 11, 96, 4, 5, 1),
  pak: b('up', [22, 65, 88, 65, 13]) + b('lo', [104, 65, 176, 65, 10]) + b('wr', [190, 60, 200, 60, 12], [192, 74, 204, 74, 10]) + digits(4, 216, 66, 11, 90, 4, 6, 1),
  amb: b('up', [22, 65, 78, 65, 15]) + b('lo', [96, 65, 140, 65, 11]) + b('wr', [154, 58, 164, 58, 13], [156, 74, 168, 74, 11]) + digits(4, 182, 66, 14, 128, 4, 8, 4),
  bas: b('up', [22, 65, 44, 65, 6]) + b('lo', [51, 65, 65, 65, 5]) + b('wr', [71, 65, 74, 65, 8]) + digits(3, 80, 65, 6, 20, 2, 3, 1) + '<text x="122" y="69">about 35 cm in all</text>',
  blu: '<path class="body" d="M10 40Q160 22 310 44"/><text x="22" y="76">No leg outside the body</text>'
};
const svg = (w, h, t, i) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${t}">${i}</svg>`;
export const limb = (k, t) => svg(320, 130, t, LIMB[k] || LEG[k]);
export const neck = (k, t) => svg(320, 84, t, `<path class="body" d="M14 52Q40 20 118 22L128 30V66Q60 72 14 52Z"/><circle class="eye" cx="70" cy="36" r="5"/><path class="body" d="M${k === 'joined' ? 134 : 176} 14Q${k === 'joined' ? 160 : 202} 44 ${k === 'joined' ? 138 : 180} 76"/><path class="body" d="M${k === 'joined' ? 160 : 202} 20H308M${k === 'joined' ? 160 : 202} 70H308"/>` + (k === 'joined' ? '<path class="join" d="M122 24L138 18M126 34L146 32M128 46L149 46"/>' : `<path class="join gap" d="M134 46H172"/>`));
export const nose = (f, t) => { const x = 14 + 230 * (f ?? 0), y = f == null ? 0 : 52 - 34 * Math.sin(Math.min(1, f * 1.15) * Math.PI / 2); return svg(320, 84, t, '<path class="body" d="M14 56Q30 46 90 42Q170 34 214 18Q270 8 296 34Q304 58 270 66Q160 74 40 68Q18 66 14 56Z"/><circle class="eye" cx="226" cy="42" r="5"/>' + (f == null ? '<text x="16" y="34">?</text>' : `<circle class="nose" cx="${x.toFixed(1)}" cy="${(f < .1 ? 52 : f < .5 ? 39.5 : 27).toFixed(1)}" r="6.5"/>`)); };
