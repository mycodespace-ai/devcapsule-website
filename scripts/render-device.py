import os,random,math,bpy
from mathutils import Vector
from math import sin,cos,pi
P=bpy
P.ops.wm.read_factory_settings(use_empty=True)
S=P.context.scene
S.render.engine="CYCLES"
S.cycles.samples=int(os.getenv("SAMPLE",12))
S.cycles.max_bounces=12
S.cycles.transparent_max_bounces=14
S.cycles.transmission_bounces=10
S.cycles.use_denoising=True
S.render.resolution_percentage=100
S.render.resolution_x=S.render.resolution_y=int(os.getenv("DIM",870))
S.render.film_transparent=True
S.render.image_settings.file_format="WEBP"
S.render.image_settings.quality=93
S.render.image_settings.color_mode='RGBA'
S.view_settings.view_transform='AgX'
S.view_settings.look='AgX - High Contrast'
S.view_settings.exposure=-.68
S.render.filepath=os.environ["OUT"]
S.world=P.data.worlds.new("seamless")
S.world.use_nodes=True
S.world.node_tree.nodes.get('Background').inputs[0].default_value=(.82,.85,.9,1)
S.world.node_tree.nodes.get('Background').inputs[1].default_value=.64

def mat(name,c,rough=.3,metal=0,trans=0,em=0,clear=0):
 m=P.data.materials.new(name);m.use_nodes=True
 bs=m.node_tree.nodes.get("Principled BSDF")
 for n,v in [('Base Color',(*c,1)),('Roughness',rough),('Metallic',metal),('Transmission Weight',trans),('Emission Color',(*c,1)),('Emission Strength',em),('Coat Weight',clear),('Coat Roughness',.1),('IOR',1.48)]:
  bs.inputs[n].default_value=v
 return m
coal=mat("carbon",(.012,.014,.017),.27,.52)
al=mat("anodized graphite",(.052,.056,.063),.28,.82)
ink=mat("ink",(.005,.007,.009),.49,.02)
obs=mat('glassblack',(.003,.004,.006),.14,.42,clear=.8)
rim=mat("brushed",(.26,.26,.27),.23,.9)
silver=mat("chrome",(.62,.64,.65),.18,.98)
shell=mat("titanium",(.78,.79,.78),.29,.43,clear=.3)
white=mat('ceramic',(.86,.87,.84),.21,.17)
lamp=mat('light',(1,.35,.08),.18,0,0,7)
pin=mat('gold',(.57,.32,.115),.24,.88)
orange=mat("ceramic red",(1,.066,.0005),.255,.25,0,.14,.08)
rubber=mat('viton',(.36,.015,.001),.33,.22)
fire=mat('led',(1,.075,.002),.16,.2,0,3)
glass=mat("crystal",(.91,.97,.99),.048,0,1,0,.3)
frost=mat("frost",(.69,.75,.80),.16,.1,.76)
def bevel(o,amt,segs=4):
 if amt>0:
  b=o.modifiers.new('fillet','BEVEL');b.width=amt;b.segments=segs;b.harden_normals=True
  n=o.modifiers.new('normals','WEIGHTED_NORMAL');n.keep_sharp=True
def shape(v,f,m,name='part'):
 me=P.data.meshes.new(name);me.from_pydata(v,[],f);me.update()
 ob=P.data.objects.new(name,me);S.collection.objects.link(ob);ob.data.materials.append(m)
 return ob
def panel(x,y,z,w,d,h,r,m,e=.01,rot=(0,0,0),N=12):
 r=min(r,w*.499,d*.499); xy=[]
 for i,(a,b) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]):
  for j in range(N+1):
   t=(i+j/N)*pi/2;xy.append((a*(w/2-r)+r*cos(t),b*(d/2-r)+r*sin(t)))
 L=len(xy)
 o=shape([(a,b,k) for k in (-h/2,h/2) for a,b in xy],[list(range(L-1,-1,-1)),list(range(L,L*2))]+[(i,(i+1)%L,(i+1)%L+L,i+L) for i in range(L)],m)
 for p in list(o.data.polygons)[2:]:p.use_smooth=True
 o.location=(x,y,z);o.rotation_euler=rot; bevel(o,e,5)
 return o
def slab(z,w,h,r,m,e=.02):
 return panel(0,0,z,w,w,h,r,m,e,N=18)
def cyl(x,y,z,r,h,m,e=.005,rot=(0,0,0)):
 P.ops.mesh.primitive_cylinder_add(vertices=40,radius=r,depth=h,location=(x,y,z),rotation=rot)
 o=P.context.object;o.data.materials.append(m);bevel(o,e)
 for p in o.data.polygons:
  if len(p.vertices)==4:p.use_smooth=True
 return o
front=(pi/2,0,0)
right=(pi/2,0,pi/2)
def rect(x,y,z,w,d,h,m,e=.005):
 P.ops.mesh.primitive_cube_add(size=1,location=(x,y,z));o=P.context.object
 o.dimensions=(w,d,h);P.ops.object.transform_apply(location=False,rotation=False,scale=True)
 o.data.materials.append(m);bevel(o,e,3);return o
def label(x,y,z,body,m,size,rot=front):
 cu=P.data.curves.new('type','FONT');cu.body=body;cu.align_y='CENTER';cu.size=size;cu.space_character=1.16
 cu.font=font;cu.extrude=.0009
 ob=P.data.objects.new('label',cu);S.collection.objects.link(ob);ob.location=(x,y,z);ob.rotation_euler=rot;ob.data.materials.append(m)
font=P.data.fonts.load('/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf')
def screw(x,y,z,rad=.08):
 cyl(x,y,z,rad,.012,ink)
 cyl(x,y,z+.006,rad*.86,.019,silver,.004)
 P.ops.mesh.primitive_cylinder_add(vertices=6,radius=rad*.48,depth=.009,location=(x,y,z+.016))
 P.context.object.data.materials.append(ink)
def corners(z,l,r):
 for i in (1,-1):
  for j in (1,-1):screw(i*l,j*l,z,r)
def aim(o,pt):o.rotation_euler=(Vector(pt)-o.location).to_track_quat('-Z','Y').to_euler()
def light(loc,w,h,p,col=(1,1,1),focus=(0,0,1.9)):
 l=P.data.lights.new('soft','AREA');l.energy=p;l.shape='RECTANGLE';l.color=col;l.size=w;l.size_y=h
 o=P.data.objects.new('studio',l);S.collection.objects.link(o);o.location=loc;aim(o,focus)
# Base assembly
slab(.18,3.54,.18,.38,ink,.05)
slab(.31,3.86,.19,.4,al,.05)
slab(.405,3.84,.045,.4,rim,.008)
slab(.635,3.84,.43,.4,coal,.035)
slab(.843,3.84,.055,.4,obs,.012)
slab(.916,3.85,.115,.41,al,.025)
slab(.976,3.81,.024,.4,rim,.006)
slab(1,3.65,.054,.36,ink,.01)
for j in range(38):
 y=-1.42+j*.076
 panel(1.922,y,.63,.039,.334,.036,.019,al,.005,right,N=4)
for j in range(21):
 x=-1.47+j*.059
 panel(x,-1.92,.62,.03,.235,.018,.014,obs,.002,front,N=4)
for i in [0,1]:
 x=.05+i*.46
 panel(x,-1.921,.62,.32,.14,.012,.069,rim,.003,front)
 panel(x,-1.934,.62,.295,.116,.018,.05,ink,.002,front)
 rect(x,-1.945,.625,.18,.014,.023,al)
for i in [0,1,2]:
 cyl(1.24+i*.122,-1.921,.628,.038,.022,rim,.005,front)
 cyl(1.24+i*.122,-1.934,.628,.026,.008,fire if i==0 else ink,.003,front)
slab(1.053,3.34,.058,.29,al,.012)
slab(1.09,3.046,.06,.26,coal,.014)
slab(1.123,2.4,.067,.2,rim,.013)
slab(1.17,2.32,.08,.19,ink,.022)
corners(1.03,1.62,.08)
for i in range(27):
 v=(i-13)*.083
 rect(v,-1.375,1.13,.038,.148,.014,pin,.003)
 rect(1.375,v,1.13,.148,.038,.014,pin,.003)
# Middle
mid=2.14
slab(mid-.373,3.34,.092,.34,rubber,.02)
slab(mid-.318,3.61,.062,.36,fire,.015)
slab(mid,3.69,.61,.38,orange,.062)
slab(mid+.305,3.58,.04,.325,rubber,.008)
slab(mid+.35,3.59,.066,.36,orange,.016)
slab(mid+.395,3.3,.042,.3,fire,.01)
slab(mid+.43,3.05,.05,.28,orange,.01)
corners(mid+.385,1.52,.076)
label(-1.43,-1.847,mid,"DEV / CAPSULE",ink,.151)
for i in range(20):
 w=.013 if i%4!=3 else .028
 rect(.74+i*.037,-1.847,mid,w,.003,.16 if i%6 else .205,ink,.0007)
for i in range(21):
 panel(1.844,-.33+.083*i,mid,.036,.242,.01,.017,rubber,.001,right,N=4)
for i in range(3):cyl(1.847,-1.24+i*.14,mid,.036,.014,lamp,.003,right)
# Lid
slab(2.932,3.39,.11,.32,al,.035)
slab(3.008,3.64,.077,.38,rim,.014)
slab(3.227,3.93,.414,.448,glass,.066)
slab(3.226,3.625,.25,.334,shell,.046)
slab(3.366,3.54,.042,.346,white,.012)
slab(3.422,3.67,.074,.37,shell,.022)
slab(3.456,3.624,.02,.36,white,.005)
corners(3.469,1.50,.081)
# Embossed command mark
def prism(points,z,height,m,e=.012):
 L=len(points);v=[(x,y,h) for h in [z,z+height] for x,y in points]
 o=shape(v,[list(range(L-1,-1,-1)),list(range(L,2*L))]+[(i,(i+1)%L,(i+1)%L+L,i+L) for i in range(L)],m)
 bevel(o,e)
prism([(-.94,-.55),(-.38,.014),(-.94,.578),(-.736,.78),(.03,.014),(-.736,-.752)],3.463,.044,ink,.014)
panel(.55,-.56,3.487,1.045,.27,.046,.026,ink,.009)
for i in range(8):
 rect(-1.26+i*.069,1.47,3.468,.034,.125,.003,orange if i<2 else al,.0006)
label(.705,1.472,3.471,'DC-04 / 00',al,.108,(0,0,0))
for i in range(4):
 panel(1.973,-1.21+i*.125,3.209,.067,.096,.008,.03,rim,.001,right)
for index,o in enumerate(list(S.objects)):
 if o.type in ('MESH','FONT') and (o.location.z>2.7 or o.type=='MESH' and o.location.z==0): o.location.z+=.56; o["lid"]=True
ink.node_tree.nodes.get('Principled BSDF').inputs['Specular IOR Level'].default_value=.06
# studio
light((-2,-5,9),5,4,660,(1,.94,.87))
light((5,1.9,6.6),2.1,5,670,(.90,.94,1))
light((1,-7,4),2.5,6,320,(1,.92,.89))
light((-3,4.2,7.1),5,1.3,370,(1,.98,.955))
light((5,-5,2.2),.53,4,120,(1,1,1))
cam=P.data.cameras.new("iso");o=P.data.objects.new("cam",cam);S.collection.objects.link(o)
o.location=Vector((7,-10,6.45))+Vector((0,0,2.13));aim(o,(0,0,2.13));cam.type='ORTHO';cam.ortho_scale=6.94;S.camera=o
if os.getenv('STACK'):
 for frame in range(1,17):
  t=frame/16
  for obj in list(S.objects):
   if obj.type not in ('MESH','FONT'): continue
   if 'z' not in obj: obj['z']=obj.location.z
   z=obj['z']
   obj.location.z=z + (1.18*(-t) if obj.get('lid') else -.51*t if z>1.5 else 0)
  S.render.filepath=os.environ["OUT"]+f'/layer{frame}.webp'
  P.ops.render.render(write_still=True)
else:
 P.ops.render.render(write_still=True)
