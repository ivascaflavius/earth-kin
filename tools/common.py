import json,os,time,hashlib,urllib.request,urllib.parse,urllib.error
from concurrent.futures import ThreadPoolExecutor
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(HERE)
CACHE=os.environ.get('EK_CACHE',os.path.join(ROOT,'.cache')); os.makedirs(CACHE,exist_ok=True)
def species():
    k=['id','common','name','group','status','pbdb','wiki']
    return [dict(zip(k,l.rstrip('\n').split('|'))) for l in open(HERE+'/species.txt',encoding='utf8') if l.strip() and l[0]!='#']
def get(url,body=None,raw=False,tries=3):
    f=os.path.join(CACHE,hashlib.sha1((url+json.dumps(body)).encode()).hexdigest())
    if not os.path.exists(f):
        for i in range(tries):
            try:
                r=urllib.request.Request(url,data=json.dumps(body).encode() if body is not None else None,
                  headers={'User-Agent':'dataset-builder/1.0 (generic script)','Content-Type':'application/json'})
                d=urllib.request.urlopen(r,timeout=50).read(); break
            except urllib.error.HTTPError as e:
                if e.code in(400,404): d=json.dumps({'_error':e.code,'body':e.read().decode('utf8','replace')[:300]}).encode(); break
                if i==tries-1: raise
                time.sleep(int(e.headers.get('Retry-After') or 5*(i+1))+1)
            except Exception:
                if i==tries-1: raise
                time.sleep(3*(i+1))
        with open(f+'.t','wb') as h:h.write(d)
        os.replace(f+'.t',f)
    d=open(f,'rb').read()
    return d if raw else json.loads(d)
def pmap(fn,xs,n=5):
    def g(x):
        try:return fn(x)
        except Exception as e:return {'_error':repr(e)}
    with ThreadPoolExecutor(n) as p:return list(p.map(g,xs))
def save(name,obj,**k):
    p=os.path.join(ROOT,'data',name); os.makedirs(os.path.dirname(p),exist_ok=True)
    json.dump(obj,open(p,'w',encoding='utf8'),ensure_ascii=False,**(k or {'indent':1})); print(name,os.path.getsize(p))
