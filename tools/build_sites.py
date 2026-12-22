# PBDB occurrences -> up to 40 sites per tip, spread over time then space; plate ids from the same plate model
from common import *
import pygplates,math
D=CACHE+'/merdith2021/'; R=json.load(open(CACHE+'/pbdb_all.json'))
pp=pygplates.PlatePartitioner(pygplates.FeatureCollection(D+'StaticPolygons/shapes_static_polygons_Merdith_etal.gpml'),pygplates.RotationModel(D+'Rotations/1000_0_rotfile_Merdith_etal.rot'))
def dist(a,b):
    f=math.radians;c=math.sin(f(a[1]))*math.sin(f(b[1]))+math.cos(f(a[1]))*math.cos(f(b[1]))*math.cos(f(a[0]-b[0]));return math.acos(max(-1,min(1,c)))
out={};tax={};tot=0;nopl=0
for s in species():
    r=R.get(s['id'])
    if not r: continue
    t=(r['taxon'].get('records') or [None])[0]
    if t: tax[s['id']]={k:t.get(k) for k in('taxon_no','taxon_name','taxon_rank','accepted_name','taxon_attr','is_extant','n_occs','firstapp_max_ma','firstapp_min_ma','lastapp_max_ma','lastapp_min_ma','early_interval','late_interval','phylum','class','order','family')}; tax[s['id']]['query']=s['pbdb']; tax[s['id']]['parents']=[(p['taxon_name'],p['taxon_rank'],p['taxon_no']) for p in r['parents'].get('records',[])]
    seen={}
    if t:
        for o in r['occs'].get('records',[]):
            if not o.get('lng') or o.get('max_ma') is None: continue
            k=(round(float(o['lng']),1),round(float(o['lat']),1),o['max_ma'])
            seen.setdefault(k,{'lon':round(float(o['lng']),2),'lat':round(float(o['lat']),2),'max':o['max_ma'],'min':o['min_ma'],'cc':o.get('cc'),'state':o.get('state'),'fm':o.get('formation'),'as':o.get('identified_name'),'occ':o['occurrence_no'],'col':o['collection_no'],'ref':o.get('reference_no')})
    X=list(seen.values()); C=[]
    if X:
        X.sort(key=lambda x:-x['max']);C=[X.pop(0)]
        if X:C.append(X.pop())
        span=max(1,C[0]['max']-C[-1]['min'])
        d=[min(dist((x['lon'],x['lat']),(c['lon'],c['lat']))/1.5+abs(x['max']-c['max'])/span for c in C) for x in X]
        while X and len(C)<40:
            i=max(range(len(X)),key=d.__getitem__); c=X.pop(i);d.pop(i);C.append(c)
            d=[min(v,dist((x['lon'],x['lat']),(c['lon'],c['lat']))/1.5+abs(x['max']-c['max'])/span) for v,x in zip(d,X)]
    for c in C:
        p=pp.partition_point(pygplates.PointOnSphere(c['lat'],c['lon'])); f=p.get_feature() if p else None; c['plate']=f.get_reconstruction_plate_id() if f else None; c['crustFrom']=min(9999,round(f.get_valid_time()[0],1)) if f else 0; nopl+=c['plate'] is None
    tot+=len(C); out[s['id']]={'taxonUsed':t and t['taxon_name'],'totalLocalities':len(seen),'sites':sorted(C,key=lambda c:-c['max'])}
save('sites.json',{'source':'pbdb','note':'Present-day coordinates. Label as "Fossils found here". Genus-level where taxonUsed is a genus.','tips':out},separators=(',',':')); save('raw/pbdb_taxa.json',tax)
print('sites',tot,'without plate',nopl,'tips with none',[k for k,v in out.items() if not v['sites']])
