import sys,time,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from room import *
w,h=map(int,sys.argv[1].split('x')); spp=int(sys.argv[2]); out=ROOT+'/out/'+sys.argv[3]; os.makedirs(out,exist_ok=True)
view(); rug(1);art(1);curt(1);pend(1); render_setup(w,h,spp); S.view_settings.view_transform='Standard'; S.view_settings.look='None'
EXP=dict(day=-1.6,cove=-1.6,spots=-1.6,lamp=-1.6)
for n,a in dict(day=(1,0,0,0),cove=(0,1,0,0),spots=(0,0,1,0),lamp=(0,0,0,1)).items():
    lights(*a); bg2.inputs[1].default_value=1.9 if n=='day' else 0; S.view_settings.exposure=EXP[n]; t=time.time(); shot(f'{out}/{n}.png'); print('T',n,round(time.time()-t,1),flush=True)
# mask of everything painted
em=mat('m1','#000000',1,emit='#ffffff',es=1); ho=bpy.data.materials.new('m0'); ho.use_nodes=True; ho.node_tree.nodes.clear(); _e=ho.node_tree.nodes.new('ShaderNodeEmission'); _e.inputs[1].default_value=0; _o=ho.node_tree.nodes.new('ShaderNodeOutputMaterial'); ho.node_tree.links.new(_e.outputs[0],_o.inputs[0])

for o in bpy.data.objects:
    if o.type in('MESH','CURVE'):
        for i,sl in enumerate(o.material_slots): 
            sl.link='OBJECT' if False else sl.link
            nm=sl.material.name if sl.material else ''
            sl.material=em if nm in('wall','m1') else ho
lights(0,0,0,0); bg2.inputs[1].default_value=0; S.view_settings.exposure=0; S.cycles.max_bounces=0; S.cycles.transparent_max_bounces=8; S.cycles.use_denoising=False; S.cycles.samples=64; shot(f'{out}/mask.png')
