# Merdith et al. 2021 -> coast.json (present-day outlines + plate id + valid time) and plates.json (quaternions every 5 Myr)
from common import *
import math,gzip,pygplates
from shapely.geometry import Polygon
D=CACHE+'/merdith2021/'; rm=pygplates.RotationModel(D+'Rotations/1000_0_rotfile_Merdith_etal.rot')
fs=pygplates.FeatureCollection(D+'Coastlines/shapes_coastlines_Merdith_et_al_v2.gpmlz'); cap=lambda v:9999 if v>9999 else round(v,1)
def build(tol,minarea):
    out=[];n=0
    for f in fs:
        b,e=f.get_valid_time()
        for g in f.get_geometries():
            p=[(lo,la) for la,lo in g.to_lat_lon_list()]
            if len(p)<4: continue
            w=max(x for x,_ in p)-min(x for x,_ in p)
            if w>180: p=[(x+360 if x<0 else x,y) for x,y in p]
            q=Polygon(p); k=max(.05,math.cos(math.radians(sum(y for _,y in p)/len(p))))
            if q.area*k<minarea: continue
            # simplify in locally scaled degrees so high latitudes are not over-detailed
            s=Polygon([(x*k,y) for x,y in p]).simplify(tol,preserve_topology=True)
            if s.is_empty or s.geom_type!='Polygon': continue
            r=[(((x/k+180)%360)-180,y) for x,y in s.exterior.coords[:-1]]
            if len(r)<3: continue
            n+=len(r); out.append({'p':f.get_reconstruction_plate_id(),'from':cap(b),'to':0 if e<0 or e==float('-inf') else cap(e),'xy':[round(v,2) for a in r for v in a]})
    return out,n
for name,tol,ma in(('coast.json',.12,.15),('coast-simple.json',.6,1.0)):
    c,n=build(tol,ma); o={'source':'merdith-2021','format':'xy = lon,lat pairs, present day; p = plate id; valid from..to Ma (9999 = always)','outlines':c}
    save(name,o,separators=(',',':')); print(' outlines',len(c),'points',n,'gz',len(gzip.compress(open(ROOT+'/data/'+name,'rb').read())))
used={}
for o in json.load(open(ROOT+'/data/coast.json'))['outlines']: used[o['p']]=max(used.get(o['p'],0),min(1000,o['from']))
for t in json.load(open(ROOT+'/data/sites.json'))['tips'].values():
    for s in t['sites']: used[s['plate']]=max(used.get(s['plate'],0),min(1000,s['crustFrom']))
def quat(t,p):
    r=rm.get_rotation(float(t),p,0,0)
    if r.represents_identity_rotation(): return (1,0,0,0)
    pole,a=r.get_euler_pole_and_angle(); x,y,z=pole.to_xyz(); s=math.sin(a/2); return (math.cos(a/2),x*s,y*s,z*s)
dot=lambda a,b:sum(x*y for x,y in zip(a,b))
def slerp(a,b,f):
    d=min(1,dot(a,b)); th=math.acos(d)
    return a if th<1e-7 else tuple((math.sin((1-f)*th)*x+math.sin(f*th)*y)/math.sin(th) for x,y in zip(a,b))
ang=lambda a,b:math.degrees(2*math.acos(min(1,abs(dot(a,b)))))
TOL=.25; P={}; worst=0; nk=0
for p,mx in sorted(used.items()):
    Q=[]
    for t in range(0,int(math.ceil(mx))+1):
        q=quat(t,p)
        if Q and dot(q,Q[-1])<0:q=tuple(-v for v in q)
        Q.append(q)
    keep={0,len(Q)-1}; st=[(0,len(Q)-1)]
    while st:
        a,b=st.pop()
        if b-a<2: continue
        e=[ang(slerp(Q[a],Q[b],(t-a)/(b-a)) if dot(Q[a],Q[b])>=0 else Q[a],Q[t]) for t in range(a+1,b)]; m=max(e)
        if m>TOL or dot(Q[a],Q[b])<0: k=a+1+(e.index(m) if m>0 else (b-a)//2-1); keep.add(k); st+=[(a,k),(k,b)]
        else: worst=max(worst,m)
    L=[]
    for t in sorted(keep): L+=[t]+[round(v,4) for v in Q[t]]
    nk+=len(keep); P[p]=L
save('plates.json',{'source':'merdith-2021','format':'per plate: flat list of keyframes t,w,x,y,z. Slerp between neighbours. Unit quaternion turns the present-day position into the position at t Ma. x=lat0 lon0, y=lat0 lon90E, z=north pole. Normalise after reading.','maxErrorDeg':TOL,'plates':P},separators=(',',':'))
print(' plates',len(P),'keyframes',nk,'worst',round(worst,3),'gz',len(gzip.compress(open(ROOT+'/data/plates.json','rb').read())))
