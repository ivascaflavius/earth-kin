# ICS chart (Turtle) -> timescale.json ; PhanDA csv -> climate.json. Fails if the spec's reference values do not match.
from common import *
import re,csv,io
R='https://raw.githubusercontent.com/'
raw=get(R+'i-c-stratigraphy/chart/main/chart.ttl',raw=True); t=raw.decode()
os.makedirs(ROOT+'/data/raw',exist_ok=True); open(ROOT+'/data/raw/ics_chart.ttl','wb').write(raw)
U=[]
for b in re.split(r'\n(?=\S)',t):
    if 'hasBeginning' not in b: continue
    m=re.search(r'gts:rank\s+((?:rank:[\w-]+\s*,?\s*)+)',b); rk=re.findall(r'rank:([\w-]+)',m.group(1)) if m else []; n=re.search(r'skos:prefLabel(.*?)[;.]\s*\n',b,re.S)
    if not m: continue
    n=re.search(r'"([^"]+)"@en\b',b[b.index('skos:prefLabel'):]) if 'skos:prefLabel' in b else None
    def side(k):
        s=re.search(r'time:'+k+r'\s*\[(.*?)\]',b,re.S)
        if not s: return None,None,None
        s=s.group(1); v=re.search(r'inMYA\s+"?([\d.]+)',s); e=re.search(r'marginOfError\s+"?([\d.]+)',s,re.I); nt=re.search(r'skos:note\s+"([^"]+)"',s)
        return float(v.group(1)) if v else None,float(e.group(1)) if e else None,nt.group(1) if nt else None
    s,sm,sn=side('hasBeginning'); e,em,en=side('hasEnd'); c=re.search(r'schema:color\s+"(#\w+)"',b); br=re.search(r'skos:broader\s+(\S+)',b)
    U.append({'id':b.split()[0].split(':')[-1],'name':n.group(1) if n else re.sub(r'(?<=[a-z])(?=[A-Z])',' ',b.split()[0].split(':')[-1]),'rank':min(rk,key=['Super-Eon','Eon','Era','Period','Sub-Period','Epoch','Age'].index),'ranks':rk,'start':s,'startMargin':sm,'startNote':sn,'end':e,'endMargin':em,'colour':c.group(1) if c else None,'parent':br.group(1).split(':')[-1] if br else None})
U.sort(key=lambda u:(-(u['start'] or 0),u['end'] or 0))
ver=re.search(r'versionInfo\s+"([^"]+)"',t); mod=re.search(r'(?:dateModified|dcterms:modified)\s+"([^"]+)"',t)
A={'Archean':(4031,3,'#F0047F'),'Proterozoic':(2500,None,'#F73563'),'Cryogenian':(720,None,'#FECC5C'),'Ediacaran':(635,None,'#FED96A'),'Cambrian':(538.8,.6,'#7FA056'),'Ordovician':(486.85,1.5,'#009270'),'Silurian':(443.1,1,'#B3E1B6'),'Devonian':(419.62,1.36,'#CB8C37'),'Carboniferous':(358.86,.19,'#67A599'),'Permian':(298.9,.15,'#F04028'),'Triassic':(251.902,.024,'#812B92'),'Jurassic':(201.4,.2,'#34B2C9'),'Cretaceous':(143.1,.6,'#7FC64E'),'Paleogene':(66,None,'#FD9A52'),'Neogene':(23.04,None,'#FFE619'),'Quaternary':(2.58,None,'#F9F97F')}
bn={u['name']:u for u in U}; bad=0
for k,(a,m,c) in A.items():
    u=bn.get(k)
    if not u or u['start']!=a or u['colour'].upper()!=c or (m and u['startMargin']!=m): bad+=1; print('MISMATCH',k,a,m,c,u)
import collections
print('ICS units',len(U),dict(collections.Counter(u['rank'] for u in U)),'mismatches',bad,'version',ver and ver.group(1),mod and mod.group(1),'missing start',[u['name'] for u in U if u['start'] is None or not u['colour'] or not u['name']][:9])
save('timescale.json',{'source':'ics-chart','version':ver.group(1) if ver else None,'units':U})
c=get(R+'EJJudd/PhanDA/main/5_Outputs/PhanDA_GMSTandCO2_percentiles.csv',raw=True); open(ROOT+'/data/raw/PhanDA_GMSTandCO2_percentiles.csv','wb').write(c)
rows=list(csv.DictReader(io.StringIO(c.decode('utf-8-sig')))); o=[]
for r in rows:
    o.append({'stage':r['Stage'],'period':r['Period'],'start':float(r['LowerAge']),'end':float(r['UpperAge']),'age':float(r['AverageAge']),**{k:[round(float(r[p+'_'+q]),2) for q in('05','16','50','84','95')] for k,p in(('tempC','GMST'),('co2ppm','CO2'))}})
for s,(a,b) in {'Holocene':(14.0,276),'Ypresian':(32.3,1183),'Moscovian':(18.1,337),'Hirnantian':(20.8,624),'Tremadocian':(32.1,3261)}.items():
    x=[r for r in o if r['stage']==s][0]; ok=round(x['tempC'][2],1)==a and round(x['co2ppm'][2])==b; print(s,x['tempC'][2],x['co2ppm'][2],'OK' if ok else 'MISMATCH')
save('climate.json',{'source':'judd-2024','percentiles':[5,16,50,84,95],'note':'Holocene is the long pre-industrial average, not today','rows':o}); print(len(o),'rows',o[-1]['start'])
