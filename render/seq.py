import sys,time,os,json; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from room import *
from bpy_extras.object_utils import world_to_camera_view as wv
w,h=map(int,sys.argv[1].split('x')); spp=int(sys.argv[2]); out=ROOT+'/out/'+sys.argv[3]; os.makedirs(out,exist_ok=True); K=14
view(); render_setup(w,h,spp,exp=.35)
def set_(f):
    t=[ease(f,i*K,(i+1)*K) for i in range(4)]; rug(t[0]);art(t[1]);curt(t[2]);pend(t[3]); return t
def pj(v): p=wv(S,CAM,Vector(v)); return [round(p.x,4),round(1-p.y,4)]
fr=[int(x) for x in sys.argv[4].split(',')] if len(sys.argv)>4 else range(4*K+1)
lights(1.7,.12,0,0); proj=[]
for f in range(4*K+1):
    t=set_(f); bpy.context.view_layer.update(); s=RUG.scale; y=RUG.location.y-RD/2*s.y; a=ART.location; sc=ART.scale.x; d=DR[1]; cz=d.location.z; cb=cz-d.scale.z; cy=d.location.y+d.scale.y+.12; r=DOME.scale.x; dz=DOME.location.z
    proj.append(dict(rug=[pj((-RW/2*s.x,y,.02)),pj((RW/2*s.x,y,.02))],art=[pj((-AW/2*sc,a.z*0+BACK-.05,a.z-AH/2*sc)),pj((AW/2*sc,BACK-.05,a.z-AH/2*sc))],curtain=[pj((-W+.14,cy,cz)),pj((-W+.14,cy,max(cb,0)))],lamp=[pj((-r,2.12,dz)),pj((r,2.12,dz))],
      m=[round(RW*s.x,2),round(AW*sc,2),round(cz-max(cb,0),2),round(2*r,2)]))
json.dump(proj,open(out+'.json','w'))
for f in fr:
    p=f'{out}/{f:03d}.png'
    if os.path.exists(p): continue
    set_(f); t=time.time(); shot(p); print('T',f,round(time.time()-t,1),flush=True)
