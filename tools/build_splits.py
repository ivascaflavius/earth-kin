# Published split ages only. Vertebrates are read from the CC0 Irisarri et al. 2017 time tree; the rest are typed from papers, each with the passage it came from.
from common import *
import re
s=open(ROOT+'/data/raw/papers/irisarri2017_vertebrate_chronogram.tre').read().strip().rstrip(';');i=0
def node(up=None):
    global i
    n={'c':[],'up':up}
    if s[i]=='(':
        i+=1
        while True:
            n['c'].append(node(n)); i+=1
            if s[i-1]==')': break
    j=i
    while i<len(s) and s[i] not in ',()': i+=1
    a=s[j:i].split(':');n['l']=a[0];n['b']=float(a[1]) if len(a)>1 else 0;return n
r=node();leaf={}
def age(n):
    if not n['c']: leaf[n['l']]=n;n['a']=0
    else:n['a']=max(age(c)+c['b'] for c in n['c'])
    return n['a']
age(r)
def mrca(a,b):
    A=[];n=leaf[a]
    while n:A.append(id(n));n=n['up']
    n=leaf[b]
    while id(n) not in A:n=n['up']
    return n
V={'gnathostomata':('Carcharodo','Homo_sapie'),'bony-vertebrates':('Danio_reri','Homo_sapie'),'actinopterygii':('Danio_reri','Takifugu_r'),'sarcopterygii':('Latimeria_','Homo_sapie'),'lungfish-tetrapods':('Neoceratod','Homo_sapie'),'tetrapoda':('Xenopus_tr','Homo_sapie'),'living-amphibians':('Ambystoma_','Rana_chens'),'amniota':('Gallus_gal','Homo_sapie'),'sauropsida':('Anolis_car','Gallus_gal'),'lepidosauria':('Sphenodon_','Anolis_car'),'archosauria':('Crocodylus','Gallus_gal'),'aves':('Struthio_c','Gallus_gal'),'neognathae':('Gallus_gal','Taeniopygi'),'mammalia':('Ornithorhy','Homo_sapie'),'theria':('Macropus_e','Homo_sapie'),'placentalia':('Loxodonta_','Homo_sapie'),'boreoeutheria':('Canis_fami','Homo_sapie'),'euarchontoglires':('Mus_muscul','Homo_sapie'),'carnivora':('Canis_fami','Felis_catu')}
o={}
for k,(a,b) in V.items():
    n=mrca(a,b);h,l=map(float,n['l'].split('_')) if '_' in n['l'] else (None,None)
    o[k]={'mean':round(n['a'],1),'lo':l and round(l,1),'hi':h and round(h,1),'src':'irisarri-2017','basis':f'time-tree node joining {a} and {b}; living members only'}
def p(k,hi,lo,src,b,**x): o[k]={'mean':None,'lo':lo,'hi':hi,'src':src,'basis':b,**x}
o['actinopterygii'].update(mean=None,lo=59.7,hi=297.3,basis='Debated: two time trees in the same data set give 117 (60-191) and 277 (244-297) Ma for zebrafish and pufferfish. Range covers both.')
B='betts-2018';M='morris-2018';D='dosreis-2015'
p('life',4519,4477,B,'LUCA, joint 95% credibility interval (Results). Older than most other estimates: treat as debated')
p('cyanobacteria',1947,1023,B,'Crown Cyanobacteria (Discussion)');p('eukaryota',1842,1210,B,'Crown Eukaryota (Discussion)')
p('opisthokonta',1707,1125,B,'Discussion');p('archaeplastida',1667,1118,B,'Discussion');p('sar',1645,1115,B,'Discussion')
m='Table 2, 95% HPD, bryophytes monophyletic'
for k,h,l in(('chloroplastida',972.4,669.9),('streptophyta',890.9,629.1),('embryophyta',514.8,473.5),('euphyllophyta',437.6,402.2),('ferns-horsetails',411.5,384.9),('spermatophyta',365.0,330.9),('acrogymnospermae',337.2,308.4),('magnoliopsida',246.5,197.5),('mesangiospermae',180.4,139.5),('eudicotyledons',125.0,119.7)): p(k,h,l,M,m)
p('vascular-total',450.8,431.2,M,m+'; crown Tracheophyta. Cooksonia and Rhynia may sit just outside it')
d='Table 1, composite 95% HPD'
for k,h,l in(('metazoa',833.5,649.8),('bilateria',688.3,595.7),('deuterostomia',662.3,587.2),('chordata',635.7,555.4),('vertebrata',533.8,459.3),('protostomia',653.1,578.1),('mollusca',550.3,538.3),('ecdysozoa',628.9,566.5),('arthropoda',560.7,530.8),('mandibulata',536.1,523.4)): p(k,h,l,D,d)
# --- added 2026-12-22: remaining branches. kind: interval95 (default) | calibration (fossil minimum and soft maximum) | points (spread of point estimates) | combined (two published intervals)
MA='mahendrarajah-2023';BE='benton-2015';W='wang-2016';F='fungi-2025'
p('bacteria',4490,4050,MA,'Last bacterial common ancestor, 4.49-4.05 Ga (Results)')
p('proteobacteria',4490,2120,MA,'Limits only, not an estimate: younger than crown Bacteria, older than the split of mitochondria from Alphaproteobacteria (2.58-2.12 Ga)',kind='derived')
p('archaea-and-eukaryotes',3950,3370,MA,'Last archaeal common ancestor, 3.95-3.37 Ga (Results)')
p('asgard-and-eukaryotes',3050,2190,MA,'Debated: 2.67-2.19 Ga in this study, 3.05-2.79 Ga in kay-2026. Range covers both',kind='combined',also=['kay-2026'])
p('amoebozoa',1795,1045,'amoebozoa-2025','Origin of Amoebozoa, 95% HPD across analyses (Results); means 1607-1298')
p('fungi',1401,896,F,'Crown Fungi (Abstract)');p('mucoromycota',1213,678,F,'Results')
p('ascomycota',940,577,F,'Results');p('dikarya',1114,701,F,'Results. Debated: garnica-2016 gives 452-638, mean 493',also=['garnica-2016'])
for k,h,l in(('cnidaria',641.8,531.5),('olfactores',600.0,516.3),('ambulacraria',603.1,534.1),('pancrustacea',522.8,514.0)):p(k,h,l,D,d)
p('lophotrochozoa',595.1,552.2,D,d+'; annelid-mollusc split, lamp shells not sampled')
p('chelicerata',526.3,415.7,D,'Table 1: between the sea spider split (497.4-526.3) and the mite-spider split (415.7-492.5); horseshoe crab-spider split itself not in the table',kind='combined')
p('echinodermata',549,509,BE,'Node 14, crown Echinodermata',kind='calibration')
for k,m_,h,l,n in(('insecta',401,418,384,'Pterygota, winged insects: the griffenfly joins here'),('holometabola',354,378,329,'Holometabola'),('beetles-flies-butterflies',341,365,317,'Neuropteroidea + Mecopterida'),('flies-butterflies',313,344,292,'Mecopterida')):
    p(k,h,l,W,'Table of node ages, first model, 95% HPD: '+n); o[k]['mean']=m_
p('cephalopoda',None,None,'tanner-2017','Nautilus-coleoid split at about 415 Ma (Introduction/Results). Interval not in the readable text, so lo and hi are derived bounds',kind='derived');o['cephalopoda']['mean']=415
p('therapsida',281.96,258.09,'therapsid-2026','Between Therapsida (275.54-281.96 in three analyses) and Cynodontia (258.09-259.37)',kind='points')
p('cynodontia',259.37,258.09,'therapsid-2026','Point estimates from two analyses; the paper gives no interval in its text',kind='points')
p('elephantidae',8.8,6.6,'rohland-2007','African elephant against Asian elephant and mammoth, 95% interval');o['elephantidae']['mean']=7.6
p('homininae',10,6.5,BE,'Node 87, chimpanzee-human',kind='calibration')
p('homo',.765,.55,'morocco-2026','Last common ancestor of living people, Neanderthals and Denisovans, palaeogenetic range (Abstract)',kind='points')
p('laurasiatheria',88.29,67.9,'foley-2023','95% interval over the splits between its orders, means 73.6-81.6 (Results)')
p('artiodactyla',66,52.4,'mcgowen-2020','Hippo-whale split. Calibration limits from the table; mean from the Discussion',kind='calibration');o['artiodactyla']['mean']=53.92
p('squamata',213,176,'jones-2013','Crown Squamata (Abstract). Debated: evo-squamates-2025 gives 214.6',also=['evo-squamates-2025']);o['squamata']['mean']=193
def pct(f,key):
    v=sorted(float(x) for l in open(ROOT+'/data/raw/papers/'+f) if re.sub(r'tree\.\d+\.node\.|\.ages','',l.split(',')[0].strip('"')).lower()==key for x in l.strip().split(',')[1:])
    q=lambda a:v[int(a*(len(v)-1))]; return q(.025),q(.975)
for k,key,t in(('dinosauria','dino','Tyrannosaurus-Triceratops'),('avialae','arc','Archaeopteryx-Vegavis')):
    a,b=pct('lloyd2016_cal3_dates.txt',key),pct('lloyd2016_hedman_dates.txt',key)
    p(k,round(max(a[1],b[1]),1),round(min(a[0],b[0]),1),'lloyd-2016',f'{t} node. 95% ranges computed from the archived sampled dates: {a[0]:.1f}-{a[1]:.1f} (cal3) and {b[0]:.1f}-{b[1]:.1f} (Hedman). Range covers both',kind='combined')
p('paraves',171.26,153.0,'zhang-wang-2019','Root of the tree, birds and dromaeosaurs, 95% HPD');o['paraves']['mean']=162.56
p('neoaves',68.9,66.2,'stiller-2024','First split inside Neoaves, 95% credible interval');o['neoaves']['mean']=67.4
o['metazoa']['basis']+='. Debated: carlisle-2024 gives 587-608 for the same split';o['metazoa']['also']=['carlisle-2024']
for v in o.values(): v.setdefault('kind','interval95')
events={'mitochondria':{'hi':2053,'lo':1210,'src':B,'basis':'Abstract'},'chloroplast':{'hi':1774,'lo':1118,'src':B,'basis':'Discussion'}}
# check the typed dos Reis rows against the downloaded table
t=get('https://www.ncbi.nlm.nih.gov/research/bionlp/RESTful/pmcoa.cgi/BioC_json/PMC4651906/unicode');t=t[0] if isinstance(t,list) else t
tb=' '.join(x['text'] for x in t['documents'][0]['passages'] if x['infons'].get('type')=='table')
for k,n in dict(metazoa='Metazoa',bilateria='Bilateria',deuterostomia='Deuterostomia',chordata='Chordata',vertebrata='Vertebrata',protostomia='Protostomia',mollusca='Mollusca',ecdysozoa='Ecdysozoa',arthropoda='Euarthropoda',mandibulata='Mandibulata').items():
    q=re.search(r'\d+\s+'+n+r'\s+([\d.\s]+)',tb); v=q.group(1).split() if q else []; print(n,'OK' if v[-3:-1]==[str(o[k]['lo']),str(o[k]['hi'])] else ('CHECK',v,o[k]['lo'],o[k]['hi']))
save('splits.json',{'unit':'Ma','note':'kind says what lo and hi are: interval95, calibration, points, combined or derived. Mean is null where the paper gives only a range.','splits':o,'endosymbiosis':events})
for k,v in o.items():print(k,v['mean'],v['lo'],v['hi'],v['src'])
