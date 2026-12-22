#!/usr/bin/env python3
"""Draws the inner lines (data/img/details) and seven outlines of our own (data/img/silhouettes).
Every drawing follows the published figure named in FIG; the list goes to data/drawings.json, for the credits and for review.
Points are fractions of the outline's box. Run with the same Python as build_pictures.py, then run build_pictures.py for the ids printed."""
import io, json, math, os, random, sys
import cairosvg, cv2, numpy as np
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); I = R + '/data/img/'; COM = 'https://commons.wikimedia.org/wiki/File:'
os.makedirs(I + 'details', exist_ok=True)
OWN = {}; DET = {}; FIG = {}
def P(pts, close=False): return 'M' + 'L'.join(f'{x:.4f} {y:.4f}' for x, y in pts) + ('Z' if close else '')
def S(pts, close=False, n=10):
    """Smooth curve through points."""
    q = [pts[0]] + list(pts) + [pts[-1]] if not close else [pts[-1]] + list(pts) + [pts[0], pts[1]]; o = []
    for i in range(1, len(q) - 2):
        a, b, c, d = map(np.array, q[i - 1:i + 3])
        for t in np.arange(0, 1, 1 / n): o.append(tuple(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)))
    return P(o + ([] if close else [pts[-1]]), close)
def lerp(a, b, t): return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)
def fan(top, base, n, a=0, b=1):
    """n lines between two smooth edges."""
    g = lambda e, t: lerp(e[min(int(t * (len(e) - 1)), len(e) - 2)], e[min(int(t * (len(e) - 1)), len(e) - 2) + 1], t * (len(e) - 1) - min(int(t * (len(e) - 1)), len(e) - 2))
    return [P([lerp(g(base, i / (n - 1)), g(top, i / (n - 1)), a), lerp(g(base, i / (n - 1)), g(top, i / (n - 1)), b)]) for i in range(n)]

# ---- outlines of our own: (width, height, filled path in px, lines [(path, width)]) ----
def trilobite():
    W, H = 800, 980; L = []; body = [(400, 20), (560, 45), (690, 130), (752, 260), (772, 345), (748, 372), (735, 420), (740, 520), (715, 650), (660, 775), (570, 885), (480, 942), (400, 958)]
    full = body + [(W - x, y) for x, y in body[-2:0:-1]]; L += [(S([(75, 330), (110, 215), (200, 120), (400, 72), (600, 120), (690, 215), (725, 330)]), 9), (S([(60, 335), (200, 318), (400, 330), (600, 318), (740, 335)]), 13), (S([(318, 322), (322, 230), (345, 170), (400, 152), (455, 170), (478, 230), (482, 322)]), 11)]
    for s in (1, -1): L += [(S([(400 + s * x, y) for x, y in ((135, 215), (162, 200), (176, 228), (160, 258), (138, 246))], True), 9), (S([(400 + s * x, y) for x, y in ((82, 335), (76, 560), (52, 760), (26, 905))]), 11)]
    for i in range(13):
        y = 372 + i * 31; w = 74 - i * 2.3; L.append((S([(400 - w, y + 5), (400, y - 7), (400 + w, y + 5)]), 8))
        for s in (1, -1): L.append((S([(400 + s * w, y + 5), (400 + s * (w + 120), y + 5), (400 + s * (338 - max(0, i - 6) * 13), y + 26 + i * 2.2)]), 8))
    L.append((S([(180, 800), (400, 772), (620, 800)]), 11))
    for i in range(4): y = 810 + i * 26; L += [(S([(362 + i * 4, y), (400, y - 6), (438 - i * 4, y)]), 7)] + [(S([(400 + s * (40 - i * 4), y), (400 + s * (125 - i * 20), y + 30)]), 7) for s in (1, -1)]
    return W, H, S(full, True), L
def graptolite():
    W, H = 420, 1200; out = []
    for s in (1, -1):
        o = [(210 + s * (26 + (y / 1000) ** .8 * 128), 1130 - y) for y in range(0, 1101, 20)]; n = []
        for k in range(44): y = 1090 - k * 24; w = 26 + (y / 1000) ** .8 * 128 - (24 + min(y, 500) / 500 * 26); n += [(210 + s * (w - 13), 1130 - y - 2), (210 + s * (w + 3), 1130 - y + 14)]
        out.append(P(o + n, True))
    out.append(S([(182, 1125), (210, 1192), (238, 1125), (232, 1060), (210, 1086), (188, 1060)], True)); return W, H, ''.join(out), [(P([(210 + s * (18 + (y / 1000) ** .8 * 128), 1130 - y) for y in range(20, 1080, 20)]), 5) for s in (1, -1)]
def belemnite():
    W, H = 300, 1100; b = [(98, 20), (92, 300), (74, 620), (78, 820), (108, 960), (140, 1050), (150, 1086)]
    return W, H, P([(98, 20), (128, 34), (150, 26), (176, 36), (202, 20)]) + 'L' + S(([(W - x, y) for x, y in b] + b[-2::-1]))[1:] + 'Z', [(S([(150, 40), (138, 230), (150, 400)]), 7), (S([(118, 420), (104, 640), (116, 860)]), 4), (S([(186, 480), (200, 660), (190, 850)]), 4)]
def bangiomorpha():
    W, H = 260, 1200; y = 1130; L = []; out = [S([(100, 1100), (60, 1180), (130, 1192), (200, 1180), (160, 1100)], True)]; k = 0; ed = []
    while y > 40:
        w = 26 + min(1, (1130 - y) / 700) * 34; c = 130 + 22 * math.sin(y / 230); h = 34 - min(12, (1130 - y) / 80); ed.append((c, w, y)); L.append((S([(c - w, y), (c, y + 4), (c + w, y)]), 9 if k % 4 == 0 else 5)); y -= h; k += 1
    out.append(S([(c - w, y) for c, w, y in ed] + [(ed[-1][0], ed[-1][2] - 26)] + [(c + w, y) for c, w, y in ed[::-1]], True)); return W, H, ''.join(out), L
def glossopteris():
    W, H = 380, 1200; e = [(190, 30), (262, 130), (322, 320), (340, 520), (318, 740), (262, 940), (210, 1060), (200, 1180)]; L = [(S([(190, 1180), (192, 700), (190, 60)]), 14)]
    for i in range(27):
        y = 1050 - i * 37
        hw = np.interp(y - 90, [p[1] for p in e], [p[0] - 190 for p in e])
        for s in (1, -1): L.append((S([(190, y), (190 + s * hw * .5, y - 48), (190 + s * hw * .97, y - 90)]), 4))
    for i in range(24):                                                         # the net between the veins
        y = 1000 - i * 38; hw = np.interp(y - 60, [p[1] for p in e], [p[0] - 190 for p in e])
        for s in (1, -1): L.append((P([(190 + s * hw * .32, y - 34), (190 + s * hw * .5, y - 26)]), 3))
    return W, H, S(e + [(380 - x, y) for x, y in e[::-1]], True), L
def rod(x, y, a, l, w):
    c, s = math.cos(a), math.sin(a); p = [(l / 2 - w / 2 + w / 2 * math.cos(t), w / 2 * math.sin(t)) for t in np.linspace(-1.57, 1.57, 14)]; p += [(-u, -v) for u, v in p]; return P([(x + u * c - v * s, y + u * s + v * c) for u, v in p], True)
def bacillus():
    W, H = 1000, 760; rods = [(230, 210, -.35, 300, 92), (520, 330, .5, 330, 92), (800, 200, 1.15, 280, 92), (250, 520, .25, 320, 92), (690, 590, -.2, 340, 92)]; hair = []; r = random.Random(4)
    for x, y, a, l, w in rods:
        for k in range(8):
            u = (k / 7 - .5) * l * .8; s = 1 if k % 2 else -1; q = [(x + (u + 9 * math.sin(j * 1.5 + k)) * math.cos(a) - s * (w / 2 + j * 13) * math.sin(a), y + (u + 9 * math.sin(j * 1.5 + k)) * math.sin(a) + s * (w / 2 + j * 13) * math.cos(a)) for j in range(-1, 6)]; hair.append(q)
    ribbon = ''.join(rod((u[0] + v[0]) / 2, (u[1] + v[1]) / 2, math.atan2(v[1] - u[1], v[0] - u[0]), math.dist(u, v) + 6, 6) for q in hair for u, v in zip(q, q[1:]))
    return W, H, ''.join(rod(*q) for q in rods) + ribbon, [(rod(690, 590, -.2, 95, 50), 8), (P([(505, 380), (535, 282)]), 8)]
def streptomyces():
    W, H = 1000, 900; r = random.Random(11); seg = []
    def grow(x, y, a, l, d):
        q = [(x, y)]
        for _ in range(l): a += r.uniform(-.22, .22); x += 30 * math.cos(a); y += 30 * math.sin(a); q.append((x, y)); (d < 3 and r.random() < .24) and grow(x, y, a + r.choice([-1, 1]) * r.uniform(.7, 1.1), max(3, l - 5), d + 1)
        seg.append((q, 11 - d * 2))
    for a in (-2.7, -1.9, -1.1, -.4, .5, 1.5, 2.5): grow(500, 470, a, 10, 0)
    s = ''
    for q, w in seg:
        for a, b in zip(q, q[1:]): s += rod((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, math.atan2(b[1] - a[1], b[0] - a[0]), math.dist(a, b) + w, w)
    for q, w in sorted(seg, key=lambda v: v[1])[:9]:                             # chains of round spores at some tips
        (x0, y0), (x, y) = q[-2:]; a = math.atan2(y - y0, x - x0)
        for k in range(6): a += .28; x += 21 * math.cos(a); y += 21 * math.sin(a); s += rod(x, y, 0, 21, 20)
    return W, H, s, []
for f in (trilobite, graptolite, belemnite, bangiomorpha, glossopteris, bacillus, streptomyces): OWN[f.__name__] = f()
FIG.update(trilobite=['Elrathia kingii, Wheeler Shale, photo by Wilson44691 (public domain)', COM + 'ElrathiakingiUtahWheelerCambrian.jpg'], graptolite=['Didymograptus murchisoni, photo by Kevin Walsh, retouched by Verisimilus (CC BY 2.0)', COM + 'Didymograptus_murchisoni_small.jpg'], belemnite=['Belemnitella americana, two guards, photo by Skye McDavid (CC BY 4.0)', COM + 'Belemnitella_americana.jpg'], bangiomorpha=['Bangiomorpha pubescens microfossil, Anderson, Mughal and Wedlake (CC BY 4.0)', COM + 'Bangiomorpha_pubescens,_Hunting_Formation_(Sumerset_Island,_Nunavut,_Canada).jpg'], glossopteris=['Glossopteris leaves, Houston Museum of Natural Science, photo by Daderot (CC0)', COM + 'Glossopteris_sp.,_seed_ferns,_Permian_-_Triassic_-_Houston_Museum_of_Natural_Science_-_DSC01765.JPG'], bacillus=['the description of the cells in the article Bacillus subtilis', 'https://en.wikipedia.org/wiki/Bacillus_subtilis'], streptomyces=['the description of the filaments and spore chains in the article Streptomyces', 'https://en.wikipedia.org/wiki/Streptomyces'])

# ---- inner lines ----  o(x, y, r) is an eye; r and widths are parts of the box width
E = lambda x, y, r: ('eye', x, y, r)
def spiral(cx, cy, r0, k, a0, turns, asp, step=.12):
    return [(cx + r0 * math.exp(-k * t) * math.cos(a0 - t), cy + r0 * math.exp(-k * t) * math.sin(a0 - t) * asp) for t in np.arange(0, turns * 6.283, step)]
A = 1200 / 1354; am = spiral(.49, .56, .64, .095, -1.04, 3.6, A); n1 = int(6.283 / .12)
DET['ammonite'] = [(P(am[n1 - 2:]), .012)] + [(P([lerp(am[i], (.49, .56), .02), lerp(am[i], am[i + n1], .92)]), .006) for i in range(4, len(am) - n1, 2)]
DET['nautilus'] = [(S([(.575, .19), (.60, .36), (.585, .52), (.52, .66), (.55, .80), (.66, .89)]), .012), (S([(.60, .36), (.72, .40), (.80, .55), (.86, .68)]), .007), E(.715, .665, .026), (P(spiral(.40, .47, .10, .22, .3, 1.6, 1.15)), .008)] + [(S([(.06 + i * .075, [.24, .13, .07, .03, .02, .03, .08][i]), (.13 + i * .066, .20 + abs(i - 3) * .02), (.22 + i * .045, .36)]), .013) for i in range(7)]
d = [(P([(.5, .3), (.5, .995)]), .008)]
for i in range(44):
    u = i / 43; ym = .3 + .69 * u; ye = float(np.interp(ym, [.3, .36, .45, .68, 1], [.05, .16, .42, .82, 1])); xe = math.sqrt(max(0, .25 - (ye - .5) ** 2))
    for s in (1, -1): d.append((S([(.5, ym), (.5 + s * xe * .45, ym + (ye - ym) * .16), (.5 + s * xe, ye)]), .0045))
DET['dickinsonia'] = d
d = []
for cx, cy, rx, ry, an in [(.5, .5, .19, .17, .3), (.5, .15, .19, .10, 0), (.82, .3, .11, .17, .3), (.83, .66, .11, .17, -.3), (.55, .87, .2, .09, 0), (.2, .73, .13, .16, .5), (.17, .36, .11, .17, -.3)]:
    el = lambda k, t: (cx + k * (rx * math.cos(t) * math.cos(an) - ry * math.sin(t) * math.sin(an)), cy + k * (rx * math.cos(t) * math.sin(an) + ry * math.sin(t) * math.cos(an)))
    T = np.linspace(0, 6.283, 40); d += [(P([el(k, t) for t in T], True), w) for k, w in ((1, .012), (.5, .008))] + [(P([el(.56, t), el(.93, t)]), .005) for t in T[::2]] + [(P([el(.38, 0), el(.38, 3.1416)]), .012)]
DET['coccolithophore'] = d
DET['garden-snail'] = [(S([(.235, .30), (.38, .335), (.60, .30)]), .014), (P(spiral(.80, .64, .46, .16, -2.3, 2.7, 1200 / 2345)), .016), (S([(.30, .10), (.40, .13), (.52, .10)]), .006)] + [(S([(.05 + .055 * i, .45 + .03 * i), (.16 + .05 * i, .58 + .02 * i), (.18 + .05 * i, .76 + .01 * i)]), .006) for i in range(6)]
DET['archaeopteryx'] = [E(.402, .375, .008), (P([(.385, .455), (.402, .40)]), .004), (S([(.53, .62), (.545, .80), (.565, .97)]), .006)] + fan([(.455, .62), (.45, .80), (.48, .95), (.53, .99)], [(.53, .62), (.545, .72), (.55, .82), (.56, .95)], 13, .06, .9) + fan([(.60, .62), (.60, .75), (.61, .86), (.60, .97)], [(.53, .62), (.545, .72), (.55, .82), (.56, .95)], 13, .06, .9) + fan([(.03, .10), (.10, .18), (.13, .27), (.22, .33), (.31, .38)], [(.06, .04), (.18, .05), (.27, .08), (.35, .13), (.385, .20)], 17, .15, .93) + fan([(.98, .15), (.92, .23), (.86, .30), (.80, .37), (.75, .39)], [(.93, .11), (.82, .10), (.74, .10), (.67, .13), (.62, .20)], 17, .15, .93)
DET['tyrannosaurus'] = [E(.158, .115, .007), (S([(.004, .235), (.08, .235), (.15, .225), (.185, .20)]), .005), (P([(.018, .135), (.027, .13)]), .005), (S([(.262, .53), (.28, .585), (.275, .62)]), .004), (S([(.33, .62), (.325, .5), (.37, .40), (.43, .42)]), .004), (S([(.49, .63), (.485, .47), (.53, .35), (.60, .42)]), .004)] + [(P([(.02 + .017 * i, .235), (.026 + .017 * i, .262), (.032 + .017 * i, .235)]), .0025) for i in range(8)]
DET['spinosaurus'] = [E(.118, .075, .005), (S([(.183, .36), (.25, .43), (.36, .46), (.50, .52)]), .005)] + fan([(.21, .24), (.24, .16), (.28, .13), (.35, .15), (.44, .155), (.48, .24), (.495, .42)], [(.215, .39), (.25, .43), (.29, .445), (.36, .46), (.42, .485), (.46, .505), (.49, .515)], 15, .04, .93)
DET['dimetrodon'] = [E(.072, .615, .007), (S([(.13, .53), (.20, .59), (.34, .64), (.47, .675), (.53, .69)]), .005)] + fan([(.165, .45), (.18, .30), (.215, .16), (.27, .08), (.33, .06), (.39, .11), (.45, .21), (.50, .34), (.52, .50)], [(.17, .56), (.21, .59), (.25, .61), (.29, .625), (.33, .635), (.37, .645), (.42, .66), (.47, .672), (.51, .685)], 21, .03, .97)
ax = [(.33, .60), (.42, .56), (.52, .49), (.62, .39), (.70, .30)]
DET['anomalocaris'] = [E(.258, .562, .017), E(.345, .645, .022), (S([(.29, .52), (.35, .57), (.37, .66)]), .008)] + fan([(.29, .46), (.35, .41), (.45, .375), (.56, .335), (.66, .275)], [(.45, .69), (.56, .68), (.68, .62), (.74, .50), (.745, .34)], 13, .06, .94) + [(P([lerp((.27, .64), (.04, .88), t), lerp((.29, .68), (.06, .90), t)]), .006) for t in np.linspace(.1, .9, 10)] + [(P([lerp((.31, .70), (.13, .96), t), lerp((.35, .70), (.16, .97), t)]), .006) for t in np.linspace(.1, .9, 10)]
DET['meganeura'] = [E(.325, .555, .05), (S([(.43, .49), (.41, .58), (.44, .69)]), .006), (S([(.575, .55), (.56, .63), (.575, .71)]), .006)] + fan([(.64, .565), (.72, .605), (.82, .625), (.92, .645)], [(.63, .72), (.71, .725), (.80, .74), (.89, .735)], 8, .04, .96)
r = random.Random(5); d = [E(.335, .245, .006), (S([(.415, .24), (.445, .27), (.44, .34), (.41, .36)]), .005), (S([(.27, .43), (.30, .39), (.34, .40)]), .005)]
for _ in range(230):
    x, y = r.uniform(.44, .88), r.uniform(.17, .68)
    if y > .13 + max(0, x - .62) * .72: d.append((P([(x, y), (x + r.uniform(-.004, .012), y + r.uniform(.03, .055))]), .0022))
DET['woolly-mammoth'] = d
def scales(x0, x1, top, bot, nx, ny): return [(P([(x, y0 + (y1 - y0) * j / ny), (x + (x1 - x0) / nx * .5, y0 + (y1 - y0) * (j + .5) / ny), (x, y0 + (y1 - y0) * (j + 1) / ny)]), .0014) for i in range(nx) for x in [x0 + (x1 - x0) * i / nx] for y0, y1 in [(np.interp(x, *zip(*top)), np.interp(x, *zip(*bot)))] for j in range(ny)]
DET['tiktaalik'] = [E(.108, .11, .005), (P([(.004, .43), (.07, .44)]), .003), (S([(.165, .12), (.178, .34), (.165, .56)]), .003), (S([(.215, .10), (.20, .35), (.215, .66)]), .0025)] + scales(.25, .80, [(.25, .14), (.5, .16), (.8, .32)], [(.25, .68), (.5, .74), (.8, .46)], 26, 5) + fan([(.27, .97), (.31, .90)], [(.24, .76), (.262, .74)], 6, .1, .9) + fan([(.655, .86), (.695, .80)], [(.625, .66), (.65, .66)], 6, .1, .9)
DET['acanthostega'] = [E(.118, .16, .006), (S([(.004, .43), (.08, .46), (.15, .47)]), .003), (S([(.18, .14), (.195, .35), (.185, .55)]), .003)] + fan([(.62, .14), (.70, .14), (.80, .16), (.90, .13), (.96, .20)], [(.62, .24), (.70, .25), (.80, .26), (.90, .25), (.95, .25)], 26, 0, .85) + [(S([(.27, .60), (.30, .52), (.33, .60)]), .003), (S([(.55, .60), (.585, .50), (.63, .58)]), .003)]
DET['eusthenopteron'] = [E(.055, .43, .006), (S([(.004, .52), (.05, .58), (.10, .60)]), .003), (S([(.165, .34), (.20, .52), (.17, .74)]), .004)] + scales(.22, .72, [(.22, .33), (.5, .30), (.72, .36)], [(.22, .76), (.5, .76), (.72, .70)], 24, 7) + fan([(.985, .10), (.955, .25), (.975, .42), (.955, .60), (.99, .82)], [(.86, .33), (.84, .42), (.83, .50), (.83, .58), (.84, .66)], 21, .05, .93) + fan([(.36, .90), (.355, .80)], [(.30, .78), (.32, .78)], 4, .1, .9)
DET['ichthyostega'] = [E(.115, .085, .010), (S([(.02, .17), (.10, .215), (.17, .235)]), .005), (S([(.245, .07), (.27, .17), (.24, .30)]), .005)] + fan([(.40, .02), (.55, .03), (.68, .10), (.82, .20), (.92, .35)], [(.36, .27), (.46, .33), (.55, .40), (.62, .47), (.68, .53)], 12, .22, .82)
DET['indohyus'] = [E(.118, .19, .007), (S([(.012, .40), (.05, .385), (.09, .36)]), .004), (S([(.262, .30), (.25, .42), (.275, .52)]), .003), (S([(.555, .55), (.57, .38), (.63, .33)]), .003), (S([(.15, .04), (.165, .09)]), .004)]
DET['pakicetus'] = [E(.105, .12, .007), (S([(.008, .345), (.06, .32), (.11, .25)]), .004), (S([(.265, .33), (.255, .43), (.27, .55)]), .003), (S([(.50, .55), (.53, .38), (.60, .36)]), .003)]
DET['ambulocetus'] = [E(.155, .10, .006), (S([(.004, .155), (.08, .185), (.15, .205)]), .004), (S([(.27, .20), (.29, .33), (.34, .40)]), .003), (S([(.57, .42), (.60, .26), (.65, .30)]), .003)]
DET['basilosaurus'] = [E(.088, .30, .0045), (S([(.002, .46), (.04, .52), (.08, .52)]), .0025), (S([(.21, .72), (.225, .60), (.255, .66)]), .002)]
DET['blue-whale'] = [E(.158, .575, .004), (S([(.004, .505), (.08, .50), (.14, .53), (.155, .60)]), .003)] + [(S([(.012 + .012 * i, .60 + .05 * i), (.15, .68 + .037 * i), (.38 - .012 * i, .80 + .022 * i)]), .002) for i in range(8)]
DET['hippo'] = [E(.885, .42, .008), (S([(.985, .80), (.93, .79), (.87, .74), (.82, .72)]), .005), (P([(.945, .65), (.957, .66)]), .008), (S([(.70, .30), (.68, .45), (.71, .62)]), .004)]
W = 'https://en.wikipedia.org/wiki/'
FIG.update({'ammonite': ['coil and ribs as in photographs in the article Ammonoidea', W + 'Ammonoidea'], 'nautilus': ['shell, hood and eye as in photographs in the article Chambered nautilus', W + 'Chambered_nautilus'], 'dickinsonia': ['growth diagram of Dickinsonia costata, S. Wasif for Evans, Droser and Gehling (CC BY 4.0)', COM + 'Dickinsonia_growth.png'], 'coccolithophore': ['plates as in the electron-microscope pictures in the article Coccolithophore', W + 'Coccolithophore'], 'garden-snail': ['shell as in photographs in the article Cornu aspersum', W + 'Cornu_aspersum'], 'oyster': ['growth lines follow the outline itself', W + 'Pacific_oyster'], 'archaeopteryx': ['skeletons of seven specimens, J. A. Headden (CC BY 3.0); feather lines after the Berlin specimen', COM + 'Archaeopteryx_skeletals.jpg'], 'tyrannosaurus': ['eye, mouth and limbs placed on the outline', W + 'Tyrannosaurus'], 'spinosaurus': ['spines of the sail as in the skeletal drawings in the article Spinosaurus', W + 'Spinosaurus'], 'dimetrodon': ['skeleton AMNH 4636, photo by Smokeybjb (CC BY-SA 3.0)', COM + 'Dimetrodon_limbatus_AMNH_4636.JPG'], 'anomalocaris': ['reconstruction by Junnn11 (CC BY-SA 4.0)', COM + '20191203_Anomalocaris_canadensis.png'], 'meganeura': ['eye and body rings placed on the outline', W + 'Meganeura'], 'woolly-mammoth': ['eye, ear and hair placed on the outline', W + 'Woolly_mammoth']}, **{k: ['eye, mouth and limb lines placed on the outline', W + v] for k, v in {'tiktaalik': 'Tiktaalik', 'acanthostega': 'Acanthostega', 'eusthenopteron': 'Eusthenopteron', 'ichthyostega': 'Ichthyostega', 'indohyus': 'Indohyus', 'pakicetus': 'Pakicetus', 'ambulocetus': 'Ambulocetus', 'basilosaurus': 'Basilosaurus', 'blue-whale': 'Blue_whale', 'hippo': 'Hippopotamus'}.items()})

def svg(w, h, body): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">{body}</svg>'
only = sys.argv[1:]; done = []
for k, (w, h, fill, lines) in OWN.items():
    if only and k not in only: continue
    open(f'{I}silhouettes/{k}.svg', 'w').write(svg(w, h, f'<path d="{fill}"/>'))
    if lines: open(f'{I}details/{k}.svg', 'w').write(svg(w, h, ''.join(f'<path d="{p}" fill="none" stroke="#000" stroke-width="{q}" stroke-linecap="round" stroke-linejoin="round"/>' for p, q in lines)))
    done.append(k)
def alpha(k): return np.array(Image.open(io.BytesIO(cairosvg.svg2png(url=f'{I}silhouettes/{k}.svg', output_width=1200))).convert('RGBA'))[:, :, 3]
a = alpha('oyster'); ys, xs = np.where(a > 20); c = max(cv2.findContours(np.uint8(a > 128), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=len)[::9, 0]; bw, bh = xs.max() - xs.min() + 1, ys.max() - ys.min() + 1
DET['oyster'] = [(P([(.42 + ((x - xs.min()) / bw - .42) * f, .97 + ((y - ys.min()) / bh - .97) * f + .012 * math.sin(i / 3)) for i, (x, y) in enumerate(c)], True), .009) for f in (.92, .82, .73, .61, .5, .38, .25)]
for k, L in DET.items():
    if only and k not in only: continue
    a = alpha(k); H, W0 = a.shape; ys, xs = np.where(a > 20); x0, y0, w, h = xs.min(), ys.min(), xs.max() - xs.min() + 1, ys.max() - ys.min() + 1; o = ''
    for q in L:
        if q[0] == 'eye': o += f'<ellipse cx="{x0 + q[1] * w:.1f}" cy="{y0 + q[2] * h:.1f}" rx="{q[3] * w:.1f}" ry="{q[3] * w * .92:.1f}" fill="none" stroke="#000" stroke-width="{max(2.2, q[3] * w * .34):.1f}"/><circle cx="{x0 + q[1] * w:.1f}" cy="{y0 + q[2] * h:.1f}" r="{q[3] * w * .42:.1f}"/>'; continue
        p, wd = q if isinstance(q, tuple) else (q, .0035)
        o += '<path d="' + 'L'.join(' '.join(f'{v:.1f}' for v in (x0 + float(u.split()[0]) * w, y0 + float(u.split()[1]) * h)) for u in p[1:].rstrip('Z').split('L')).join(['M', '']) + ('Z' if p.endswith('Z') else '') + f'" fill="none" stroke="#000" stroke-width="{max(1.8, wd * w):.1f}" stroke-linecap="round" stroke-linejoin="round"/>'
    open(f'{I}details/{k}.svg', 'w').write(svg(W0, H, o)); done.append(k)
json.dump({'note': 'Our own drawings. outline: we drew the whole shape. Without it: we drew only the inner lines. Licence CC BY-SA 4.0.', 'items': {k: dict(after=v[0], url=v[1], **({'outline': True} if k in OWN else {})) for k, v in sorted(FIG.items())}}, open(R + '/data/drawings.json', 'w'), ensure_ascii=False, indent=1)
print(' '.join(done))
