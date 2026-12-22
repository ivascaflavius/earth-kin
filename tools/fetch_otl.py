from common import *
S=species(); O='https://api.opentreeoflife.org/v3/'
out={}
for i in range(0,len(S),50):
    b=S[i:i+50]; r=get(O+'tnrs/match_names',{'names':[s['name'] for s in b],'do_approximate_matching':False,'include_suppressed':True})
    m={x['name']:x['matches'] for x in r['results']}
    for s in b:
        c=[x for x in m.get(s['name'],[])]
        out[s['id']]=[{'ott':x['taxon']['ott_id'],'name':x['taxon']['unique_name'],'rank':x['taxon']['rank'],'flags':x['taxon']['flags'],'syn':x['is_synonym']} for x in c]
def info(s):
    c=out[s['id']]
    if not c:return None
    r=get(O+'taxonomy/taxon_info',{'ott_id':c[0]['ott'],'include_lineage':True})
    return [{'ott':l['ott_id'],'name':l['name'],'rank':l['rank']} for l in r['lineage']]
L=pmap(info,S,4)
save('raw/opentree_taxa.json',{s['id']:{'query':s['name'],'matches':out[s['id']],'lineage':l} for s,l in zip(S,L)})
print('no match',[s['id'] for s in S if not out[s['id']]]);print('multi',{k:[(x['name'],x['flags']) for x in v] for k,v in out.items() if len(v)>1})
ids=[out[s['id']][0]['ott'] for s in S if out[s['id']]]
r=get(O+'tree_of_life/induced_subtree',{'ott_ids':ids})
if '_error' in r:
    print(r); 
    def n(i):
        x=get(O+'tree_of_life/node_info',{'ott_id':i}); return None if '_error' in x else i
    ok=[i for i in pmap(n,ids,4) if isinstance(i,int)]
    print('in synth',len(ok)); r=get(O+'tree_of_life/induced_subtree',{'ott_ids':ok})
save('raw/opentree_induced_subtree.json',r)
print(r.get('broken'),r.get('newick','')[:300]); print(get(O+'tree_of_life/about',{}).get('synth_id'))
