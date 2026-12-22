#!/usr/bin/env python3
"""Turns each silhouette into an engraved plate. Needs: pip install cairosvg opencv-python-headless scipy pillow
No image model is used: the outline is inflated into a soft relief, lit from the upper left and drawn as lines.
Settings per species are in tools/engraving_settings.json:
  cap   greatest relief height, in px of the 480 px working size (low = flat, for leaves and wings)
  thin  polygons (0..1 inside the silhouette's box) where the body is really thin, such as a sail
Usage: python3 tools/build_engravings.py [id ...]"""
import io, json, os, sys
import cairosvg, cv2, numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import spsolve
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC, OUT = ROOT + '/data/img/silhouettes/', ROOT + '/data/img/engravings/'
CFG = json.load(open(ROOT + '/tools/engraving_settings.json'))
WORK, SIZE, PERIOD = 480, 800, 7.0

def mask(id):
    a = np.array(Image.open(io.BytesIO(cairosvg.svg2png(url=SRC + id + '.svg', output_width=1600))).convert('RGBA'))[:, :, 3]
    ys, xs = np.where(a > 20); a = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    k = (SIZE - 24) / max(a.shape)
    a = cv2.resize(a, (max(1, round(a.shape[1] * k)), max(1, round(a.shape[0] * k))), interpolation=cv2.INTER_AREA)
    return cv2.copyMakeBorder(a, 12, 12, 12, 12, cv2.BORDER_CONSTANT, value=0)

def inflate(m):
    """Solve a soap-film equation inside the outline, then round it."""
    n = int(m.sum()); idx = -np.ones(m.shape, int); idx[m] = np.arange(n); r = np.arange(n)
    R, C, V = [r], [r], [np.full(n, 4.)]
    for d in ((0, 1), (1, 0), (0, -1), (-1, 0)):
        j = np.roll(idx, (-d[0], -d[1]), (0, 1))[m]; ok = j >= 0
        R.append(r[ok]); C.append(j[ok]); V.append(np.full(int(ok.sum()), -1.))
    A = coo_matrix((np.concatenate(V), (np.concatenate(R), np.concatenate(C))), (n, n)).tocsc()
    h = np.zeros(m.shape); h[m] = np.sqrt(np.maximum(spsolve(A, np.ones(n)), 0) * 2); return h

def engrave(id):
    c = {**CFG['default'], **CFG['species'].get(id, {})}
    a = mask(id); H, W = a.shape; k = WORK / max(H, W)
    small = cv2.resize(a, (max(3, round(W * k)), max(3, round(H * k))), interpolation=cv2.INTER_AREA)
    h = inflate(np.pad(small > 110, 1))[1:-1, 1:-1]
    if c.get('thin'):
        w = np.ones(h.shape, np.float32)
        for p in c['thin']: cv2.fillPoly(w, [np.int32(np.array(p) * [h.shape[1], h.shape[0]])], .16)
        h *= cv2.GaussianBlur(w, (0, 0), 7)
    h = c['cap'] * (1 - np.exp(-h / c['cap']))
    h = cv2.GaussianBlur(cv2.resize(h, (W, H), interpolation=cv2.INTER_CUBIC) / k, (0, 0), 2.2)
    gy, gx = np.gradient(h); l = np.sqrt(gx**2 + gy**2 + .81)
    t = np.clip(.12 + .9 * np.clip((gx * .5 + gy * .68 + .9 * .54) / l, 0, 1), 0, 1)
    y, x = np.mgrid[0:H, 0:W]
    tri = 1 - np.abs(((y + .12 * x - h * .42) / PERIOD) % 1 * 2 - 1)
    v = np.clip((tri - (1 - np.clip(t * 1.1, .08, .95))) * 3.6 + .5, 0, 1) * (.5 + .55 * t)
    v = np.maximum(v, np.clip(2.4 - distance_transform_edt(a > 127), 0, 1) * .85)
    v = np.clip(v * (a / 255.), 0, 1)
    rgba = np.dstack([np.full(a.shape, q, np.uint8) for q in (236, 226, 205)] + [(v * 255).astype(np.uint8)])
    os.makedirs(OUT, exist_ok=True)
    Image.fromarray(rgba, 'RGBA').save(OUT + id + '.webp', quality=60, alpha_quality=70, method=6)

if __name__ == '__main__':
    ids = sys.argv[1:] or sorted(k for k, v in json.load(open(ROOT + '/data/silhouettes.json')).items() if v)  # credited ones only
    for i in ids: engrave(i)
    print(len(ids), 'engravings', round(sum(os.path.getsize(OUT + i + '.webp') for i in ids) / 1024), 'KB total, largest', round(max(os.path.getsize(OUT + i + '.webp') for i in ids) / 1024), 'KB')
