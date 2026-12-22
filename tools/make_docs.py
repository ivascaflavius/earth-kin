from common import *
S=species();t={n['id']:n for n in json.load(open(ROOT+'/data/tree.json'))['nodes']};F=json.load(open(ROOT+'/data/raw/review_flags.json'))['ranges_to_review'];si=json.load(open(ROOT+'/data/silhouettes.json'))
f=lambda r:'' if not r else ('today' if r==[0,0] else f'{r[0]:g}–{r[1]:g}' if r[0]!=r[1] else f'{r[0]:g}')
o=['# The 150 species (approved 22 December 2026)','','Ages are millions of years ago, as intervals. "Check" means the database range looks doubtful or imprecise; reasons are in `data/raw/review_flags.json`.','']
g=None
for s in S:
    if s['group']!=g:
        g=s['group']; o+=['',f"## {g} ({sum(x['group']==g for x in S)})",'','| Common name | Scientific name | Status | First record | Last record | Range is for | Check | Silhouette |','|---|---|---|---|---|---|---|---|']
    n=t[s['id']];q=si.get(s['id'])
    o.append(f"| {s['common']} | *{s['name']}* | {s['status']} | {f(n['first']) or 'none found'} | {f(n['last'])} | {n['rangeOf'] or ''} | {'check' if s['id'] in F else ''} | {q['match'] if q else 'none'} |")
open(ROOT+'/spec/species-list.md','w').write('\n'.join(o)+'\n')
