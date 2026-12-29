import json,urllib.request,os,sys
from concurrent.futures import ThreadPoolExecutor as T
def get(u):return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'demo-site-builder/1.0'}),timeout=60).read()
def one(a):
    j=json.loads(get('https://api.polyhaven.com/files/'+a)); out=[]
    for m,o in (('Diffuse','col'),('nor_gl','nor'),('Rough','rough')):
        if m in j: open(f'dl/tex_{a}_{o}.jpg','wb').write(get(j[m]['2k']['jpg']['url'])); out.append(o)
    return a,out
with T(6) as t:
    for r in t.map(one,sys.argv[1:]): print(*r)
