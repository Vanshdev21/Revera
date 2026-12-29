import json,urllib.request,os,sys
from concurrent.futures import ThreadPoolExecutor as T
def get(u):return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'demo-site-builder/1.0'}),timeout=60).read()
A=sys.argv[1:]
def one(a):
    j=json.loads(get('https://api.polyhaven.com/files/'+a)); g=j['gltf'];r='2k' if '2k' in g else sorted(g)[0]; f=g[r]['gltf']
    d='dl/'+a; os.makedirs(d,exist_ok=True); fs=[(a+'.gltf',f['url'])]+[(k,v['url']) for k,v in f['include'].items()]
    for k,u in fs:
        p=os.path.normpath(os.path.join(d,k)); assert p.startswith(d); os.makedirs(os.path.dirname(p),exist_ok=True); open(p,'wb').write(get(u))
    return a,r,sum(os.path.getsize(os.path.join(x,y)) for x,_,z in os.walk(d) for y in z)//1024
with T(6) as t:
    for r in t.map(one,A): print(*r)
