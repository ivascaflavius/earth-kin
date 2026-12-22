"""Writes sw.js: the list of files kept for offline use, with a version made from their contents. Run after any change to the site."""
import hashlib, json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
core = ['index.html', 'manifest.webmanifest', 'img/icon.svg', 'img/icon-192.png'] + sorted(str(p.relative_to(R)) for p in [*(R / 'js').rglob('*.js'), *(R / 'css').glob('*.css'), *(R / 'data').glob('*.json')]) + ['data/img/icons.webp'] + sorted(str(p.relative_to(R)) for p in (R / 'data/img/silhouettes').glob('*.svg') if p.stat().st_size < 20000)
h = hashlib.sha256()
for f in core + sorted(str(p.relative_to(R)) for p in (R / 'data/img').rglob('*.*')): h.update(f.encode()); h.update((R / f).read_bytes())
v = h.hexdigest()[:12]
(R / 'sw.js').write_text(f"""// Written by tools/build_offline.py. Do not edit.
const V = 'earth-kin-{v}', CORE = {json.dumps(core)};
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(['./', ...CORE].map(u => new Request(u, {{ cache: 'reload' }})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('earth-kin-') && n !== V).map(n => caches.delete(n)))).then(() => self.clients.claim())));
// The page itself comes from the network when there is one, so a new version shows at once. Everything else comes from the copy; pictures are added when first seen.
self.addEventListener('fetch', e => {{
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (r.mode === 'navigate') return e.respondWith(fetch(r).catch(() => caches.match('./', {{ cacheName: V }})));
  e.respondWith(caches.open(V).then(c => c.match(r).then(hit => hit || fetch(r).then(a => {{ if (a.ok) c.put(r, a.clone()); return a; }}))));
}});
""")
print('version', v, '|', len(core), 'files,', sum((R / f).stat().st_size for f in core) // 1024, 'KB')
