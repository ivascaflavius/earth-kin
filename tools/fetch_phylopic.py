from common import *
S=species(); A='https://api.phylopic.org/'; B=get(A)['build']; q=urllib.parse.quote
print('build',B)
OK=('publicdomain','licenses/by/','licenses/by-sa/')
L=json.load(open(ROOT+'/data/raw/opentree_taxa.json'))
def node(name):
    r=get(A+f'nodes?build={B}&filter_name={q(name.lower())}&page=0&embed_items=true')
    it=r.get('_embedded',{}).get('items',[])
    return it[0] if it else None
def images(n,clade):
    u=n['uuid']; r=get(A+f'images?build={B}&filter_{"clade" if clade else "node"}={u}&page=0&embed_items=true')
    out=[]
    for x in r.get('_embedded',{}).get('items',[]):
        l=x['_links']; lic=l['license']['href']
        if any(k in lic for k in OK): out.append({'uuid':x['uuid'],'title':l['self'].get('title'),'attribution':x.get('attribution'),'contributor':l['contributor']['title'],'licence':lic,'svg':(l.get('vectorFile')or{}).get('href'),'shows':[y.get('title') for y in l.get('nodes',[])],'page':f"https://www.phylopic.org/images/{x['uuid']}"})
    return [x for x in out if x['svg']]
PREF={'trilobite':['Trilobita'],'graptolite':['Graptoloidea','Graptolithina'],'belemnite':['Belemnitida','Belemnoidea','Coleoidea'],'mosasaurus':['Mosasauridae','Mosasauroidea'],'glossopteris':['Glossopteridales','Glossopteridaceae'],'paleopyrenomycites':['Pezizomycotina','Ascomycota'],'ammonite':['Ammonitida','Ammonoidea'],'prochlorococcus':['Synechococcus','Cyanobacteria']}
OVERRIDE={'human':'2b4c32f6-99d0-43ba-9180-8013aa5bccd2'}  # the default hit was another Homo species
HOMONYM={'glossopteris'}   # PhyloPic's "Glossopteris" is a living fern
def f(s):
    if s['id']=='glossopteris': return {'match':None,'images':[]}  # only a distant living plant available
    if s['id'] in OVERRIDE:
        x=get(A+f"images/{OVERRIDE[s['id']]}?build={B}"); l=x['_links']; u=x['uuid']
        return {'match':s['name'],'images':[{'uuid':u,'title':l['self']['title'],'attribution':x.get('attribution'),'contributor':l['contributor']['title'],'licence':l['license']['href'],'svg':l['vectorFile']['href'],'page':'https://www.phylopic.org/images/'+u}]}
    own=[] if s['id'] in HOMONYM else [s['name'],s['name'].split()[0]]
    names=own+PREF.get(s['id'],[])
    names+=[l['name'] for l in (L[s['id']]['lineage'] or [])[:18] if l['name'] not in names]
    for nm in names:
        n=node(nm)
        if not n: continue
        im=images(n,False)
        if not im or nm!=s['name']: im=im+[x for x in images(n,True) if x not in im]
        if im:
            im.sort(key=lambda x:(x['title']!=s['name'],s['name'].split()[0] not in (x['title'] or ''),'zero' not in x['licence'] and 'mark' not in x['licence']))
            return {'match':nm,'images':im[:3]}
    return {'match':None,'images':[]}
R=pmap(f,S,6); os.makedirs(ROOT+'/data/img/silhouettes',exist_ok=True); out={}
def dl(x):
    s,r=x
    if not r.get('images'): return None
    im=r['images'][0]; d=get(im['svg'],raw=True); assert b'<svg' in d[:3000]
    open(f"{ROOT}/data/img/silhouettes/{s['id']}.svg",'wb').write(d); t=im['title'] or ''
    rel='species' if t==s['name'] or t.startswith(s['name']+' ') or (s['id'],t) in {('fruit-fly','Sophophora melanogaster'),('australopithecus','Praeanthropus afarensis'),('dog','Canis familiaris familiaris')} else ('same genus' if t.split(' ')[0]==s['name'].split(' ')[0] else 'relative')
    return {**{k:im[k] for k in('title','attribution','contributor','licence','page')},'file':f"img/silhouettes/{s['id']}.svg",'match':rel,'bytes':len(d)}
Q=pmap(dl,list(zip(S,R)),6)
for s,r,q in zip(S,R,Q):
    out[s['id']]=q
    if not q or '_error' in q or q['match']!='species': print(s['id'],r.get('match'),q and (q.get('_error') or (q['title'],q['match'])),r.get('_error',''))
save('raw/phylopic_candidates.json',{s['id']:r for s,r in zip(S,R)}); save('silhouettes.json',out)
import collections;print(collections.Counter((q or {}).get('match') for q in Q),sum((q or {}).get('bytes',0) for q in Q))
