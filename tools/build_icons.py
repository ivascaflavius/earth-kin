"""Packs all silhouettes into one white-on-transparent sheet for the tree: data/img/icons.webp + data/icons.json.
Needs cairosvg and pillow. Run after changing any silhouette."""
import io, json, math, pathlib, cairosvg
from PIL import Image
R = pathlib.Path(__file__).resolve().parent.parent / 'data'
W, H, COLS = 72, 48, 15
S = {k: v for k, v in json.load(open(R / 'silhouettes.json')).items() if v}
sheet = Image.new('RGBA', (W * COLS, H * math.ceil(len(S) / COLS))); cells = {}
for n, (k, v) in enumerate(sorted(S.items())):
    im = Image.open(io.BytesIO(cairosvg.svg2png(url=str(R / v['file']), output_height=H * 4))).convert('RGBA')
    im = im.crop(im.getchannel('A').getbbox()); f = min((W - 4) / im.width, (H - 4) / im.height)
    im = im.resize((max(1, round(im.width * f)), max(1, round(im.height * f))), Image.LANCZOS)
    white = Image.new('RGBA', im.size, (232, 226, 210, 0)); white.putalpha(im.getchannel('A'))
    x, y = n % COLS * W, n // COLS * H
    sheet.paste(white, (x, y + (H - im.height) // 2)); cells[k] = [x, y, im.width]
sheet.save(R / 'img/icons.webp', lossless=True, quality=90)
json.dump({'h': H, 'cells': cells}, open(R / 'icons.json', 'w'), separators=(',', ':'))
print(len(cells), sheet.size, (R / 'img/icons.webp').stat().st_size)
