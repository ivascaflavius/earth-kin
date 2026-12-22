from common import *
import zipfile
B='https://repo.gplates.org/webdav/pmm/merdith2021/'
D=CACHE+'/merdith2021'; os.makedirs(D,exist_ok=True)
def f(n):
    d=get(B+n+'.zip',raw=True); p=f'{D}/{n}.zip'; open(p,'wb').write(d); zipfile.ZipFile(p).extractall(D); return n,len(d)
print(pmap(f,['Rotations','Coastlines','StaticPolygons'],3))
for r,_,fs in os.walk(D):
    for x in fs: print(os.path.join(r,x),os.path.getsize(os.path.join(r,x)))
