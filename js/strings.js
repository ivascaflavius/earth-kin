// All interface text, in one place so that a translation can follow. Stories and events live in data/.
const dec = (n, d) => n.toLocaleString('en', { maximumFractionDigits: d, minimumFractionDigits: 0 });
/** 252 -> "252 million years", 2400 -> "2.4 billion years", 0.3 -> "300,000 years" */
export function span(t) {
  if (t >= 1000) return dec(t / 1000, 2) + ' billion years';
  if (t >= 1) return dec(t, t < 20 ? 1 : 0) + ' million years';
  if (t >= .001) return dec(+(t * 1e6).toPrecision(2), 0) + ' years';
  return dec(Math.round(t * 1e6), 0) + ' years';
}
export const age = t => t < 1e-5 ? 'Today' : span(t) + ' ago';
const short = t => t >= 1000 ? dec(t / 1000, 2) + ' billion' : t >= 1 ? dec(t, t < 20 ? 1 : 0) + ' million' : dec(+(t * 1e6).toPrecision(2), 0);
/** "between 351 and 333 million years ago" */
export function between(a, b) {
  const [o, y] = a > b ? [a, b] : [b, a]; if (Math.abs(o - y) < 1e-9) return 'about ' + age(o); if (y < 1e-5) return 'within the last ' + span(o);
  const A = span(o).split(' '), B = span(y).split(' ');
  if (span(o) === span(y)) return 'about ' + age(o);
  return A[1] === B[1] ? `between ${A[0]} and ${span(y)} ago` : `between ${span(o)} and ${span(y)} ago`;
}
export const S = {
  sans: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif', serif: 'Georgia, "Times New Roman", serif',
  name: 'Earth Kin', tagline: 'Meet your fellow earthlings, four billion years of them.',
  tick: t => t === 0 ? 'now' : t >= 1000 ? dec(t / 1000, 2) + ' bn' : t >= 1 ? dec(t, 2) + ' m' : dec(t * 1000, 0) + 'k', short,
  tabs: { tree: 'Tree', globe: 'Globe', vitals: 'Vitals' }, search: 'Search', menu: 'Explore', close: 'Close', back: 'Back', next: 'Next', done: 'Done', skip: 'Skip',
  play: 'Play', pause: 'Pause', prevEvent: 'Previous event', nextEvent: 'Next event', zoomIn: 'Zoom in', zoomOut: 'Zoom out',
  stretched: 'Stretched scale', straight: 'True scale', scaleHint: 'Switch between the stretched and the true time scale', now: 'Now',
  slider: 'Time slider', lostOn: 'Lost life shown', lostOff: 'Living only', lostHint: 'Show or hide everything that has died out', list: 'List view',
  treeLabel: n => `Tree of life with ${n} species. A list version is available with the List view button.`,
  openCard: n => 'Open ' + n, openBranch: n => 'Go to ' + n, about: 'About this branch',
  alive: (n, all) => `${n} of the ${all} species in this tree are known from this time`, aliveShort: (n, all) => `${n} of ${all} species known`,
  notYet: 'not known yet', loading: 'Loading…', failed: 'This part could not be loaded. Check your connection and try again.', retry: 'Try again',
  status: { living: 'Living', extinct: 'Extinct', 'recently extinct': 'Died out recently' },
  lived: 'Lived', since: 'since', fossilDb: 'from a fossil database', uncertain: 'first fossil uncertain', noRecord: 'No dated fossil in our data',
  rangeGenus: n => `The date is for ${n}, not for this species alone.`, oneOf: 'Dates are ranges, because fossils are dated to an interval of rock.',
  size: 'Size', sizeUnknown: 'Size: not known yet', person: 'A person, 1.7 m', hand: 'A hand, 18 cm',
  chip: 'Also known from fossils', chipOld: t => 'oldest ' + t, sitesHere: 'Fossils found here', livesHere: 'Lives here today',
  where: 'Where', noPlace: 'No places in our data yet', openGlobe: 'Open the globe', world: 'Its world', neighbours: 'Alive then, and near by', noNeighbours: 'None of our species has fossils of this age near by.',
  kin: 'Closest relatives in this tree', ranks: 'Traditional ranks', how: 'How do we know?', sources: 'Sources', credit: 'Picture', take: 'Take me there', full: 'Full story', walk: 'Walk home', compare: 'Meet your cousin', share: 'Copy link', copied: 'Copied',
  rank: { domain: 'Domain', kingdom: 'Kingdom', phylum: 'Phylum', class: 'Class', order: 'Order', family: 'Family', genus: 'Genus' },
  slab: f => 'Illustration in fossil style.' + (f ? ' Real fossils of this species: ' + f + '.' : ''), plate: 'Drawn from an outline.', relative: 'Outline of a relative', sameGenus: n => 'Outline of ' + n + ', from the same genus',
  outlineBy: (who, lic) => `Outline by ${who}, ${lic}, from PhyloPic. Changed: shaded and drawn as an engraving.`, noPicture: 'No free outline found yet',
  conf: [null, ['Well established', 'many independent lines of evidence'], ['Good estimate', 'the range may shift'], ['Debated', 'serious disagreement'], ['Best guess', 'very little evidence']],
  split: 'Its branches split', splitIn: 'Living members share an ancestor', undated: (a, b) => `Not dated; somewhere ${between(a, b)}.`, holds: (n, l) => `${n} species in this tree, ${l} of them living.`, inside: 'Splits into', partOf: 'Part of', show: 'Show on the tree', noSplit: 'No published date found.',
  range95: 'Published range', midpoint: 'The study gives a range only. The tree draws the middle of it.',
  searchHint: 'Name of a species or group', nothing: 'Nothing found. Try another name.', results: n => n === 1 ? '1 result' : n + ' results', group: 'group', branch: 'branch', species: 'species', star: 'full story',
  legend: 'How to read this', simplified: 'What we simplified', credits: 'Sources and credits',
  mapNote: 'Today’s outlines, moved to where they were. Real coastlines were different, because seas rose and fell.', lessCertain: 'Less certain: dashed outlines', noMap: 'No reliable map this far back',
  pinPlace: 'Pin a place', placeTitle: 'Your place through time', placeAt: (n, l) => `${n}: ${Math.abs(l).toFixed(0)}° ${l >= 0 ? 'north' : 'south'}`, noCrust: (n, t) => `This piece of crust had not formed, or cannot be placed, before ${span(t)} ago.`, custom: 'Your place',
  globeLabel: 'Globe with the continents at the chosen time', vitalsLabel: 'Charts of temperature, carbon dioxide, day length and oxygen', pinCount: n => `${n} fossil ${n === 1 ? 'site' : 'sites'} shown`, day: t => t + ' a day',
  yearsOfDays: (h, d) => `${h} hours in a day, about ${d} days in a year`
};
