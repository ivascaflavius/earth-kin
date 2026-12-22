from common import *
S=[s for s in species() if s['pbdb']!='-']; P='https://paleobiodb.org/data1.2/'
q=urllib.parse.quote
def f(s):
    n=q(s['pbdb']); t=get(P+f'taxa/single.json?name={n}&show=full&vocab=pbdb')
    par=get(P+f'taxa/list.json?name={n}&rel=all_parents&vocab=pbdb')
    o=get(P+f'occs/list.json?base_name={n}&show=coords,loc,strat,paleoloc,ident,ref&vocab=pbdb')
    return {'taxon':t,'parents':par,'occs':o}
R=pmap(f,S,4)
for s,r in zip(S,R):
    t=(r.get('taxon',{}).get('records') or [{}])[0]; oc=r.get('occs',{}).get('records',[])
    print(s['id'],t.get('taxon_name'),t.get('firstapp_max_ma'),t.get('firstapp_min_ma'),t.get('lastapp_max_ma'),t.get('lastapp_min_ma'),t.get('is_extant'),len(oc),r.get('_error',''),sep='|')
json.dump({s['id']:r for s,r in zip(S,R)},open(CACHE+'/pbdb_all.json','w'))
