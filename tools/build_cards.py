"""Turns tools/cards.txt into data/cards.json and adds ranks and confidence to data/tree.json.
Ranks come from data/raw (Open Tree, then the Paleobiology Database). Confidence follows fixed rules, see spec/review.md.
Wikipedia revision ids are kept from the existing data/cards.json; pass a JSON file {id:{title,rev}} to replace them."""
import json, os, re, sys
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..') + '/'
J = lambda f: json.load(open(R + f))
rev = json.load(open(sys.argv[1])) if len(sys.argv) > 1 else {k: v['wiki'] for k, v in J('data/cards.json')['cards'].items()}
tree = J('data/tree.json'); nodes = tree['nodes']; by = {n['id']: n for n in nodes}
cards = {}
for line in open(R + 'tools/cards.txt'):
    if line[0] == '#' or not line.strip(): continue
    id, why, story, size, m, regions, fossils = line.rstrip('\n').split('|')
    c = {'why': why, 'story': story, 'wiki': {k: rev[id][k] for k in ('title', 'rev')}}
    if size: c['size'] = size
    if m: c['metres'] = float(m)
    if regions:
        c['regions'] = []
        for r in regions.split(';'):
            la, lo, name = r.strip().split(',', 2); c['regions'].append([float(lo), float(la), name.strip()])
    if fossils: c['fossils'] = fossils
    cards[id] = c
# traditional ranks
otl, pb = J('data/raw/opentree_taxa.json'), J('data/raw/pbdb_taxa.json')
ORDER = ['domain', 'kingdom', 'phylum', 'class', 'order', 'family', 'genus']
SAME = {'Metazoa': 'Animalia', 'Archaeplastida': 'Plantae'}
DISPUTED = {'wiwaxia': ('phylum', 'class'), 'rhynia': ('phylum', 'class', 'order')}   # the two databases disagree, or use a dropped group
for id, c in cards.items():
    L = {x['rank']: x['name'] for x in (otl.get(id) or {}).get('lineage') or [] if x['rank'] in ORDER}
    q = pb.get(id) or {}; P = {r: q.get(r) for r in ORDER}
    for x in q.get('parents') or []:
        if x[1] in ORDER: P[x[1]] = P.get(x[1]) or x[0]
    out = {}
    for r in ORDER:
        v = L.get(r) or P.get(r)
        if not v or v.startswith('NO_') or r in DISPUTED.get(id, ()): continue
        if (r == 'order' and v == 'Sauria') or (r == 'class' and v == 'Osteichthyes' and by[id]['group'] != 'Fish'): continue
        out[r] = SAME.get(v, v)
    if by[id]['group'] in ('Bacteria', 'Archaea'): out['domain'] = by[id]['group']
    elif out: out['domain'] = 'Eukaryota'
    c['ranks'] = {r: out[r] for r in ORDER if r in out}
json.dump({'note': 'Written from the English Wikipedia article named in wiki (CC BY-SA 4.0), revision rev. Regions are one point each, "lon, lat, name". Empty field = not found in the source.', 'cards': cards},
          open(R + 'data/cards.json', 'w'), ensure_ascii=False, separators=(',', ':'))
# confidence: 2 good estimate, 3 debated, 4 best guess. 1 is never given by rule: it is for a person to set.
flags = J('data/raw/review_flags.json')['ranges_to_review']
DEBATED = {'life', 'metazoa', 'dikarya', 'asgard-and-eukaryotes', 'actinopterygii', 'squamata', 'sauropsida', 'opisthokonta'}
SPLIT_DEBATED = {'human', 'nile-crocodile', 'dickinsonia', 'kimberella'}
for n in nodes:
    if n.get('tip'):
        n['flagged'] = n['id'] in flags
        n['conf'] = None if not n.get('first') else 4 if n['flagged'] else 3 if n['id'] in SPLIT_DEBATED else 2
    else:
        n['conf'] = None if not n.get('split') else 4 if n.get('splitKind') == 'derived' else 3 if n['id'] in DEBATED else 2
tree['note'] = tree['note'].replace('conf is for a person to set.', 'conf is set by the rules in tools/build_cards.py.')
json.dump(tree, open(R + 'data/tree.json', 'w'), ensure_ascii=False, indent=1)
print(len(cards), 'cards |', 'with size', sum('size' in c for c in cards.values()), '| living with regions', sum('regions' in c for c in cards.values()), '| fossil wording', sum('fossils' in c for c in cards.values()))
