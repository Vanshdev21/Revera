import sys,time,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from room import *
N=108
def back(t):  # small overshoot
    c=1.4; return 1+(c+1)*(t-1)**3+c*(t-1)**2
def drop(o,f,a,rest,h=3.6,d=13):
    t=max(0,min(1,(f-a)/d))
    # fall, one small bounce
    if t<.7: u=t/.7; z=h*(1-u*u)
    else: u=(t-.7)/.3; z=.09*4*u*(1-u)
    o.location=(rest[0],rest[1],rest[2]+z); s=ease(f,a-3,a+4); 
    k=max(s,.0001); o.scale=tuple(c*k for c in REST[o.name][1])
MOV=[SOFA,TABLE,CHAIR,SIDE,V1,br,PLANT,BOWL,bk,VB]
REST={o.name:(tuple(o.location),tuple(o.scale)) for o in MOV}
T0=dict(zip([o.name for o in MOV],(22,29,33,36,42,47,38,40,42,46)))
DOMESC=None
def apply(f,portrait):
    p=ease(f,5,62); 
    q=ease(f,3,50)
    zs=8.4 if portrait else 8.3; view(portrait); ze=CAM.location.z; sy=cam.shift_y
    cam.shift_y=sy*p; CAM.location=(0,lerp(1.375,-1.52,q),lerp(zs,ze,p**.92)); CAM.rotation_euler=(math.radians(90)*ease(f,12,64),0,0)
    WALLS.scale=(1,1,lerp(.012,1,back(max(0,min(1,(f-7)/27))))) if f<34 else (1,1,1)
    spread.outputs[0].default_value=lerp(-.3,6.5,ease(f,10,40))
    for o in MOV: drop(o,f,T0[o.name],REST[o.name][0])
    rug(1); k=max(.0001,ease(f,15,28)); RUG.scale=(k,1 if f>15 else .0001,1)
    art(1); k=max(.0001,back(max(0,min(1,(f-40)/12)))); ART.scale=(k,k,k)
    curt(1,max(.002,ease(f,46,62))); k=max(.0001,ease(f,42,48)); ROD.scale=(1,1,ROD.scale.z*k)
    for d in DR: d.scale=(1,d.scale.y*k,d.scale.z)
    pend(1,3.4*(1-ease(f,52,70)))
    if f<50:
        for o in (DOME,BULB,CORD): o.scale=(.0001,)*3
    LID.location=(0,-7.2*(1-ease(f,54,74)),0)
    on=ease(f,56,76)
    lights(1,1,1,1); bg.inputs[1].default_value=lerp(.42,.9,on); sun.energy=lerp(2.6,9,on); 
    cove.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=26*ease(f,74,82)
    for i,(o,e) in enumerate(spots): o.data.energy=e*ease(f,77+i*1.4,79+i*1.4)
    cob.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=14*ease(f,77,88)
    u=ease(f,83,89); pl.energy=62*u; shade.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.55*u; bulbm.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=18*u
    wipe.outputs[0].default_value=lerp(.1,3.75,ease(f,80,107))
def bake(portrait):
    objs=MOV+[WALLS,RUG,ART,ROD,LID,DOME,BULB,CORD,PL,CAM,SH]+DR
    for f in range(-1,N+1):
        apply(f,portrait)
        for o in objs: o.keyframe_insert('location',frame=f); o.keyframe_insert('scale',frame=f)
        CAM.keyframe_insert('rotation_euler',frame=f); cam.keyframe_insert('shift_y',frame=f)
        for s_ in (spread.outputs[0],wipe.outputs[0],bg.inputs[1],cove.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'],cob.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'],shade.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'],bulbm.node_tree.nodes['Principled BSDF'].inputs['Emission Strength']): s_.keyframe_insert('default_value',frame=f)
        for l in [sun,pl]+[o.data for o,_ in spots]: l.keyframe_insert('energy',frame=f)
if __name__=='__main__':
    portrait=sys.argv[1]=='p'; w,h=map(int,sys.argv[2].split('x')); spp=int(sys.argv[3]); out=ROOT+'/out/'+sys.argv[4]; os.makedirs(out,exist_ok=True)
    fr=[int(x) for x in sys.argv[5].split(',')] if len(sys.argv)>5 else range(N)
    bake(portrait); render_setup(w,h,spp); S.render.use_motion_blur=True; S.render.motion_blur_shutter=.35
    for f in fr:
        p=f'{out}/{f:03d}.png'
        if os.path.exists(p): continue
        S.frame_set(f); t=time.time(); shot(p); print('T',f,round(time.time()-t,1),flush=True)
