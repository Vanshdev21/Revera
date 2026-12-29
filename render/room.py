import bpy, sys, os, json, math, random
from mathutils import Vector, Matrix
ROOT=os.path.dirname(os.path.abspath(__file__)); DL=ROOT+'/dl/'
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene; C=S.collection
W=2.7; BACK=4.4; FRONT=-1.65; H=2.9; DROP=2.68   # room 5.4 x 6.05 x 2.9 m
def lin(h):
    h=h.lstrip('#'); f=lambda c:(c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4)
    return tuple(f(int(h[i:i+2],16)/255) for i in (0,2,4))+(1,)
def mat(name,col='#ffffff',rough=.6,metal=0,emit=None,es=0,**k):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=lin(col); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if emit: b.inputs['Emission Color'].default_value=lin(emit); b.inputs['Emission Strength'].default_value=es
    for a,v in k.items(): b.inputs[a.replace('_',' ')].default_value=v
    return m
def tex(m,name,scale=1,tint=None,nor=1,rot=0,sat=1,val=1,rough=True):
    nt=m.node_tree; N=nt.nodes; L=nt.links; b=N['Principled BSDF']
    tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(scale,)*3; mp.inputs['Rotation'].default_value=(0,0,rot)
    L.new(tc.outputs['Object'],mp.inputs[0])
    def im(k,nc):
        t=N.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(DL+f'tex_{name}_{k}.jpg'); t.projection='BOX'; t.projection_blend=.2
        if nc: t.image.colorspace_settings.name='Non-Color'
        L.new(mp.outputs[0],t.inputs[0]); return t
    c=im('col',False); hs=N.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value=sat; hs.inputs['Value'].default_value=val
    L.new(c.outputs[0],hs.inputs['Color']); out=hs.outputs[0]
    if tint:
        mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs['Factor'].default_value=1; L.new(out,mx.inputs['A']); mx.inputs['B'].default_value=lin(tint); out=mx.outputs['Result']
    L.new(out,b.inputs['Base Color'])
    if rough: L.new(im('rough',True).outputs[0],b.inputs['Roughness'])
    n=N.new('ShaderNodeNormalMap'); n.inputs['Strength'].default_value=nor; L.new(im('nor',True).outputs[0],n.inputs['Color']); L.new(n.outputs[0],b.inputs['Normal'])
    return out
def box(name,x0,x1,y0,y1,z0,z1,m,bev=0,seg=3,parent=None):
    me=bpy.data.meshes.new(name); sx,sy,sz=(x1-x0)/2,(y1-y0)/2,(z1-z0)/2
    v=[(x*sx,y*sy,z*sz) for x in(-1,1) for y in(-1,1) for z in(-1,1)]
    me.from_pydata(v,[],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]); o=bpy.data.objects.new(name,me); C.objects.link(o)
    o.location=((x0+x1)/2,(y0+y1)/2,(z0+z1)/2); me.materials.append(m)
    if bev: 
        b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=seg; 
        for p in me.polygons: p.use_smooth=True
    if parent: o.parent=parent
    return o
def empty(n,loc=(0,0,0)):
    o=bpy.data.objects.new(n,None); C.objects.link(o); o.location=loc; return o
def gltf(a,loc,rot=0,sc=1,pick=None,shift=(0,0)):
    before=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{DL}{a}/{a}.gltf'); new=[o for o in bpy.data.objects if o not in before]
    e=empty(a,loc); rest=[o.name for o in new if o.type!='MESH']
    for o in new:
        if o.type=='MESH' and (pick is None or o.name.split('.')[0].endswith(pick)):
            w=o.matrix_world.copy(); o.parent=None; o.matrix_world=Matrix.Translation((-shift[0],-shift[1],0))@w; o.parent=e
        elif o.type=='MESH': bpy.data.objects.remove(o)
    for n in rest: bpy.data.objects.remove(bpy.data.objects[n])
    e.rotation_euler=(0,0,rot); e.scale=(sc,)*3; return e

# ---------- wall paint: neutral plaster, wiped to paint from the floor up
PAINT='#17494D'; NEUTRAL='#CFCDC6'
wall=mat('wall',NEUTRAL,.72); nt=wall.node_tree; N,L=nt.nodes,nt.links
geo=N.new('ShaderNodeNewGeometry'); sep=N.new('ShaderNodeSeparateXYZ'); L.new(geo.outputs['Position'],sep.inputs[0])
noi=N.new('ShaderNodeTexNoise'); noi.inputs['Scale'].default_value=2.2; noi.inputs['Detail'].default_value=6
L.new(geo.outputs['Position'],noi.inputs['Vector'])
wipe=N.new('ShaderNodeValue'); wipe.outputs[0].default_value=0
ad=N.new('ShaderNodeMath'); ad.operation='MULTIPLY_ADD'; L.new(noi.outputs[0],ad.inputs[0]); ad.inputs[1].default_value=.7; L.new(sep.outputs['Z'],ad.inputs[2])
sub=N.new('ShaderNodeMath'); sub.operation='SUBTRACT'; L.new(wipe.outputs[0],sub.inputs[0]); L.new(ad.outputs[0],sub.inputs[1])
gn=N.new('ShaderNodeMath'); gn.operation='MULTIPLY'; gn.use_clamp=True; gn.inputs[1].default_value=14; L.new(sub.outputs[0],gn.inputs[0])
mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; L.new(gn.outputs[0],mx.inputs['Factor']); mx.inputs['A'].default_value=lin(NEUTRAL); mx.inputs['B'].default_value=lin(PAINT)
L.new(mx.outputs['Result'],N['Principled BSDF'].inputs['Base Color'])
bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.05; n2=N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value=60; L.new(geo.outputs['Position'],n2.inputs['Vector']); L.new(n2.outputs[0],bp.inputs['Height']); L.new(bp.outputs[0],N['Principled BSDF'].inputs['Normal'])
white=mat('ceiling','#EDEBE6',.8); black=mat('black','#15181A',.45); brass=mat('brass','#B08A4E',.28,1)

# ---------- floor: plan sheet -> herringbone, spreading from the middle
fl=mat('floor'); par=tex(fl,'herringbone_parquet',.62,tint='#D8B690',nor=.6,sat=.8,val=1.0); nt=fl.node_tree; N,L=nt.nodes,nt.links
b=N['Principled BSDF']; geo=N.new('ShaderNodeNewGeometry'); vm=N.new('ShaderNodeVectorMath'); vm.operation='DISTANCE'; L.new(geo.outputs['Position'],vm.inputs[0]); vm.inputs[1].default_value=(0,1.4,0)
spread=N.new('ShaderNodeValue'); spread.outputs[0].default_value=9
s2=N.new('ShaderNodeMath'); s2.operation='SUBTRACT'; L.new(spread.outputs[0],s2.inputs[0]); L.new(vm.outputs['Value'],s2.inputs[1])
g2=N.new('ShaderNodeMath'); g2.operation='MULTIPLY'; g2.use_clamp=True; g2.inputs[1].default_value=6; L.new(s2.outputs[0],g2.inputs[0])
m2=N.new('ShaderNodeMix'); m2.data_type='RGBA'; L.new(g2.outputs[0],m2.inputs['Factor']); m2.inputs['A'].default_value=lin('#DADCD8'); L.new(par,m2.inputs['B']); L.new(m2.outputs['Result'],b.inputs['Base Color'])
floor=box('floor',-W-.2,W+.2,FRONT-.2,BACK+.2,-.1,0,fl)

# ---------- walls + mouldings on one rising parent
WALLS=empty('WALLS')
WY0,WY1,WZ=.9,3.3,2.35   # window opening on the left wall
def wb(*a,**k): return box(*a,parent=WALLS,**k)
wb('back',-W-.2,W+.2,BACK,BACK+.2,0,H,wall); wb('right',W,W+.2,FRONT-.2,BACK,0,H,wall); wb('front',-W-.2,W+.2,FRONT-.2,FRONT,0,H,wall)
wb('l1',-W-.2,-W,FRONT,WY0,0,H,wall); wb('l2',-W-.2,-W,WY1,BACK,0,H,wall); wb('l3',-W-.2,-W,WY0,WY1,WZ,H,wall)
def frame(axis,a0,a1,z0,z1,pos,sgn,w=.045,d=.022):
    for (p0,p1,q0,q1) in ((a0,a1,z0,z0+w),(a0,a1,z1-w,z1),(a0,a0+w,z0+w,z1-w),(a1-w,a1,z0+w,z1-w)):
        for ww,dd in ((0,d*.55),(w*.28,d)):
            if axis=='y': wb('mould',p0+ww*.5,p1-ww*.5,pos-dd,pos,q0+ww*.5,q1-ww*.5,wall,bev=.004,seg=2)
            else: wb('mould',min(pos,pos+sgn*dd),max(pos,pos+sgn*dd),p0+ww*.5,p1-ww*.5,q0+ww*.5,q1-ww*.5,wall,bev=.004,seg=2)
for a0,a1 in ((-2.52,-1.62),(-1.46,1.46),(1.62,2.52)):
    frame('y',a0,a1,.98,2.5,BACK,-1); frame('y',a0,a1,.24,.82,BACK,-1)
for a0,a1 in ((-1.4,.2),(.36,1.76),(1.92,3.0),(3.16,4.22)):
    frame('x',a0,a1,.98,2.5,W,-1); frame('x',a0,a1,.24,.82,W,-1)
frame('x',3.5,4.22,.98,2.5,-W,1); frame('x',3.5,4.22,.24,.82,-W,1)
wb('rail',-W,W,BACK-.028,BACK,.87,.915,wall,bev=.006); wb('railr',W-.028,W,FRONT,BACK,.87,.915,wall,bev=.006); wb('raill',-W,-W+.028,3.4,BACK,.87,.915,wall,bev=.006)
wb('base',-W,W,BACK-.025,BACK,0,.14,wall,bev=.005); wb('baser',W-.025,W,FRONT,BACK,0,.14,wall,bev=.005); wb('basel',-W,-W+.025,WY1,BACK,0,.14,wall,bev=.005)
# window
for y in (WY0,(WY0+WY1)/2-.025,WY1-.05): wb('mull',-W-.13,-W-.07,y,y+.05,0,WZ,black)
for z in (0,WZ-.05): wb('mullh',-W-.13,-W-.07,WY0,WY1,z,z+.05,black)

# ---------- ceiling (one lid) with a cove
LID=empty('LID'); e=.55; cy0,cy1=FRONT+e,BACK-e; cx=W-e
for n,a in (('cb',(-W-.2,W+.2,cy1,BACK+.2)),('cf',(-W-.2,W+.2,FRONT-.2,cy0)),('cl',(-W-.2,-cx,cy0,cy1)),('cr',(cx,W+.2,cy0,cy1))): box(n,*a,DROP,DROP+.06,white,parent=LID)
box('ctop',-W-.2,W+.2,FRONT-.2,BACK+.2,H+.02,H+.1,white,parent=LID)
for n,a in (('eb',(-cx-.02,cx+.02,cy1-.02,cy1)),('el',(-cx-.02,-cx,cy0,cy1)),('er',(cx,cx+.02,cy0,cy1))): box(n,*a,DROP-.0,DROP+.11,white,parent=LID,bev=.004)
warm='#FFB870'; cove=mat('cove','#000000',1,emit=warm,es=0)
for n,a in (('kb',(-cx,cx,cy1+.03,cy1+.06)),('kf',(-cx,cx,cy0-.06,cy0-.03)),('kl',(-cx-.06,-cx-.03,cy0,cy1)),('kr',(cx+.03,cx+.06,cy0,cy1))): box(n,*a,DROP+.07,DROP+.085,cove,parent=LID)
cob=mat('cob','#000000',1,emit='#FFD2A0',es=0); spots=[]
def spot(x,y,to,e):
    r=bpy.data.meshes.new('ring'); 
    bpy.ops.mesh.primitive_torus_add(major_radius=.045,minor_radius=.007,location=(x,y,DROP)); t=bpy.context.object; t.data.materials.append(black); t.parent=LID
    bpy.ops.mesh.primitive_cylinder_add(radius=.038,depth=.004,location=(x,y,DROP+.001)); t=bpy.context.object; t.data.materials.append(cob); t.parent=LID
    l=bpy.data.lights.new('spot','SPOT'); l.color=lin('#FFC98C')[:3]; l.spot_size=math.radians(46); l.spot_blend=.55; l.shadow_soft_size=.02; l.energy=0; o=bpy.data.objects.new('spot',l); C.objects.link(o); o.location=(x,y,DROP-.02); o.rotation_euler=(Vector(to)-Vector((x,y,DROP))).to_track_quat('-Z','Y').to_euler(); o.parent=LID; spots.append((o,e))
for x in (-2.07,-.78,.78,2.07): spot(x,BACK-.3,(x,BACK-.02,.6),95)
for y in (1.06,2.46): spot(W-.3,y,(W-.02,y,.6),70)
spot(-.35,cy1+.12,(-.1,2.3,.4),55); spot(1.7,cy1+.12,(1.6,2.1,.4),45)

# ---------- furniture
def loops(name,col,sc,st,dist):
    m=mat(name,col,.95); nt=m.node_tree; N,L=nt.nodes,nt.links; tc=N.new('ShaderNodeTexCoord'); v=N.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=sc; v.inputs['Randomness'].default_value=1
    nz=N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=sc*.35; nz.inputs['Detail'].default_value=3; ma=N.new('ShaderNodeMixRGB'); ma.inputs[0].default_value=.06; L.new(tc.outputs['Object'],ma.inputs[1]); L.new(nz.outputs[1],ma.inputs[2]); L.new(tc.outputs['Object'],nz.inputs['Vector']); L.new(ma.outputs[0],v.inputs['Vector'])
    b=N.new('ShaderNodeBump'); b.invert=True; b.inputs['Strength'].default_value=st; b.inputs['Distance'].default_value=dist; L.new(v.outputs['Distance'],b.inputs['Height']); L.new(b.outputs[0],N['Principled BSDF'].inputs['Normal'])
    r=N.new('ShaderNodeMixRGB'); r.inputs[1].default_value=lin(col); r.inputs[2].default_value=tuple(c*.55 for c in lin(col)[:3])+(1,); L.new(v.outputs['Distance'],r.inputs[0]); L.new(r.outputs[0],N['Principled BSDF'].inputs['Base Color']); return m
bou=loops('boucle','#E9E1D3',95,.8,.006); bou.node_tree.nodes['Principled BSDF'].inputs['Sheen Weight'].default_value=.3
SOFA=empty('SOFA',(0,3.45,0)); SW=2.44
def cush(n,x0,x1,y0,y1,z0,z1,m,bev,puff=.0,tilt=0):
    o=box(n,x0,x1,y0,y1,z0,z1,m,bev=0,parent=SOFA)
    b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=6
    s=o.modifiers.new('s','SUBSURF'); s.subdivision_type='SIMPLE'; s.levels=s.render_levels=3
    if puff:
        c=o.modifiers.new('c','CAST'); c.factor=puff; c.cast_type='SPHERE'; c.use_radius_as_size=False; c.size=max(x1-x0,z1-z0)/2
    for p in o.data.polygons: p.use_smooth=True
    o.rotation_euler[0]=tilt; return o
h=SW/2
cush('base',-h+.04,h-.04,-.46,.46,.09,.27,bou,.05)
cush('arml',-h,-h+.24,-.48,.48,.09,.6,bou,.1); cush('armr',h-.24,h,-.48,.48,.09,.6,bou,.1); cush('bk',-h+.02,h-.02,.24,.5,.09,.74,bou,.1)
for x0,x1 in ((-h+.25,-.005),(.005,h-.25)):
    cush('seat',x0,x1,-.5,.28,.27,.45,bou,.07,.04); cush('back',x0+.01,x1-.01,.05,.3,.43,.82,bou,.1,.08,tilt=-.16)
for x in(-h+.12,h-.12):
    for y in(-.38,.38): box('leg',x-.02,x+.02,y-.02,y+.02,0,.1,black,parent=SOFA)
vel1=mat('velvet1','#B9801F',.8,Sheen_Weight=.7); vel2=mat('velvet2','#7A2A1D',.8,Sheen_Weight=.7); lin1=mat('lin1',rough=.9); tex(lin1,'rough_linen',2,tint='#D9D2C4',nor=.8,sat=.4,rough=False)
def pillow(x,y,z,s,m,ry,rx):
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=28,y_subdivisions=28,size=1); o=bpy.context.object; me=o.data
    import bmesh; bm=bmesh.new(); bm.from_mesh(me); top=bm.faces[:]; dup=bmesh.ops.duplicate(bm,geom=bm.verts[:]+bm.edges[:]+top)
    dv=set(v for v in dup['geom'] if isinstance(v,bmesh.types.BMVert))
    for v in bm.verts:
        u,w=v.co.x*2,v.co.y*2; t=((1-u**4)*(1-w**4))**.55*.17; pinch=1-.07*(abs(u)**2*(1-abs(w)**2)*0+ (1-abs(u))*abs(w)**6*1+(1-abs(w))*abs(u)**6*1)
        v.co.x*=pinch; v.co.y*=pinch; v.co.z=t*(-1 if v in dv else 1)+.004*math.sin(9*u+3*w)*t*6
    for f in dup['geom']:
        if isinstance(f,bmesh.types.BMFace): f.normal_flip()
    bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=.0005); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth=True
    me.materials.append(m); o.scale=(s,s,s); o.location=(x,y,z); o.rotation_euler=(math.radians(90)+rx,ry,0); o.parent=SOFA
pillow(-.78,-.06,.68,.48,vel2,.08,-.28); pillow(-.5,-.16,.645,.4,lin1,-.12,-.3); pillow(.78,-.06,.67,.46,vel1,-.1,-.28)
TABLE=gltf('coffee_table_round_01',(0,2.12,0),.5,.88); tabz=.49*.88
BOWL=gltf('wooden_bowl_01',(-.18,2.22,tabz),0,1.15)
bk=empty('books',(.22,2.02,tabz)); 
for i,(c,wd,dp,t,r) in enumerate((('#23333A',.3,.22,.03,.1),('#E4DCCB',.27,.2,.024,-.12),('#A8402A',.23,.17,.02,.2))):
    z=sum((.03,.024,.02)[:i]); o=box('bk',-wd/2,wd/2,-dp/2,dp/2,z,z+t,mat('b%d'%i,c,.6),bev=.002,parent=bk); o.rotation_euler[2]=r
VB=gltf('brass_vase_03',(.24,2.03,tabz+.074),0,.9)
CHAIR=gltf('mid_century_lounge_chair',(1.86,2.0,0),math.radians(-62),.98)
SIDE=gltf('side_table_tall_01',(-1.55,3.62,0),0,.8); V1=gltf('ceramic_vase_02',(-1.55,3.62,.61),0,1.05)
dry=mat('stem','#8A6A45',.9)
random.seed(4); br=empty('branches',(-1.55,3.62,.9)); 
for i in range(11):
    cu=bpy.data.curves.new('st','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.0032; sp=cu.splines.new('BEZIER'); sp.bezier_points.add(2); a=random.uniform(0,6.28); r=random.uniform(.1,.34); hh=random.uniform(.45,.8)
    for p,(x,y,z) in zip(sp.bezier_points,((0,0,-.2),(math.cos(a)*r*.35,math.sin(a)*r*.25,hh*.5),(math.cos(a)*r,math.sin(a)*r*.6,hh))): p.co=(x,y,z); p.handle_left_type=p.handle_right_type='AUTO'
    o=bpy.data.objects.new('st',cu); C.objects.link(o); cu.materials.append(dry); o.parent=br
    for j in range(16):
        t=random.uniform(.35,1); bpy.ops.mesh.primitive_uv_sphere_add(segments=8,ring_count=6,radius=random.uniform(.007,.013),location=(math.cos(a)*r*t*t+random.uniform(-.02,.02),math.sin(a)*r*.6*t*t+random.uniform(-.02,.02),hh*t)); q=bpy.context.object; q.data.materials.append(lin1 if j%3 else vel1); q.parent=br
PLANT=gltf('pachira_aquatica_01',(2.2,3.85,.32),1.2,.98,pick='_d',shift=(4.06,.1))
potm=mat('pot','#2A2E30',.7); bpy.ops.mesh.primitive_cylinder_add(radius=.21,depth=.4,vertices=64,location=(0,0,-.12)); p=bpy.context.object; p.data.materials.append(potm); bv=p.modifiers.new('b','BEVEL'); bv.width=.03; bv.segments=4; p.parent=PLANT
for f in p.data.polygons: f.use_smooth=True

# rug
rugm=loops('rug','#CFC6B6',120,1,.006); band=mat('band','#6E2A1E',1)
RUG=empty('RUG',(0,2.35,0)); RW,RD=3.7,2.75
box('rug',-RW/2,RW/2,-RD/2,RD/2,.002,.018,rugm,bev=.008,parent=RUG)
for k in (.13,.2):
    t=.018
    for a in ((-RW/2+k,RW/2-k,-RD/2+k,-RD/2+k+t),(-RW/2+k,RW/2-k,RD/2-k-t,RD/2-k),(-RW/2+k,-RW/2+k+t,-RD/2+k,RD/2-k),(RW/2-k-t,RW/2-k,-RD/2+k,RD/2-k)): box('band',*a,.0182,.0195,band,parent=RUG)
# art
am=mat('art',rough=.85); t=am.node_tree.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(DL+'art.png'); am.node_tree.links.new(t.outputs[0],am.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
AW,AH=1.6,1.1; ART=empty('ART',(0,BACK-.03,1.62))
box('fr',-AW/2-.025,AW/2+.025,-.035,.0,-AH/2-.025,AH/2+.025,mat('oak','#8A6238',.5),bev=.003,parent=ART)
me=bpy.data.meshes.new('cv'); me.from_pydata([(-AW/2,-.036,-AH/2),(AW/2,-.036,-AH/2),(AW/2,-.036,AH/2),(-AW/2,-.036,AH/2)],[],[(0,1,2,3)]); uv=me.uv_layers.new(); 
for i,c in enumerate(((0,0),(1,0),(1,1),(0,1))): uv.data[i].uv=c
o=bpy.data.objects.new('cv',me); C.objects.link(o); me.materials.append(am); o.parent=ART
# curtains: hang from the rod down (origin at the top)
drape=mat('drape',rough=.9); tex(drape,'rough_linen',1.5,tint='#CFC3AE',nor=.5,sat=.5,val=1.1,rough=False)
sheer=mat('sheer','#F4F1EA',.9); sn=sheer.node_tree; tr=sn.nodes.new('ShaderNodeBsdfTranslucent'); tr.inputs[0].default_value=lin('#F4F1EA'); tp=sn.nodes.new('ShaderNodeBsdfTransparent'); a1=sn.nodes.new('ShaderNodeMixShader'); a2=sn.nodes.new('ShaderNodeMixShader'); a1.inputs[0].default_value=.6; a2.inputs[0].default_value=.38
pb=sn.nodes['Principled BSDF']; sn.links.new(pb.outputs[0],a1.inputs[1]); sn.links.new(tr.outputs[0],a1.inputs[2]); sn.links.new(a1.outputs[0],a2.inputs[1]); sn.links.new(tp.outputs[0],a2.inputs[2]); sn.links.new(a2.outputs[0],sn.nodes['Material Output'].inputs[0])
def curtain(n,y0,y1,x,m,folds,amp):
    nx=folds*14; vs=[];fs=[]; nz=14
    for j in range(nz+1):
        z=-j/nz
        for i in range(nx+1):
            u=i/nx; ph=u*folds*2*math.pi; k=.75+.25*(-z); vs.append((x+amp*k*math.sin(ph)+.012*math.sin(ph*.37+z*3),y0+(y1-y0)*u+amp*.35*k*math.sin(2*ph),z))
    for j in range(nz):
        for i in range(nx): a=j*(nx+1)+i; fs.append((a,a+1,a+nx+2,a+nx+1))
    me=bpy.data.meshes.new(n); me.from_pydata(vs,[],fs); o=bpy.data.objects.new(n,me); C.objects.link(o); me.materials.append(m)
    for p in me.polygons: p.use_smooth=True
    return o
DR=[curtain('d1',.0,1.0,0,drape,8,.05),curtain('d2',0,1.0,0,drape,8,.05)]; SH=curtain('sh',2.0,WY1+.02,-W+.07,sheer,11,.025)
bpy.ops.mesh.primitive_cylinder_add(radius=.014,depth=1,rotation=(math.radians(90),0,0)); ROD=bpy.context.object; ROD.data.materials.append(brass)
# pendant: linen dome
PEND=empty('PEND',(0,2.12,H)); shade=mat('shade','#E9DFCB',.9,emit='#FFC27A',es=0); prof=[]
for i in range(25): a=i/24*math.pi/2; prof.append((math.sin(a),math.cos(a)*.62))
vs=[];fs=[];seg=72
for (r,z) in prof:
    for s_ in range(seg): a=s_/seg*2*math.pi; q=1+.006*math.cos(a*24); vs.append((r*q*math.cos(a),r*q*math.sin(a),z))
for i in range(24):
    for s_ in range(seg): fs.append((i*seg+s_,(i+1)*seg+s_,(i+1)*seg+(s_+1)%seg,i*seg+(s_+1)%seg))
me=bpy.data.meshes.new('dome'); me.from_pydata(vs,[],fs); DOME=bpy.data.objects.new('dome',me); C.objects.link(DOME); me.materials.append(shade)
sm=DOME.modifiers.new('s','SOLIDIFY'); sm.thickness=.01
for p in me.polygons: p.use_smooth=True
bpy.ops.mesh.primitive_uv_sphere_add(radius=.055,location=(0,0,0)); BULB=bpy.context.object; bulbm=mat('bulb','#000000',1,emit='#FFD0A0',es=0); BULB.data.materials.append(bulbm)
bpy.ops.mesh.primitive_cylinder_add(radius=.005,depth=1); CORD=bpy.context.object; CORD.data.materials.append(black)
pl=bpy.data.lights.new('pl','POINT'); pl.color=lin('#FFC285')[:3]; pl.shadow_soft_size=.12; pl.energy=0; PL=bpy.data.objects.new('pl',pl); C.objects.link(PL)

# ---------- daylight
S.world=bpy.data.worlds.new('w'); S.world.use_nodes=True; bg=S.world.node_tree.nodes['Background']; bg.inputs[0].default_value=lin('#DCE6EE')
wn=S.world.node_tree; lp=wn.nodes.new('ShaderNodeLightPath'); bg2=wn.nodes.new('ShaderNodeBackground'); bg2.inputs[0].default_value=lin('#DADCD8'); bg2.inputs[1].default_value=1.9; wm=wn.nodes.new('ShaderNodeMixShader'); wn.links.new(lp.outputs['Is Camera Ray'],wm.inputs[0]); wn.links.new(bg.outputs[0],wm.inputs[1]); wn.links.new(bg2.outputs[0],wm.inputs[2]); wn.links.new(wm.outputs[0],wn.nodes['World Output'].inputs[0])
sun=bpy.data.lights.new('sun','SUN'); sun.angle=.012; sun.color=lin('#FFD9A8')[:3]; SUN=bpy.data.objects.new('sun',sun); C.objects.link(SUN)
SUN.rotation_euler=(Vector((1,.5,-.5))).to_track_quat('-Z','Y').to_euler()
win=bpy.data.lights.new('win','AREA'); win.shape='RECTANGLE'; win.size=2.3; win.size_y=2.3; win.color=lin('#DCE8F5')[:3]; WIN=bpy.data.objects.new('win',win); C.objects.link(WIN); WIN.location=(-W-.35,2.1,1.25); WIN.rotation_euler=(0,math.radians(-90),0); WIN.visible_camera=False

# ---------- state
def ease(t,a,b):
    t=max(0,min(1,(t-a)/(b-a))); return t*t*(3-2*t)
def lerp(a,b,t): return a+(b-a)*t
# the four measurements: 0 = common mistake, 1 = right
SIZES=dict(rug=((1.5,1.1),(RW,RD)),art=((.62,.43,1.98),(AW,AH,1.62)),curtain=((2.25,.75),(DROP-.02,.0)),pend=((.24,2.3),(.92,1.98)))
def rug(t): 
    a,b=SIZES['rug']; RUG.scale=(lerp(a[0],b[0],t)/RW,lerp(a[1],b[1],t)/RD,1); RUG.location=(lerp(0,0,t),lerp(2.12,2.35,t),0)
def art(t):
    a,b=SIZES['art']; ART.scale=(lerp(a[0],b[0],t)/AW,)*3; ART.location=(0,BACK-.03,lerp(a[2],b[2],t))
def curt(t,drop=1):
    a,b=SIZES['curtain']; top=lerp(a[0],b[0],t); bot=lerp(a[1],.015,t); ln=(top-bot)*drop
    y0,y1=lerp(WY0-.05,WY0-.62,t),lerp(WY1+.05,WY1+.52,t); w=lerp(.42,.72,t)
    DR[0].location=(-W+.14,y0,top); DR[0].scale=(1,w,max(ln,.001)); DR[1].location=(-W+.14,y1-w,top); DR[1].scale=(1,w,max(ln,.001))
    SH.location=(0,0,lerp(2.25,b[0],t)); SH.scale=(1,1,max((SH.location.z-.02)*drop,.001))
    ROD.location=(-W+.14,(y0+y1)/2,top+.012); ROD.scale=(1,1,(y1-y0)+.12)
def pend(t,lift=0):
    a,b=SIZES['pend']; r=lerp(a[0],b[0],t)/2; z=lerp(a[1],b[1],t)+lift; DOME.scale=(r,r,r); DOME.location=(0,2.12,z); BULB.location=(0,2.12,z+r*.22); BULB.scale=(min(1,r/.3),)*3; PL.location=(0,2.12,z+r*.1)
    top=z+r*.62; CORD.location=(0,2.12,(top+H+.02+lift)/2); CORD.scale=(1,1,max(H+.02+lift-top,.01))
def lights(day=1,cv=1,cb=1,pn=1,sunk=1):
    bg.inputs[1].default_value=.9*day; sun.energy=9*day*sunk; win.energy=130*day
    cove.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=26*cv
    cob.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=14*cb
    for o,e in spots: o.data.energy=e*cb
    pl.energy=62*pn; shade.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.55*pn; bulbm.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=18*pn
cam=bpy.data.cameras.new('cam'); CAM=bpy.data.objects.new('cam',cam); C.objects.link(CAM); S.camera=CAM
def view(portrait=False):
    cam.sensor_fit='HORIZONTAL'
    if portrait: CAM.location=(0,-1.52,1.38); cam.lens=30; cam.shift_y=.0; cam.sensor_width=36*.62
    else: CAM.location=(0,-1.52,1.36); cam.lens=24.5; cam.sensor_width=36; cam.shift_y=.012
    CAM.rotation_euler=(math.radians(90),0,0)
def render_setup(w,h,spp,look='AgX - Medium High Contrast',exp=0.0,transparent=False):
    p=bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type='METAL'; p.get_devices()
    for d in p.devices: d.use=d.type=='METAL'
    S.render.engine='CYCLES'; c=S.cycles; c.device='GPU'; c.samples=spp; c.use_adaptive_sampling=True; c.adaptive_threshold=.03; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.denoising_use_gpu=True
    c.max_bounces=7; c.diffuse_bounces=4; c.glossy_bounces=3; c.transparent_max_bounces=8; c.sample_clamp_indirect=4; c.caustics_reflective=c.caustics_refractive=False
    S.render.resolution_x=w; S.render.resolution_y=h; S.render.resolution_percentage=100; S.render.use_persistent_data=True; S.render.film_transparent=transparent
    S.view_settings.view_transform='AgX'; S.view_settings.look=look; S.view_settings.exposure=exp
    S.render.image_settings.file_format='PNG'
def shot(path): S.render.filepath=path; bpy.ops.render.render(write_still=True)
