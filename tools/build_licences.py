"""Rewrites the Pictures and Texts parts of LICENSE-DATA.md from silhouettes.json and drawings.json."""
import json, pathlib, re
R = pathlib.Path(__file__).resolve().parent.parent; D = R / 'data'
sil = json.load(open(D / 'silhouettes.json')); dr = json.load(open(D / 'drawings.json'))['items']; N = {n['id']: n for n in json.load(open(D / 'tree.json'))['nodes']}
url = lambda l: l if l.startswith('http') else 'https://creativecommons.org/licenses/by-sa/4.0/'
def name(l):
    m = re.search(r'licenses/(by(?:-sa)?)/([\d.]+)', l); return f'CC {m[1].upper()} {m[2]}' if m else l
pd = [k for k, s in sil.items() if s and re.search(r'publicdomain|^cc0|^public', s['licence'], re.I)]; own = [k for k, s in sil.items() if s and s.get('own')]; cr = [k for k, s in sil.items() if s and k not in pd and k not in own]
head = (R / 'LICENSE-DATA.md').read_text().split('## Pictures')[0].split('## Texts')[0].rstrip()
o = [head, '', '## Texts', '', 'The texts in `cards.json`, `notes.json`, `events.json`, `tours.json`, `stars.json`, `transitions.json` and `twice.json` were written for this project. Many are based on English Wikipedia articles, so all of them are under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Each card links the exact article revision that was used, and `sources.json` lists the rest.', '',
 '## Pictures', '', 'Most silhouettes come from PhyloPic (https://www.phylopic.org). The pictures in `data/img/pictures/` and the small icons in `data/img/icons.webp` were made from them, so they are changed versions and keep the licence of their silhouette.', '',
 f'- Public domain (CC0 or Public Domain Mark): {len(pd)} pictures. Contributors are credited in `silhouettes.json`.', f'- Drawn for this project, CC BY-SA 4.0: {len(own)} pictures.', f'- From others, credit needed: {len(cr)} pictures. Pictures made from CC BY-SA silhouettes are CC BY-SA too.', '- The icon and share image in `img/` were made for this project. The share image uses public domain silhouettes only.', '',
 '### Credited silhouettes', '', '| Picture | Shows | Credit | Licence | Source |', '|---|---|---|---|---|']
o += [f"| `{k}` | {sil[k]['title']} | {sil[k]['attribution']} | [{name(sil[k]['licence'])}]({url(sil[k]['licence'])}) | [{'PhyloPic' if 'phylopic' in sil[k]['page'] else 'source'}]({sil[k]['page']}) |" for k in sorted(cr)]
o += ['', '### Our own drawings', '', 'Outlines, inner lines and bone diagrams drawn for this project, CC BY-SA 4.0. "After" names what we looked at.', '', '| Picture | What we drew | After |', '|---|---|---|']
o += [f"| `{k}` | {'outline and inner lines' if d.get('outline') else 'inner lines'} | [{d['after']}]({d['url']}) |" for k, d in sorted(dr.items())]
(R / 'LICENSE-DATA.md').write_text('\n'.join(o) + '\n'); print(len(pd), len(own), len(cr))
