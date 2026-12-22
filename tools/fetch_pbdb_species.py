from common import *
S=species(); out={}
def f(s):
    if ' ' not in s['name']: return None
    r=get('https://paleobiodb.org/data1.2/taxa/single.json?name='+urllib.parse.quote(s['name'])+'&show=full&vocab=pbdb').get('records')
    if not r or r[0].get('taxon_rank') not in('species','subspecies'): return None
    return {k:r[0].get(k) for k in('taxon_no','taxon_name','accepted_name','taxon_rank','n_occs','is_extant','firstapp_max_ma','firstapp_min_ma','lastapp_max_ma','lastapp_min_ma','early_interval','late_interval')}
for s,r in zip(S,pmap(f,S,5)):
    if r and '_error' not in r: out[s['id']]=r
save('raw/pbdb_species.json',out)
for k,r in out.items(): print(k,r['accepted_name'],r['n_occs'],r['firstapp_max_ma'],r['firstapp_min_ma'],r['lastapp_max_ma'],r['lastapp_min_ma'],sep='|')
