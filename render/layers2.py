import sys,time,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from room import *
w,h=map(int,sys.argv[1].split('x')); spp=int(sys.argv[2]); out=ROOT+'/out/'+sys.argv[3]; os.makedirs(out,exist_ok=True)
S.render.image_settings.color_depth='16'; view(); rug(1);art(1);curt(1);pend(1); render_setup(w,h,spp); S.view_settings.view_transform='Standard'; S.view_settings.look='None'; S.render.image_settings.color_depth='16'
EXP=dict(day=-3.0,cove=-3.0,spots=-3.0,lamp=-3.0)
for n,a in dict(day=(1,0,0,0),cove=(0,1,0,0),spots=(0,0,1,0),lamp=(0,0,0,1)).items():
    lights(*a); bg2.inputs[1].default_value=1.9 if n=='day' else 0; S.view_settings.exposure=EXP[n]; t=time.time(); shot(f'{out}/{n}.png'); print('T',n,round(time.time()-t,1),flush=True)
