# Joins everything into the runtime files: tree.json, events.json, daylength.json, oxygen.json, places.json, sources.json
from common import *
import re,pygplates
J=lambda p:json.load(open(ROOT+'/data/'+p)); N=J('raw/tree_draft.json'); SP=J('splits.json'); G=J('raw/pbdb_taxa.json'); SS=J('raw/pbdb_species.json'); OCC=json.load(open(CACHE+'/pbdb_all.json')); D='2026-12-22'
by={n['id']:n for n in N}; rep={'ranges_to_review':{},'no_fossil_range':[],'no_split':[],'conflicts':[],'placement':{}}
for n in N:
    if n.get('tip'):
        g=G.get(n['id']); s=SS.get(n['id']); s=s if s and s.get('firstapp_max_ma') is not None else None
        r=s or (g if g and g.get('firstapp_max_ma') is not None else None); why=[]
        n['first']=n['last']=n['rangeOf']=None; n['src']=[]
        if r:
            n['first']=[r['firstapp_max_ma'],r['firstapp_min_ma']]; n['last']=[0,0] if n['status']=='living' else [r['lastapp_max_ma'],r['lastapp_min_ma']]
            n['rangeOf']=r.get('accepted_name') or r['taxon_name']; n['src']=['pbdb']; n['pbdb']=r['taxon_no']
            if not s: why.append('genus-level range, not this species')
            if (r.get('n_occs') or 0)<3: why.append(f"only {r.get('n_occs')} record(s)")
            o=[x for x in OCC.get(n['id'],{}).get('occs',{}).get('records',[]) if x.get('max_ma') is not None and (not s or str(x.get('accepted_name','')).split(' (')[0]==str(s['accepted_name']).split(' (')[0])]
            col=sorted({(x['max_ma'],x['collection_no']) for x in o},reverse=True)
            if len(col)>2 and col[0][0]>0 and (col[0][0]-col[1][0])/col[0][0]>.1: why.append(f'oldest age rests on one locality ({col[0][0]} Ma; next is {col[1][0]} Ma)')
            low=sorted({(x['min_ma'],x['collection_no']) for x in o}) 
            if n['status']!='living' and len(low)>2 and low[1][0]>0 and (low[1][0]-low[0][0])/low[1][0]>.1: why.append(f'youngest age rests on one locality ({low[0][0]} Ma; next is {low[1][0]} Ma)')
            if n['first'][0]-n['first'][1]>.15*n['first'][0]: why.append(f"first record dated only to {n['first'][0]}-{n['first'][1]} Ma")
        else:
            if n['status']=='living': n['last']=[0,0]
            rep['no_fossil_range'].append(n['id'])
        if why: rep['ranges_to_review'][n['id']]=why
        n['checked']=False
        n['conf']=None
    else:
        q=SP['splits'].get(n['id']); n['split']={k:q[k] for k in('mean','lo','hi')} if q else None; n['src']=[q['src'],*q.get('also',[])] if q else []; n['conf']=None
        if q:n['splitBasis']=q['basis'];n['splitKind']=q['kind']
        elif n['id'] : rep['no_split'].append(n['id'])
# Ranges replaced after reading a paper: first, last (None = keep), what the date is for, source, basis
FIX={
'human':([.349,.281],None,'Homo sapiens','mounier-2019','Jebel Irhoud, 315 +/- 34 ka (Table). Its place in our species is debated'),
'neanderthal':([.43,.43],[.041,.0408],'Neanderthal line, including Sima de los Huesos','neanderthal-2025','Sima de los Huesos about 430 ka; late Neanderthals to 40.8 ka (Methods)'),
'chimpanzee':([.5,.5],None,'Pan (teeth from Kenya)','pan-2022','Kapthurin teeth, about 500,000 years (Discussion)'),
'australopithecus':(None,[2.95,2.95],None,'ledi-2026','Australopithecus afarensis not known after 2.95 Ma (Introduction). First date is still the database one'),
'woolly-mammoth':([.8,.6],[.004,.004],'Mammuthus primigenius','chang-2017','Woolly features appear in Asia about 800-600 ka; last on Wrangel Island 4,000 years ago (wrangel-2017)'),
'dog':([.0158,.0142],None,'Canis lupus familiaris','dogs-2026','Oldest dogs known from ancient DNA: 15,800 to 14,200 years ago (Abstracts of two 2026 papers)'),
'basilosaurus':([41.03,37.71],[37.71,33.9],'Basilosaurus','antar-2023','Bartonian to Priabonian (Introduction); stage limits from the ICS chart'),
'great-white':([5.333,5.333],None,'Carcharodon carcharias','whiteshark-2023','Modern teeth appear around the Miocene-Pliocene transition (Abstract); boundary age from the ICS chart'),
'megalodon':([15.9,11.6],[4.1,3.2],'Otodus megalodon','boessenecker-2019','First: middle Miocene, 15.9-11.6 Ma (pimiento-2014). Last: 3.6 Ma, estimates 4.1-3.2'),
'charnia':([574.83,573.51],None,'Charnia','carlisle-2024','Drook Formation, 574.17 +/- 0.66 Ma'),
'dickinsonia':([567,566],[566,538.8],'Dickinsonia','whitesea-2026','First appearance now about 567 to 566 Ma (Discussion). Last: some time before the end of the Ediacaran'),
'kimberella':([567,566],[566,538.8],'Kimberella','whitesea-2026','First appearance now about 567 to 566 Ma (Discussion). Last: some time before the end of the Ediacaran'),
'bangiomorpha':([1047,1047],[1047,1047],'Bangiomorpha pubescens','taphonomy-2021','Hunting Formation, about 1047 Ma (Discussion)')}
ALSO={'woolly-mammoth':['wrangel-2017'],'megalodon':['pimiento-2014'],'dog':['dogs-anatolia-2026'],'basilosaurus':['ics-chart'],'great-white':['ics-chart']}
FIX.update({
'coccolithophore':([.291,.291],None,'Emiliania huxleyi','bottner-2024','Known from 291,000 years ago to today in deep-sea mud (Results)'),
'rhynia':([409.3,404.9],[409.3,404.9],'Rhynia, from the Rhynie Chert only','strullu-2023','Rhynie Chert dated 407.1 +/- 2.2 Ma (Results)'),
'archaeopteris':([387.95,382.31],[365.2,358.86],'Archaeopteris','guo-2023','Givetian (Introduction) to Famennian (lu-2019, Discussion); stage limits from the ICS chart, last bound from the database'),
'glossopteris':([300,300],[252.6,252.3],'Glossopteris','prevec-2022','From about 300 Ma (Introduction) to its collapse before 252.3 Ma (fielding-2019, Abstract). The later records in the database are not used'),
'ginkgo':([170,170],None,'Ginkgo (genus)','ferrer-2023','Genus at least from the Jurassic, 170 Ma (Introduction, in passing)'),
'bracken':([55,55],None,'Pteridium (genus)','dinan-2023','Genus has a fossil record of more than 55 million years (Discussion, in passing). The database only goes back to 23 Ma'),
'archaefructus':([125,125],[125,125],'Archaefructus','zeng-2014','About 125 Ma (Introduction)'),
'oak':([56,56],None,'Quercus (genus)','kremer-2020','Fossil pollen from the Paleocene-Eocene boundary, 56 Ma (Introduction). For the genus, not English oak itself'),
'staghorn-coral':([55.8,55.8],None,'Acropora (genus)','shinzato-2020','Oldest Acropora fossil used for dating, 55.8 Ma (Methods). For the genus, not this species'),
'opabinia':([506.5,504.5],[506.5,504.5],'Opabinia regalis','pates-2022','Burgess Shale, Wuliuan (Figure 1); stage limits from the ICS chart'),
'horseshoe-crab':([83.6,72.2],None,'Limulus (genus)','lamsdell-2020','Limulus coffini is the only extinct species that surely belongs to the genus (Results); its age is from the database. An older claim of 148 Ma was moved to another genus'),
'honeybee':([35,35],None,'Apis (genus)','alqarni-2011','Earliest sure Apis fossils, about 35 Ma (Introduction). For the genus, not the western honeybee itself'),
'haikouichthys':([518,518],[518,518],'Haikouichthys ercaicunensis','tihelka-2022','Chengjiang biota, about 518 Ma (Introduction); the database places the species in its rock unit, the Yuanshan Formation'),
'dunkleosteus':([372.15,358.86],[372.15,358.86],'Dunkleosteus terrelli','engelman-2024','Famennian (Introduction); stage limits from the ICS chart'),
'seahorse':([12.8,11.6],None,'Hippocampus (genus)','li-2021','Youngest possible age of the oldest seahorse fossil 11.6 Ma (Methods); older bound from the database'),
'eusthenopteron':([382.31,372.15],[382.31,372.15],'Eusthenopteron foordi','doeland-2019','Frasnian, Escuminac Formation (Methods); stage limits from the ICS chart'),
'tiktaalik':([382.31,372.15],[382.31,372.15],'Tiktaalik roseae','lemberg-2021','Frasnian, about 375 Ma (Introduction); stage limits from the ICS chart'),
'acanthostega':([365,365],[365,365],'Acanthostega','estefa-2021','365 million years old (Introduction)'),
'ichthyostega':([365,360],[365,360],'Ichthyostega','strong-2025','About 360-365 Ma (Introduction)'),
'platypus':([3.8,3.8],None,'Ornithorhynchus (a fragment named O. agilis)','bino-2019','May be the oldest known record, about 3.8 Ma (Introduction)'),
'australopithecus':([3.7,3.7],[2.95,2.95],'Australopithecus afarensis','ekstrom-2025','From about 3.7 Ma (Introduction, in passing); not known after 2.95 Ma (ledi-2026, Introduction)'),
'horse':([.7,.6],None,'Equus ferus, the wild horse','cirilli-2022','First appears in western Eurasia about 0.7-0.6 Ma; no precise age available (species list)'),
'cat':([.0108,.009],None,'Cats living alongside people, Cyprus','vigne-2016','Cat remains from 10,800 years ago; burial with a person 9,500-9,000 years ago (Introduction). Wild ancestors are older'),
'pakicetus':([50,48.6],[50,48.6],'Pakicetus','nery-2013','Early Eocene, about 50 Ma (Introduction); older than 48.6 Ma (pozzi-2015, calibration table)'),
'ambulocetus':([48,48],[48,48],'Ambulocetus','gaudry-2017','48 Ma (Results, in passing)'),
'blue-whale':([1.9,1.9],None,'Balaenoptera musculus','wolf-2025','Oldest known fossil, around 1.9 Ma (Methods)'),
'tuatara':([19,16],None,'A close relative of the tuatara, St Bathans, New Zealand','hand-2015','St Bathans Fauna, 19-16 Ma, includes the oldest New Zealand fossil of the tuatara group (Introduction)'),
'komodo-dragon':([3.8,3.8],None,'Varanus komodoensis','hocknull-2009','Fossils from Australia, more than 3.8 Ma (Abstract)'),
'nile-crocodile':([11.63,2.58],None,'Crocodylus niloticus','rio-2021','Papers disagree: late Miocene (rio-2021, Discussion) or no older than the Quaternary (delfino-2020, Abstract). The range covers both'),
'triceratops':([67.81,66.93],[66.05,66],'Triceratops','roberts-2026','Base of the Hell Creek Formation, about 67.1 Ma (+0.71/-0.17) (Abstract). The genus is found through the whole formation (PMC4104892, seen as a search summary)'),
'tyrannosaurus':([68,68],[66,66],'Tyrannosaurus rex','wakabayashi-2025','About 68 to 66 Ma (Methods, in passing); latest Maastrichtian (dalman-2023, Introduction)'),
'parasaurolophus':([77,76],[77,76],'Parasaurolophus walkeri','gates-2021','Only the lower Dinosaur Park Formation, about 77-76 Ma (Introduction, Discussion)'),
'velociraptor':([75,71],[75,71],'Velociraptor mongoliensis, Djadokhta Formation','scarpetta-2024','Djadokhta Formation, 75-71 Ma, a tentative estimate (Appendix)'),
'dodo':(None,[.00036,.0003],None,'angst-2017','Became extinct between 1662 and 1693 (Introduction). First date is still the database one'),
'lungfish':([135,135],None,'Neoceratodus (genus)','bailes-2007','Genus known from the Lower Cretaceous, 135 Ma (Introduction, in passing). For the genus, not the living species')})
ALSO.update({'archaeopteris':['lu-2019','ics-chart','pbdb'],'glossopteris':['fielding-2019'],'opabinia':['ics-chart'],'horseshoe-crab':['pbdb'],'haikouichthys':['pbdb'],'dunkleosteus':['ics-chart'],'seahorse':['pbdb'],'eusthenopteron':['ics-chart'],'tiktaalik':['ics-chart'],'australopithecus':['ledi-2026'],'pakicetus':['pozzi-2015'],'nile-crocodile':['delfino-2020'],'triceratops':['ics-chart'],'tyrannosaurus':['dalman-2023']})
# Looked for a paper and found none that settles the range: what was found instead
OPEN={
'hippo':'Oldest confirmed European fossil 560,000-460,000 years (Cava Montanari, Rome). No readable source for the oldest African one',
'house-mouse':'Known beside people in the Levant about 14,500 years ago. No readable source for the oldest wild fossil',
'common-frog':'Early Miocene frogs from Germany belong to its species group, not surely to the species',
'liverwort':'Older relatives are known from the Triassic, but none is placed in this genus',
'horsetail':'The only record under this name is Mississippian, which looks like a mistake but is not confirmed',
'garden-spider':None,'lobster':None,'ladybird':None,'fruit-fly':None,'oyster':None,'nautilus':None,'stonewort':None,'sago-cycad':'Early Cenozoic leaves from China have been placed in the genus, but that is doubted','giant-sequoia':None,
'lingula':None,'sea-urchin':None,'starfish':None,'cephalaspis':None,'axolotl':None,'red-kangaroo':None,'armadillo':None,'african-elephant':None,'indohyus':None,'green-turtle':None,'ostrich':'Eggshell from Laetoli is older, but its species is not settled in the papers read','chicken':None,'emperor-penguin':None,'raven':None}
for k,(a,z,of,sr,b) in FIX.items():
    n=by[k]; n['databaseRange']={'first':n['first'],'last':n['last'],'rangeOf':n['rangeOf']}
    if a:n['first']=a
    if z:n['last']=z
    if of:n['rangeOf']=of
    n['src']=([] if a and (z or n['status']=='living') else ['pbdb'])+[sr]+ALSO.get(k,[]); n['rangeBasis']=b
    if a: rep['ranges_to_review'].pop(k,None); n['checked']=True
    if k in rep['no_fossil_range']: rep['no_fossil_range'].remove(k)
# Fossil pins must fit the corrected ranges
SI=J('sites.json'); rep['pins_removed']={}
REDATED={'rhynia','opabinia','pakicetus','ambulocetus','haikouichthys'} # same rocks, better date: keep the pins
for k in FIX:
    if k not in SI['tips']: continue
    t=SI['tips'][k]; a=by[k]['first'][0]; z=by[k]['last'][1]; keep=[x for x in t['sites'] if k in REDATED or (x['min']<=a and x['max']>=z)]
    for x in keep: x['max'],x['min']=(a,z) if k in REDATED else (min(x['max'],a),max(x['min'],z))
    if len(keep)<len(t['sites']): rep['pins_removed'][k]=len(t['sites'])-len(keep)
    t['sites']=keep
print('pins removed',rep['pins_removed'],'left',sum(len(x['sites']) for x in SI['tips'].values()),'species',sum(bool(x['sites']) for x in SI['tips'].values()))
save('sites.json',SI)
# Independent screen: numeric ranges in Wikipedia infoboxes. Only used to raise a flag, never to set a date.
W=J('raw/wikipedia_ranges.json')
for k,w in W.items():
    m=re.search(r'(?i)(?:fossil|geological|temporal)[ _]*range(?:/linked)?\s*\|\s*(\d+(?:\.\d+)?)',(w or {}).get('range') or ''); n=by[k]
    if not m or not n['first'] or n['checked']: continue
    v=float(m[1])
    if v>n['first'][0]*1.1 or v<n['first'][1]*.9: rep['ranges_to_review'].setdefault(k,[]).append(f"Wikipedia gives a first record of {v} Ma, outside {n['first'][0]}-{n['first'][1]} Ma")
for k,v in OPEN.items():
    if k in rep['ranges_to_review'] and not by[k]['checked']: by[k]['rangeNote']='Searched for a published range on 2026-12-22 and found none that settles it.'+(f' {v}.' if v else '')
rep['searched_not_settled']=[k for k in OPEN if k in rep['ranges_to_review']]
for k in rep['no_fossil_range']: by[k]['rangeNote']='No dated fossil record under this name in the Paleobiology Database. This does not prove that none exists.'
# Branches no study dates: limits only. Older limit = nearest dated branch above; younger limit = oldest sound fossil or dated branch inside it
kids={}
for n in N: kids.setdefault(n['parent'],[]).append(n)
def low(i):
    v=[]
    for c in kids.get(i,[]):
        if c.get('tip'):
            if not c['first']: continue
            bad=any('oldest age rests' in w or 'genus-level' in w or 'dated only' in w for w in rep['ranges_to_review'].get(c['id'],[]))
            v.append((c['last'][1] if bad else c['first'][1],c['id']))
        else:
            if c.get('split') and c['split']['lo'] is not None and c.get('splitKind')!='derived': v.append((c['split']['lo'],c['id']))
            else: v.append(low(c['id']))
    return max(v,default=(0,None))
rep['derived']={}
for n in N:
    if n.get('tip') or (n.get('split') and n['split']['lo'] is not None): continue
    p=by.get(n['parent'])
    while p and (not p.get('split') or p.get('splitKind')=='derived'): p=by.get(p['parent'])
    lo,w=low(n['id']); hi=p['split']['hi']
    if not lo or lo>hi: rep['no_split_left']=rep.get('no_split_left',[])+[n['id']]; n['split']=None; continue
    old=n.get('split') or {}; n['split']={'mean':old.get('mean'),'lo':lo,'hi':hi}; n['splitKind']='derived'
    n['splitBasis']=(n.get('splitBasis','')+f" Limits only, not an estimate: older than {w}, younger than the branch {p['id']}").strip()
    n['src']=sorted({*n['src'],*by[w]['src'],*p['src']}); rep['derived'][n['id']]=[hi,lo]
rep['no_split']=rep.pop('no_split_left',[])
for n in N:
    p=by.get(n['parent'])
    while p and not p.get('split'): p=by.get(p['parent'])
    if not p: continue
    a=n['first'][1] if n.get('tip') and n['first'] else (n['split']['lo'] if n.get('split') else None)
    if a is not None and a>p['split']['hi']: rep['conflicts'].append(f"{n['id']}: at least {a} Ma, but the branch above it ({p['id']}) is dated {p['split']['lo']}-{p['split']['hi']} Ma")
    if n.get('placement'):
        u=n.pop('placement'); rep['placement'][n['id']]=u
for n in N:
    if n.get('tip') and rep['placement'].get(n['id'],{}).get('unsupported'): n['placementUnchecked']=rep['placement'][n['id']]['unsupported']
save('tree.json',{'status':'Species list approved 2026-12-22. Dates and tree shape are still a draft','unit':'Ma','note':'first/last are [older bound, younger bound] of the oldest/youngest record. splitKind says what split lo/hi are: interval95, calibration, points, combined, or derived (limits only: draw these faint, never as a date). null = no source read yet. conf is for a person to set.','nodes':N}); save('raw/review_flags.json',rep)
X='broadfoot-table'
ev=[
{'id':'end-ordovician','type':'extinction','title':'End-Ordovician extinction','from':445.2,'to':443.1,'speciesLossPct':[86,86],'causes':['glaciation','sea level change','possible volcanic trigger'],'src':['barnosky-2011','harper-2023','ics-chart']},
{'id':'late-devonian','type':'extinction','title':'Late Devonian extinction','from':372.15,'to':372.15,'speciesLossPct':[75,75],'causes':['climate and sea level change','loss of oxygen in the sea','volcanic activity'],'src':['barnosky-2011','ics-chart'],'note':'The table puts the date at about 359 Ma, the end of the period; the spec uses 372.15 Ma (Frasnian-Famennian). Say which event is meant.'},
{'id':'end-permian','type':'extinction','title':'End-Permian extinction','from':251.902,'to':251.902,'speciesLossPct':[81,96],'causes':['volcanic activity','loss of oxygen in the sea','sea level change'],'src':['stanley-2016','barnosky-2011','ics-chart'],'note':'81% is for marine species only and is the newer estimate (Stanley 2016).'},
{'id':'end-triassic','type':'extinction','title':'End-Triassic extinction','from':201.4,'to':201.4,'speciesLossPct':[80,80],'causes':['volcanic activity','sea level change','loss of oxygen in the sea'],'src':['barnosky-2011','ics-chart']},
{'id':'end-cretaceous','type':'extinction','title':'End-Cretaceous extinction','from':66.0,'to':66.0,'speciesLossPct':[76,76],'causes':['asteroid impact','sea level fall','climate change'],'src':['barnosky-2011','ics-chart']},
{'id':'great-oxidation','type':'environment','title':'Oxygen builds up in the air','from':2400,'to':2400,'approx':True,'src':['betts-2018']}]
for i,t,k in(('last-common-ancestor','Last common ancestor of everything alive','life'),('complex-cells','Living complex cells share an ancestor','eukaryota'),('animals','Living animals share an ancestor','metazoa'),('land-plants','Living land plants share an ancestor','embryophyta'),('flowers','Living flowering plants share an ancestor','magnoliopsida'),('four-limbs','Living four-limbed animals share an ancestor','tetrapoda')):
    q=SP['splits'][k]; ev.append({'id':i,'type':'origin','title':t,'from':q['hi'],'to':q['lo'],'node':k,'src':[q['src']]})
for i,t,k in(('mitochondria','Bacteria move in and become mitochondria','mitochondria'),('chloroplasts','Cyanobacteria move in and become chloroplasts','chloroplast')):
    q=SP['endosymbiosis'][k]; ev.append({'id':i,'type':'origin','title':t,'from':q['hi'],'to':q['lo'],'src':[q['src']]})
save('events.json',{'status':'14 of about 30 planned events; texts not written','missing':['Snowball Earth ice ages','other ice ages','Chicxulub impact detail','supercontinents','our species','Great Ordovician diversification','Cambrian explosion'],'events':sorted(ev,key=lambda e:-e['from'])})
save('daylength.json',{'unit':'hours','note':'Methods disagree. Show the points with their errors. ages in Ma.','points':[
{'age':0,'hours':24.0,'err':0,'method':'today','src':None},
{'age':70,'hours':23.5,'err':None,'method':'daily layers in a fossil shell, 372 days a year','src':'agu-2020'},
{'age':650,'hours':20.94,'err':None,'method':'cyclostratigraphy model','src':'cyclo650-2024'},
{'age':650,'hours':21.9,'err':.4,'method':'tidal layers, Elatina; dated 640 Ma in the text and 650 Ma in the table of the paper read','src':'daher-2021'},
{'age':755,'hours':18.9,'err':1,'method':'tidal layers, Big Cottonwood; interpretation disputed','src':'daher-2021'},
{'age':1100,'hours':18.9,'err':.4,'method':'cyclostratigraphy, Nanfen','src':'cyclo-meso-2024'},
{'age':1215,'hours':18.86,'err':.17,'method':'cyclostratigraphy, Yemahe','src':'cyclo-meso-2024'},
{'age':1480,'hours':18.12,'err':.19,'method':'cyclostratigraphy, Wumishan','src':'cyclo-meso-2024'},
{'age':1634,'hours':17.82,'err':.15,'method':'cyclostratigraphy, Chuanlinggou','src':'cyclo-meso-2024'},
{'age':2449,'hours':18.8,'err':1.1,'method':'banded iron layers, Weeli Wolli','src':'daher-2021'},
{'age':2460,'hours':16.9,'err':.2,'method':'cyclostratigraphy, Joffre','src':'bif-2022'}],
'model':{'from':2200,'to':600,'hours':19.5,'src':'thermal-tide-2023','note':'Most likely model: day length stuck near 19.5 hours'},
'unverified':[{'age':400,'hours':22,'why':'no readable source found'},{'age':'1000-2000','hours':19,'why':'Mitchell & Kirscher 2023: its page needs idp.nature.com, which is blocked'}]})
K='krause-2018'
save('oxygen.json',{'unit':'% of the atmosphere','note':'Broad ranges stated in one paper (GEOCARBSULFOR model and proxies). Not a digitised curve. Gaps are deliberate.','bands':[
{'from':538.8,'to':460,'lo':2,'hi':11,'src':K,'basis':'"oscillated between ~2 and 11% atm during the Cambrian to mid-Ordovician"; 460 is our rounding of mid-Ordovician'},
{'from':393,'to':393,'lo':14.5,'hi':14.5,'src':K,'basis':'nadir of ~14.5% in the mid-Devonian'},
{'from':300,'to':300,'lo':25,'hi':30,'src':K,'basis':'models broadly agree on a Permo-Carboniferous peak'},
{'from':247,'to':237,'lo':18.5,'hi':30,'src':K,'basis':'mid-Triassic: charcoal proxy ~18.5%, model ~30%. Disputed; ages are the ICS Middle Triassic'}],
'after300':{'min':18,'src':K,'basis':'"remained above ~18% atm thereafter"'},
'steps':[{'before':2400,'text':'almost none','status':'wording needs a source'},{'from':2400,'text':'a little, after the Great Oxidation at about 2.4 billion years ago','src':'betts-2018'}]})
P=CACHE+'/merdith2021/'; pp=pygplates.PlatePartitioner(pygplates.FeatureCollection(P+'StaticPolygons/shapes_static_polygons_Merdith_etal.gpml'),pygplates.RotationModel(P+'Rotations/1000_0_rotfile_Merdith_etal.rot')); pl=[]
for k,(lo,la) in json.load(open(CACHE+'/cities.json')).items():
    f=pp.partition_point(pygplates.PointOnSphere(la,lo)); f=f and f.get_feature(); pl.append({'name':k,'lon':round(lo,3),'lat':round(la,3),'plate':f.get_reconstruction_plate_id() if f else None,'crustFrom':min(9999,round(f.get_valid_time()[0],1)) if f else 0})
save('places.json',{'default':'Timișoara','source':'wikipedia-coords','places':pl}); print([p for p in pl if p['name']=='Timișoara'],'no plate',[p['name'] for p in pl if p['plate'] is None],'plates not in plates.json',{p['plate'] for p in pl}-{int(k) for k in J('plates.json')['plates']})
def S(i,c,u,l,**x): return {'id':i,'cite':c,'url':u,'licence':l,'read':D,**x}
L=[S('ics-chart','International Commission on Stratigraphy. International Chronostratigraphic Chart, version 2026-06.','https://github.com/i-c-stratigraphy/chart','CC BY 4.0'),
S('judd-2024','Judd et al. (2024). PhanDA: Phanerozoic temperature and CO2.','https://github.com/EJJudd/PhanDA','CC BY 4.0'),
S('merdith-2021','Merdith et al. (2021). Extending full-plate tectonic models into deep time: linking the Neoproterozoic and the Phanerozoic.','https://doi.org/10.5281/zenodo.13635864','CC BY 4.0'),
S('pbdb','The Paleobiology Database.','https://paleobiodb.org','CC BY 4.0 (announced at https://creativecommons.org/2013/12/19/paleobiology-database-now-cc-by/)'),
S('open-tree','Open Tree of Life, taxonomy ott3.7draft3, synthetic tree opentree16.1.','https://tree.opentreeoflife.org','Partly CC0, the rest released without a licence statement'),
S('phylopic','PhyloPic, build 564.','https://www.phylopic.org','Per image; see silhouettes.json'),
S('wikipedia-coords','Coordinates from English Wikipedia articles.','https://en.wikipedia.org','CC BY-SA 4.0'),
S('irisarri-2017','Irisarri et al. (2017). Phylotranscriptomic consolidation of the jawed vertebrate timetree (data).','https://zenodo.org/records/4931312','CC0'),
S('betts-2018','Betts et al. (2018). Integrated genomic and fossil evidence illuminates life\'s early evolution and eukaryote origin. Nature Ecology & Evolution 2, 1556-1562.','https://doi.org/10.1038/s41559-018-0644-x','facts cited'),
S('morris-2018','Morris et al. (2018). The timescale of early land plant evolution. PNAS.','https://doi.org/10.1073/pnas.1719588115','facts cited (article CC BY-NC-ND)'),
S('dosreis-2015','dos Reis et al. (2015). Uncertainty in the timing of origin of animals and the limits of precision in molecular timescales. Current Biology 25, 2939-2950.','https://doi.org/10.1016/j.cub.2015.09.066','facts cited'),
S('garnica-2016','Divergence times and phylogenetic patterns of Sebacinales (2016). PLOS ONE.','https://doi.org/10.1371/journal.pone.0149531','facts cited'),
S('stanley-2016','Stanley (2016). Estimates of the magnitudes of major marine mass extinctions in earth history. PNAS 113, E6325-E6334.','https://doi.org/10.1073/pnas.1613094113','facts cited'),
S('barnosky-2011',"Barnosky et al. (2011). Has the Earth's sixth mass extinction already arrived? Nature 471, 51-57. Table 1.",'https://ib.berkeley.edu/labs/barnosky/Barnosky%20et%20al%20Sixth%20Extinction%20Nature.pdf','facts cited'),
S('agu-2020','American Geophysical Union (2020). Ancient shell shows days were half-hour shorter 70 million years ago. Press release on de Winter et al.','https://news.agu.org/press-release/ancient-shell-shows-days-were-half-hour-shorter-70-million-years-ago/','facts cited'),
S('benton-2015','Benton et al. (2015). Constraints on the timescale of animal evolutionary history. Palaeontologia Electronica 18.1.1FC.','https://palaeo-electronica.org/content/fc-1','facts cited'),
S('mahendrarajah-2023','ATP synthase evolution on a cross-braced dated tree of life (2023). Nature Communications.','https://doi.org/10.1038/s41467-023-42924-w','CC BY 4.0'),
S('kay-2026','Dated gene duplications elucidate the evolutionary assembly of eukaryotes (2026). Nature.','https://doi.org/10.1038/s41586-025-09808-z','CC BY 4.0'),
S('amoebozoa-2025','Amoebozoan testate amoebae illuminate the diversity of heterotrophs and the complexity of ecosystems throughout geological time (2025). PNAS.','https://doi.org/10.1073/pnas.2319628121','facts cited'),
S('fungi-2025','A timetree of Fungi dated with fossils and horizontal gene transfers (2025). Nature Ecology & Evolution.','https://doi.org/10.1038/s41559-025-02851-z','facts cited'),
S('wang-2016','Fossil record of stem groups employed in evaluating the chronogram of insects (2016). Scientific Reports.','https://doi.org/10.1038/srep38939','CC BY 4.0'),
S('tanner-2017','Molecular clocks indicate turnover and diversification of modern coleoid cephalopods during the Mesozoic Marine Revolution (2017). Proceedings of the Royal Society B.','https://doi.org/10.1098/rspb.2016.2818','facts cited'),
S('therapsid-2026','Rethinking therapsid phylogeny through Bayesian and cladistic approaches (2026). Scientific Reports.','https://doi.org/10.1038/s41598-026-38195-2','facts cited'),
S('rohland-2007','Proboscidean mitogenomics: chronology and mode of elephant evolution using mastodon as outgroup (2007). PLOS Biology.','https://doi.org/10.1371/journal.pbio.0050207','facts cited'),
S('morocco-2026','Early hominins from Morocco basal to the Homo sapiens lineage (2026). Nature.','https://doi.org/10.1038/s41586-025-09914-y','CC BY 4.0'),
S('foley-2023','A genomic timescale for placental mammal evolution (2023). Science.','https://doi.org/10.1126/science.abl8189','facts cited'),
S('mcgowen-2020','Phylogenomic resolution of the cetacean tree of life using target sequence capture (2019). Systematic Biology.','https://doi.org/10.1093/sysbio/syz068','facts cited'),
S('jones-2013','Integration of molecules and new fossils supports a Triassic origin for Lepidosauria (2013). BMC Evolutionary Biology.','https://doi.org/10.1186/1471-2148-13-208','facts cited'),
S('evo-squamates-2025','Evolutionary rate incongruences in squamates reveal contrasting patterns of evolutionary novelties and innovation (2025). Systematic Biology.','https://doi.org/10.1093/sysbio/syaf067','facts cited'),
S('lloyd-2016','Lloyd et al. (2016). Probabilistic divergence time estimation without branch lengths (paper and data). Biology Letters.','https://zenodo.org/records/4943750','CC0 (data)'),
S('zhang-wang-2019','Bayesian tip dating reveals heterogeneous morphological clocks in Mesozoic birds (2019). Royal Society Open Science.','https://doi.org/10.1098/rsos.182062','facts cited'),
S('stiller-2024','Complexity of avian evolution revealed by family-level genomes (2024). Nature.','https://doi.org/10.1038/s41586-024-07323-1','CC BY 4.0'),
S('carlisle-2024','Ediacaran origin and Ediacaran-Cambrian diversification of Metazoa (2024). Science Advances.','https://doi.org/10.1126/sciadv.adp7161','facts cited'),
S('mounier-2019','Deciphering African late middle Pleistocene hominin diversity and the origin of our species (2019). Nature Communications.','https://doi.org/10.1038/s41467-019-11213-w','CC BY 4.0'),
S('neanderthal-2025','Semicircular canals shed light on bottleneck events in the evolution of the Neanderthal clade (2025). Nature Communications.','https://doi.org/10.1038/s41467-025-56155-8','facts cited'),
S('bottner-2024','Böttner et al. (2024). Extreme erosion and bulking in a giant submarine gravity flow.','https://doi.org/10.1126/sciadv.adp2584','facts cited'),
S('strullu-2023','Strullu-Derrien et al. (2023). A fungal plant pathogen discovered in the Devonian Rhynie Chert.','https://doi.org/10.1038/s41467-023-43276-1','facts cited'),
S('prevec-2022','Prevec et al. (2022). South African Lagerstätte reveals middle Permian Gondwanan lakeshore ecosystem in exquisite detail.','https://doi.org/10.1038/s42003-022-04132-y','facts cited'),
S('fielding-2019','Fielding et al. (2019). Age and pattern of the southern high-latitude continental end-Permian extinction constrained by multiproxy analysis.','https://doi.org/10.1038/s41467-018-07934-z','facts cited'),
S('ferrer-2023','Ferrer et al. (2023). Geographical and life-history traits associated with low and high species richness across angiosperm families.','https://doi.org/10.3389/fpls.2023.1276727','facts cited'),
S('dinan-2023','Dinan et al. (2023). The Distribution of Phytoecdysteroids among Terrestrial Vascular Plants: A Comparison of Two Databases and Discussion of the Implications for Plant/Insect Interactions and Plant Protection.','https://doi.org/10.3390/plants12040776','facts cited'),
S('zeng-2014','Zeng et al. (2014). Resolution of deep angiosperm phylogeny using conserved nuclear genes and estimates of early divergence times.','https://doi.org/10.1038/ncomms5956','facts cited'),
S('kremer-2020','Kremer et al. (2020). Oaks: an evolutionary success story.','https://doi.org/10.1111/nph.16274','facts cited'),
S('shinzato-2020','Shinzato et al. (2020). Eighteen Coral Genomes Reveal the Evolutionary Origin of Acropora Strategies to Accommodate Environmental Changes.','https://doi.org/10.1093/molbev/msaa216','facts cited'),
S('pates-2022','Pates et al. (2022). New opabiniid diversifies the weirdest wonders of the euarthropod stem group.','https://doi.org/10.1098/rspb.2021.2093','facts cited'),
S('lamsdell-2020','Lamsdell et al. (2020). The phylogeny and systematics of Xiphosura.','https://doi.org/10.7717/peerj.10431','facts cited'),
S('alqarni-2011','Alqarni et al. (2011). The indigenous honey bees of Saudi Arabia (Hymenoptera, Apidae, Apis mellifera jemenitica Ruttner): Their natural history and role in beekeeping.','https://doi.org/10.3897/zookeys.134.1677','facts cited'),
S('tihelka-2022','Tihelka et al. (2022). Was There a Cambrian Explosion on Land? The Case of Arthropod Terrestrialization.','https://doi.org/10.3390/biology11101516','facts cited'),
S('li-2021','Li et al. (2021). Genome sequences reveal global dispersal routes and suggest convergent genetic adaptations in seahorse evolution.','https://doi.org/10.1038/s41467-021-21379-x','facts cited'),
S('doeland-2019','Doeland et al. (2019). Tooth replacement in early sarcopterygians.','https://doi.org/10.1098/rsos.191173','facts cited'),
S('lemberg-2021','Lemberg et al. (2021). The feeding system of Tiktaalik roseae: an intermediate between suction feeding and biting.','https://doi.org/10.1073/pnas.2016421118','facts cited'),
S('estefa-2021','Estefa et al. (2021). New light shed on the early evolution of limb-bone growth plate and bone marrow.','https://doi.org/10.7554/eLife.51581','facts cited'),
S('strong-2025','Strong et al. (2025). Digital volumetric modeling reveals unique body plan experimentation in the Devonian tetrapod Ichthyostega.','https://doi.org/10.1016/j.isci.2025.112486','facts cited'),
S('bino-2019','Bino et al. (2019). The platypus: evolutionary history, biology, and an uncertain future.','https://doi.org/10.1093/jmammal/gyz058','facts cited'),
S('ekstrom-2025','Ekström et al. (2025). Correlates of Vocal Tract Evolution in Late Pliocene and Pleistocene Hominins.','https://doi.org/10.1007/s12110-025-09487-9','facts cited'),
S('cirilli-2022','Cirilli et al. (2022). Evolution of the Family Equidae, Subfamily Equinae, in North, Central and South America, Eurasia and Africa during the Plio-Pleistocene.','https://doi.org/10.3390/biology11091258','facts cited'),
S('vigne-2016','Vigne et al. (2016). Earliest “Domestic” Cats in China Identified as Leopard Cat (Prionailurus bengalensis).','https://doi.org/10.1371/journal.pone.0147295','facts cited'),
S('pozzi-2015','Pozzi et al. (2015). Primate phylogenetic relationships and divergence dates inferred from complete mitochondrial genomes.','https://doi.org/10.1016/j.ympev.2014.02.023','facts cited'),
S('nery-2013','Nery et al. (2013). How to Make a Dolphin: Molecular Signature of Positive Selection in Cetacean Genome.','https://doi.org/10.1371/journal.pone.0065491','facts cited'),
S('gaudry-2017','Gaudry et al. (2017). Inactivation of thermogenic UCP1 as a historical contingency in multiple placental mammal clades.','https://doi.org/10.1126/sciadv.1602878','facts cited'),
S('wolf-2025','Wolf et al. (2025). Ocean‐Wide Conservation Genomics of Blue Whales Suggest New Northern Hemisphere Subspecies.','https://doi.org/10.1111/mec.17619','facts cited'),
S('hand-2015','Hand et al. (2015). Miocene Fossils Reveal Ancient Roots for New Zealand’s Endemic Mystacina (Chiroptera) and Its Rainforest Habitat.','https://doi.org/10.1371/journal.pone.0128871','facts cited'),
S('hocknull-2009',"Hocknull et al. (2009). Dragon's Paradise Lost: Palaeobiogeography, Evolution and Extinction of the Largest-Ever Terrestrial Lizards (Varanidae).",'https://doi.org/10.1371/journal.pone.0007241','facts cited'),
S('rio-2021','Rio et al. (2021). Phylogenetic analysis of a new morphological dataset elucidates the evolutionary history of Crocodylia and resolves the long-standing gharial problem.','https://doi.org/10.7717/peerj.12094','facts cited'),
S('delfino-2020','Delfino et al. (2020). Old African fossils provide new evidence for the origin of the American crocodiles.','https://doi.org/10.1038/s41598-020-68482-5','facts cited'),
S('roberts-2026','Roberts et al. (2026). High precision CA-ID-TIMS U-Pb zircon age for the “Dueling Dinosaurs” locality, with implications for regional correlation, basal age and duration of the Hell Creek Formation, Montana.','https://doi.org/10.1371/journal.pone.0328861','facts cited'),
S('wakabayashi-2025','Wakabayashi et al. (2025). Photon-Counting Detector CT Scan of Dinosaur Fossils: Initial Experience.','https://doi.org/10.3390/jimaging11060180','facts cited'),
S('dalman-2023','Dalman et al. (2023). A giant tyrannosaur from the Campanian–Maastrichtian of southern North America and the evolution of tyrannosaurid gigantism.','https://doi.org/10.1038/s41598-023-47011-0','facts cited'),
S('gates-2021','Gates et al. (2021). Description and rediagnosis of the crested hadrosaurid (Ornithopoda) dinosaur Parasaurolophus cyrtocristatus on the basis of new cranial remains.','https://doi.org/10.7717/peerj.10669','facts cited'),
S('scarpetta-2024','Scarpetta et al. (2024). A Palaeogene stem crotaphytid (Aciprion formosum) and the phylogenetic affinities of early fossil pleurodontan iguanians.','https://doi.org/10.1098/rsos.221139','facts cited'),
S('angst-2017','Angst et al. (2017). Bone histology sheds new light on the ecology of the dodo (Raphus cucullatus, Aves, Columbiformes).','https://doi.org/10.1038/s41598-017-08536-3','facts cited'),
S('bailes-2007','Bailes et al. (2007). Visual pigments in a living fossil, the Australian lungfish Neoceratodus forsteri.','https://doi.org/10.1186/1471-2148-7-200','facts cited'),
S('guo-2023','Guo et al. (2023). Paleoenvironments of Late Devonian tetrapods in China.','https://doi.org/10.1038/s41598-023-47728-y','facts cited'),
S('lu-2019','Lu et al. (2019). Geochemical Evidence of First Forestation in the Southernmost Euramerica from Upper Devonian (Famennian) Black Shales.','https://doi.org/10.1038/s41598-019-43993-y','facts cited'),
S('engelman-2024','Engelman (2024). Reconstructing Dunkleosteus terrelli (Placodermi: Arthrodira): A new look for an iconic Devonian predator. Palaeontologia Electronica.','https://palaeo-electronica.org/content/2024/5307-dunkleosteus-reconstruction','facts cited'),
S('pan-2022','Estimating bonobo and chimpanzee evolutionary history from nucleotide site patterns (2022). PNAS.','https://doi.org/10.1073/pnas.2200858119','facts cited'),
S('ledi-2026','New discoveries of Australopithecus and Homo from Ledi-Geraru, Ethiopia (2026). Nature.','https://doi.org/10.1038/s41586-025-09390-4','facts cited'),
S('chang-2017','The evolutionary and phylogeographic history of woolly mammoths (2017). Scientific Reports.','https://doi.org/10.1038/srep44585','CC BY 4.0'),
S('wrangel-2017','Mitogenome evolution in the last surviving woolly mammoth population (2017). Evolution Letters.','https://doi.org/10.1002/evl3.33','facts cited'),
S('dogs-2026','Genomic history of early dogs in Europe (2026). Nature.','https://doi.org/10.1038/s41586-026-10112-7','CC BY 4.0'),
S('dogs-anatolia-2026','Dogs were widely distributed across western Eurasia during the Palaeolithic (2026). Nature.','https://doi.org/10.1038/s41586-026-10170-x','CC BY 4.0'),
S('antar-2023','A diminutive new basilosaurid whale reveals the trajectory of the cetacean life histories during the Eocene (2023). Communications Biology.','https://doi.org/10.1038/s42003-023-04986-w','CC BY 4.0'),
S('whiteshark-2023','The deep past of the white shark, Carcharodon carcharias, in the Mediterranean Sea (2023). Life.','https://doi.org/10.3390/life13102085','facts cited'),
S('boessenecker-2019','The Early Pliocene extinction of the mega-toothed shark Otodus megalodon (2019). PeerJ.','https://doi.org/10.7717/peerj.6088','facts cited'),
S('pimiento-2014','When did Carcharocles megalodon become extinct? (2014). PLOS ONE.','https://doi.org/10.1371/journal.pone.0111086','facts cited'),
S('whitesea-2026','Discovery of White Sea assemblage fossils from Laurentia (2026). Science Advances.','https://doi.org/10.1126/sciadv.aed9916','facts cited'),
S('taphonomy-2021','Experimental taphonomy of organelles and the fossil record of early eukaryote evolution (2021). Science Advances.','https://doi.org/10.1126/sciadv.abe9487','facts cited'),
S('harper-2023','Late Ordovician mass extinction: Earth, fire and ice (2023). National Science Review.','https://doi.org/10.1093/nsr/nwad319','facts cited'),
S('krause-2018','Krause et al. (2018). Stepwise oxygenation of the Paleozoic atmosphere. Nature Communications.','https://doi.org/10.1038/s41467-018-06383-y','CC BY 4.0'),
S('cyclo650-2024','A 650-Myr history of Earth\'s axial precession frequency and the evolution of the Earth-Moon system derived from cyclostratigraphy (2024). Science Advances.','https://doi.org/10.1126/sciadv.ado2412','facts cited'),
S('cyclo-meso-2024','Earth-Moon dynamics from cyclostratigraphy reveals possible ocean tide resonance in the Mesoproterozoic era (2024). Science Advances.','https://doi.org/10.1126/sciadv.adn7674','facts cited'),
S('daher-2021','Long-term Earth-Moon evolution with high-level orbit and ocean tide models (2021). JGR Planets.','https://doi.org/10.1029/2021JE006875','facts cited'),
S('bif-2022','Milankovitch cycles in banded iron formations constrain the Earth-Moon system 2.46 billion years ago (2022). PNAS.','https://doi.org/10.1073/pnas.2117146119','facts cited'),
S('thermal-tide-2023','Why the day is 24 hours long: the history of Earth\'s atmospheric thermal tide, composition, and mean temperature (2023). Science Advances.','https://doi.org/10.1126/sciadv.add2499','facts cited')]
save('sources.json',L)
print({k:len(v) for k,v in rep.items()}); print('conflicts',*rep['conflicts'],sep='\n '); print('no split',rep['no_split']); print('no range',rep['no_fossil_range']); print('oldest-on-one',{k:[x for x in v if 'rests' in x] for k,v in rep['ranges_to_review'].items() if any('rests' in x for x in v)})
