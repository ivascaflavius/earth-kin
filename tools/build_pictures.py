#!/usr/bin/env python3
"""Makes one picture per species from its silhouette. Needs: pip install cairosvg opencv-python-headless scipy pillow
  living species  -> hatched book plate, cream on transparent
  extinct species -> sandstone slab with the shape in relief
No image model is used. The outline is inflated into a soft relief and lit from the upper left; nothing is invented.
Optional inner lines (eye, coil, segments) come from data/img/details/<id>.svg: any drawn stroke, in the same viewBox
as the silhouette. They are carved into the stone or inked on the plate.
tools/picture_settings.json, per species:
  cap   greatest relief height, px at the 480 px working size (low = flat, for leaves and wings)
  thin  polygons (0..1 inside the outline's box) where the body is really thin, such as a sail
Usage: python3 tools/build_pictures.py [id ...]     Rewrites data/pictures.json, keeping review notes."""
import io, json, os, sys, zlib
import cairosvg, cv2, numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import spsolve
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
IMG = ROOT + '/data/img/'
CFG = json.load(open(ROOT + '/tools/picture_settings.json'))
WORK, SIZE = 480, 800
CREAM = (236, 226, 205)

def raster(path):
    return np.array(Image.open(io.BytesIO(cairosvg.svg2png(url=path, output_width=1600))).convert('RGBA'))[:, :, 3]

def shapes(id, size):
    """Outline and optional inner lines, cropped to the outline and scaled so the long side is `size`."""
    a = raster(f'{IMG}silhouettes/{id}.svg'); p = f'{IMG}details/{id}.svg'
    d = raster(p) if os.path.exists(p) else np.zeros_like(a)
    if d.shape != a.shape: d = cv2.resize(d, a.shape[::-1])
    ys, xs = np.where(a > 20); box = np.s_[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    k = size / max(a[box].shape); wh = tuple(max(3, round(v * k)) for v in a[box].shape[::-1])
    return [cv2.resize(v[box], wh, interpolation=cv2.INTER_AREA).astype(np.float32) / 255 for v in (a, d)]

def inflate(m):
    """Solve a soap-film equation inside the outline, then round it."""
    n = int(m.sum()); idx = -np.ones(m.shape, int); idx[m] = np.arange(n); r = np.arange(n)
    R, C, V = [r], [r], [np.full(n, 4.)]
    for d in ((0, 1), (1, 0), (0, -1), (-1, 0)):
        j = np.roll(idx, (-d[0], -d[1]), (0, 1))[m]; ok = j >= 0
        R.append(r[ok]); C.append(j[ok]); V.append(np.full(int(ok.sum()), -1.))
    A = coo_matrix((np.concatenate(V), (np.concatenate(R), np.concatenate(C))), (n, n)).tocsc()
    h = np.zeros(m.shape); h[m] = np.sqrt(np.maximum(spsolve(A, np.ones(n)), 0) * 2); return h

def relief(id, a):
    c = {**CFG['default'], **CFG['species'].get(id, {})}; H, W = a.shape; k = WORK / max(H, W)
    s = cv2.resize(a, (max(3, round(W * k)), max(3, round(H * k))), interpolation=cv2.INTER_AREA)
    h = inflate(np.pad(s > .43, 1))[1:-1, 1:-1]
    if c.get('thin'):
        w = np.ones(h.shape, np.float32)
        for p in c['thin']: cv2.fillPoly(w, [np.int32(np.array(p) * [h.shape[1], h.shape[0]])], .16)
        h *= cv2.GaussianBlur(w, (0, 0), 7)
    h = c['cap'] * (1 - np.exp(-h / c['cap']))
    return cv2.resize(h, (W, H), interpolation=cv2.INTER_CUBIC) / k

def light(z, up=.9, base=.12):
    gy, gx = np.gradient(z); l = np.sqrt(gx**2 + gy**2 + up * up)
    return np.clip(base + .9 * np.clip((gx * .5 + gy * .68 + up * .54) / l, 0, 1), 0, 1)

def book_plate(id):
    a, d = [np.pad(v, 12) for v in shapes(id, SIZE - 24)]
    z = cv2.GaussianBlur(np.pad(relief(id, a[12:-12, 12:-12]), 12), (0, 0), 2)
    t = light(z); y, x = np.mgrid[0:a.shape[0], 0:a.shape[1]]; ink = np.zeros_like(a)
    for start, ang, per in ((.18, .25, 5.4), (.42, -.75, 5.4), (.62, 1.25, 5.4)):
        w = np.clip((1 - t - start) * 1.25, 0, .62)
        tri = 1 - np.abs(((x * np.sin(ang) + y * np.cos(ang) - z * .3) / per) % 1 * 2 - 1)
        ink = np.maximum(ink, np.clip((tri - (1 - w)) * 3.4 + .5, 0, 1) * (w > .02))
    v = np.maximum((1 - ink) * (.62 + .4 * t), np.clip(2.4 - distance_transform_edt(a > .5), 0, 1) * .8)
    v = np.clip(v * (1 - .92 * d) * a, 0, 1)
    return np.dstack([np.full(a.shape, c, np.uint8) for c in CREAM] + [(v * 255).astype(np.uint8)])

def noise(h, w, scales, r):
    o = np.zeros((h, w), np.float32)
    for s, k in scales: o += k * cv2.resize(r.normal(size=(h // s + 3, w // s + 3)).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC)
    return o

def slab(id):
    r = np.random.default_rng(zlib.crc32(id.encode()))     # the same slab every time
    a, d = shapes(id, 620); z = relief(id, a); py = max(80, (420 - a.shape[0]) // 2); px = max(80, (420 - a.shape[1]) // 2)
    a, d, z = [np.pad(v, ((py, py), (px, px))) for v in (a, d, z)]; H, W = a.shape; y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    # uneven slab edge
    ex, ey = np.minimum(x, W - 1 - x), np.minimum(y, H - 1 - y); q = 46
    e = np.where((ex < q) & (ey < q), q - np.hypot(q - ex, q - ey), np.minimum(ex, ey)) - 13 + noise(H, W, [(70, 5), (24, 2.6), (8, 1.2)], r)
    alpha = np.clip(e / 1.6 + .5, 0, 1); rim = 15 * (1 - np.exp(-np.clip(e, 0, None) / 9))
    m = cv2.GaussianBlur(a, (0, 0), 1.5); out = distance_transform_edt(a < .5)
    stone = noise(H, W, [(80, 2.6), (24, 1.1), (8, .5), (3, .22)], r) + .9 * np.sin(y / 24 + noise(H, W, [(150, 1.3)], r))
    crack = np.zeros((H, W), np.uint8)
    for _ in range(3):
        p = np.array([r.uniform(.05, .95) * W, 0.]); s = np.array([r.normal() * .8, 1.])
        for _ in range(H // 8):
            n = p + s * 9 + r.normal(size=2) * 3.5; cv2.line(crack, tuple(int(v) for v in p), tuple(int(v) for v in n), 255, 1, cv2.LINE_AA); p = n
    c = cv2.GaussianBlur(crack.astype(np.float32) / 255, (0, 0), .9)
    S = stone * (1 - .72 * m) + rim - 9 * np.exp(-(out / 12)**2) * (1 - m) + (z * .62 + 3) * m - c * (3 - 1.6 * m) - cv2.GaussianBlur(d, (0, 0), 1.1) * 7
    t = light(cv2.GaussianBlur(S, (0, 0), .9), 1., .07)
    rock = np.array([186, 153, 108]) * (1 + .05 * noise(H, W, [(60, 1), (5, .35)], r))[..., None]
    bone = np.array([126, 84, 54]) * (1 + .06 * noise(H, W, [(26, 1), (5, .4)], r))[..., None]
    fall = 1 - .34 * np.clip(((x / W - .42)**2 + (y / H - .4)**2) * 2.2, 0, 1)
    rgb = (rock * (1 - m[..., None]) + bone * m[..., None]) * (t * 1.42 * fall * (1 - .45 * d))[..., None]
    return np.dstack([np.clip(rgb, 0, 255), alpha * 255]).astype(np.uint8)

if __name__ == '__main__':
    status = {n['id']: n['status'] for n in json.load(open(ROOT + '/data/tree.json'))['nodes'] if n.get('tip')}
    credited = sorted(k for k, v in json.load(open(ROOT + '/data/silhouettes.json')).items() if v)
    P = ROOT + '/data/pictures.json'; old = json.load(open(P)) if os.path.exists(P) else {'items': {}}
    os.makedirs(IMG + 'pictures', exist_ok=True); total = big = 0
    for i in sys.argv[1:] or credited:
        style = 'plate' if status[i] == 'living' else 'stone'; f = f'{IMG}pictures/{i}.webp'
        im = Image.fromarray(book_plate(i) if style == 'plate' else slab(i), 'RGBA'); im.save(f, quality=58 if style == 'plate' else 66, alpha_quality=75, method=6)
        o = old['items'].get(i, {}); old['items'][i] = {'file': f'img/pictures/{i}.webp', 'style': style, 'w': im.width, 'h': im.height, 'review': o.get('review', 'ok'), **({'note': o['note']} if 'note' in o else {})}
        total += os.path.getsize(f); big = max(big, os.path.getsize(f))
    old['note'] = 'Made from the silhouettes by tools/build_pictures.py. style: plate = living, stone = extinct. Credit and licence: see the same id in silhouettes.json; state that the outline was changed. CC BY-SA silhouettes give CC BY-SA pictures.'
    json.dump(old, open(P, 'w'), ensure_ascii=False, indent=1)
    print("made", len(sys.argv[1:] or credited), '|', total // 1024, 'KB total, largest', big // 1024, 'KB')
