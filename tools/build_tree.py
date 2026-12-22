# clades.txt + species.txt + database lineages -> tree.json draft + a support report for every clade/tip pair
from common import *
import re
S={s['id']:s for s in species()}; O=json.load(open(ROOT+'/data/raw/opentree_taxa.json')); B=json.load(open(ROOT+'/data/raw/pbdb_taxa.json'))
SY={'Eukaryota':['Eukaryota','Eukaryotes'],'Proteobacteria':['Pseudomonadota'],'Cyanobacteria':['Cyanobacteriota'],'Holometabola':['Endopterygota'],'Magnoliopsida':['Angiospermae','Angiospermophyta','Angiosperms'],'Metazoa':['Animalia'],'Arthropoda':['Euarthropoda'],'Sauropsida':['Reptilia','Eureptilia'],'Artiodactyla':['Cetartiodactyla','Whippomorpha','Artiofabula'],'Spermatophyta':['Spermatopsida','Spermatophytina'],'Chloroplastida':['Viridiplantae'],'Embryophyta':['Plantae'],'Synapsida':['Theromorpha'],'Tetrapoda':['Tetrapodomorpha']}
del SY['Embryophyta'],SY['Tetrapoda'],SY['Synapsida']
N={};st=[];slug=lambda n:re.sub('[^a-z0-9]+','-',n.lower()).strip('-')
for l in open(HERE+'/clades.txt',encoding='utf8'):
    if not l.strip(): continue
    d=len(l)-len(l.lstrip()); l=l.strip(); st=st[:d]
    if l[0]=='@':
        for t in l.replace('@','').split():
            s=S[t]; assert t not in N; ot=(O[t]['matches'] or [{}])[0]; pb=B.get(t,{})
            N[t]={'id':t,'parent':st[-1],'name':s['name'],'common':s['common'],'tip':True,'group':s['group'],'status':s['status'],'ott':ot.get('ott'),'pbdb':pb.get('taxon_no')}
        continue
    n,c=l.split('|'); un=n[0]=='~'; i=n[1:] if un else slug(n); assert i not in N,i
    N[i]={'id':i,'parent':st[-1] if st else None,'name':None if un else n,'common':c}; st.append(i)
assert {k for k,v in N.items() if v.get('tip')}==set(S)
rep=[]
for t in S:
    ol={x['name'] for x in (O[t].get('lineage') or [])}; pl={x[0] for x in B.get(t,{}).get('parents',[])}; p=N[t]['parent']; ok=[];no=[]
    while p:
        c=N[p]
        if c['name'] and c['name']!='Life':
            nm={c['name'],*SY.get(c['name'],[])}; w=('O' if nm&ol else '')+('P' if nm&pl else ''); (ok if w else no).append(c['name']+(':'+w if w else ''))
        p=c['parent']
    N[t]['placement']={'supported':ok,'unsupported':no}
save('raw/tree_draft.json',list(N.values()))
import collections
c=collections.Counter(x for t in S for x in N[t]['placement']['unsupported']); print('nodes',len(N),'clades',len(N)-len(S)); print('unsupported clade counts',c.most_common(60))
print('tips with nearest named clade unsupported',[(t,N[t]['placement']['unsupported'][:3]) for t in S if N[t]['placement']['unsupported']])
