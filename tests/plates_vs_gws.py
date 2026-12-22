# Rotates site points with data/plates.json (pure quaternion maths) and compares with the live GPlates Web Service.
import sys,os,random,math; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../tools'))
from common import *
P=json.load(open(ROOT+'/data/plates.json'))['plates'];S=json.load(open(ROOT+'/data/sites.json'))['tips']
random.seed(1); pts=list({(s['lon'],s['lat'],s['plate']) for t in S.values() for s in t['sites'] if s['plate'] is not None}); random.shuffle(pts); pts=sorted(pts[:150])
def rot(lon,lat,p,t):
    L=P[str(p)];K=[L[i:i+5] for i in range(0,len(L),5)];i=max(j for j,k in enumerate(K) if k[0]<=t);a=K[i];b=K[min(i+1,len(K)-1)]
    f=(t-a[0])/(b[0]-a[0]) if b[0]>a[0] else 0;a,b=[[v/math.sqrt(sum(x*x for x in k[1:])) for v in k[1:]] for k in(a,b)]
    d=min(1,sum(x*y for x,y in zip(a,b)));th=math.acos(d)
    if th>1e-6:a=[(math.sin((1-f)*th)*x+math.sin(f*th)*y)/math.sin(th) for x,y in zip(a,b)]
    w,x,y,z=a;lo,la=math.radians(lon),math.radians(lat);v=(math.cos(la)*math.cos(lo),math.cos(la)*math.sin(lo),math.sin(la))
    c=lambda a,b:(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]); u=(x,y,z);q=c(u,v);q=[q[i]+w*v[i] for i in range(3)];q=c(u,q);return [v[i]+2*q[i] for i in range(3)]
def one(t):
    e=[];miss=0;worst=[]
    for i in range(0,len(pts),50):
        b=pts[i:i+50];r=get(f'https://gws.gplates.org/reconstruct/reconstruct_points/?points={",".join(f"{a},{c}" for a,c,_ in b)}&time={t}&model=MERDITH2021')
        for (lo,la,p),c in zip(b,r['coordinates']):
            if not c or abs(c[0])>360: miss+=1;continue
            a,d=map(math.radians,c);k=(math.cos(d)*math.cos(a),math.cos(d)*math.sin(a),math.sin(d));m=rot(lo,la,p,t)
            g=math.degrees(math.acos(max(-1,min(1,sum(x*y for x,y in zip(k,m))))));e.append(g)
            if g>1:worst.append((lo,la,p,round(g,1)))
    return t,len(e),miss,round(max(e),4),worst[:5]
R=pmap(one,[0,66,68,252,253,500,502,800],3);print('age, compared, service gave none, max error deg, over 1 deg');[print(r) for r in R]
json.dump(R,open(CACHE+'/platecheck.json','w')); sys.exit(any(isinstance(r,dict) or r[3]>1 for r in R))
