"""Original 34-second Blender space explainer using NASA public texture maps."""
import bpy, math, random, sys, argparse
from pathlib import Path
from mathutils import Vector
p=argparse.ArgumentParser();p.add_argument('--output-dir',required=True);p.add_argument('--preview',action='store_true');p.add_argument('--fps',type=int,default=24);p.add_argument('--width',type=int,default=720);p.add_argument('--height',type=int,default=1280);A=p.parse_args(sys.argv[sys.argv.index('--')+1:]);OUT=Path(A.output_dir);OUT.mkdir(parents=True,exist_ok=True);ROOT=Path(__file__).resolve().parents[3];ASSET=ROOT/'assets'/'space'/'nasa'
random.seed(421);bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)

def rgb(c):
 h=c.lstrip('#');a=[int(h[i:i+2],16)/255 for i in (0,2,4)];return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in a)
M={}
def em(c):
 if c in M:return M[c]
 m=bpy.data.materials.new(c);m.use_nodes=True;n=m.node_tree.nodes;n.clear();e=n.new('ShaderNodeEmission');e.inputs['Color'].default_value=(*rgb(c),1);o=n.new('ShaderNodeOutputMaterial');m.node_tree.links.new(e.outputs[0],o.inputs[0]);M[c]=m;return m
WHITE='#F5F9FF';CYAN='#65D9FF';AMBER='#FFBE5C';MUTED='#7EA0C1';DARK='#09172B';NAVY='#061020';LINE='#47789D'

def empty(name,loc=(0,0,0),parent=None):
 o=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(o);o.parent=parent;o.location=loc;return o

def poly(name,pts,c,parent=None,z=0):
 m=bpy.data.meshes.new(name);m.from_pydata([(x,y,0) for x,y in pts],[],[list(range(len(pts)))]);m.update();o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o);o.parent=parent;o.location.z=z;o.data.materials.append(em(c));return o

def disc(name,x,y,r,c,parent,z=-2,ry=None):
 o=poly(name,[(r*math.cos(i*math.tau/64),(ry or r)*math.sin(i*math.tau/64)) for i in range(64)],c,parent,z);o.location.x=x;o.location.y=y;return o

def roundrect(name,x,y,w,h,r,c,parent,z=5):
 pts=[]
 for cx,cy,a in [(w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)]:
  for i in range(12):ang=math.radians(a+i*90/11);pts.append((cx+r*math.cos(ang),cy+r*math.sin(ang)))
 o=poly(name,pts,c,parent,z);o.location.x=x;o.location.y=y;return o
font=bpy.data.fonts.load('/System/Library/Fonts/Supplemental/Arial Bold.ttf');heavy=bpy.data.fonts.load('/System/Library/Fonts/Supplemental/Arial Black.ttf')
def text(name,body,x,y,size,c,parent,z=5.2,bold=True):
 cu=bpy.data.curves.new(name,'FONT');cu.body=body;cu.align_x='CENTER';cu.align_y='CENTER';cu.size=size;cu.space_line=.95;cu.font=heavy if bold else font;o=bpy.data.objects.new(name,cu);bpy.context.collection.objects.link(o);o.parent=parent;o.location=(x,y,z);cu.materials.append(em(c));return o

def stroke(name,pts,width,c,parent,z=2.7):
 cu=bpy.data.curves.new(name,'CURVE');cu.dimensions='3D';cu.bevel_depth=width;cu.bevel_resolution=1;sp=cu.splines.new('POLY');sp.points.add(len(pts)-1)
 for bp,(x,y) in zip(sp.points,pts):bp.co=(x,y,0,1)
 o=bpy.data.objects.new(name,cu);bpy.context.collection.objects.link(o);o.parent=parent;o.location.z=z;cu.materials.append(em(c));return o

def key(o,prop,t,v):setattr(o,prop,v);o.keyframe_insert(data_path=prop,frame=1+round(t*A.fps))
def seq(o,prop,pairs):
 for t,v in pairs:key(o,prop,t,v)

def texturemat(name,path,moon=False):
 m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;bs=n.get('Principled BSDF');tx=n.new('ShaderNodeTexImage');tx.image=bpy.data.images.load(str(path),check_existing=True);tx.image.pack();l.new(tx.outputs['Color'],bs.inputs['Base Color']);bs.inputs['Roughness'].default_value=.86 if moon else .76
 if 'Specular IOR Level' in bs.inputs:bs.inputs['Specular IOR Level'].default_value=.23 if moon else .18
 if 'Emission Color' in bs.inputs:l.new(tx.outputs['Color'],bs.inputs['Emission Color']);bs.inputs['Emission Strength'].default_value=.055 if moon else .11
 if moon:
  bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.14;bump.inputs['Distance'].default_value=.035;l.new(tx.outputs['Color'],bump.inputs['Height']);l.new(bump.outputs['Normal'],bs.inputs['Normal'])
 return m
EARTH=texturemat('NASA Blue Marble Earth',ASSET/'earth-blue-marble.png');MOON=texturemat('NASA LROC Moon',ASSET/'moon-lroc.jpg',True)

def planet(name,x,y,r,material,parent,start,end,tilt=-75,earth=False):
 root=empty(name,(x,y,0),parent);axis=empty(name+' tilted axis',(0,0,0),root);axis.rotation_euler[0]=math.radians(tilt)
 bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=64,radius=r);o=bpy.context.object;o.name=name+' textured globe';o.parent=axis;o.location=(0,0,0);o.data.materials.append(material)
 for f in o.data.polygons:f.use_smooth=True
 seq(o,'rotation_euler',[(start,(0,0,.45)),(end,(0,0,.45+(.6 if earth else .10)))])
 if earth:
  # Thin illustrative blue halo behind the real spherical Earth surface.
  for j,(factor,c) in enumerate([(1.05,'#091E33'),(1.032,'#103A57'),(1.016,'#245D86'),(1.008,'#5797B5')]):disc('Atmospheric rim',0,0,r*factor,c,root,-r-.025+j*.006)
 return root

def arrow(name,color,parent,length=.7):
 root=empty(name,(0,0,3.1),parent);poly('Vector shaft',[(0,-.047),(length-.18,-.047),(length-.18,.047),(0,.047)],color,root,0);poly('Vector head',[(length,0),(length-.21,-.15),(length-.21,.15)],color,root,.01);return root

def point_arrow(arrow,t,origin,angle,scale=1):
 key(arrow,'location',t,(origin[0],origin[1],3.1));key(arrow,'rotation_euler',t,(0,0,angle));key(arrow,'scale',t,(scale,scale,1))

def orbit_ring(parent,cx,cy,r,color=LINE):
 for j in range(60):
  start=j*math.tau/60;end=start+.072;pts=[(cx+r*math.cos(start+(end-start)*k/5),cy+r*math.sin(start+(end-start)*k/5)) for k in range(6)];stroke('Orbit dash',pts,.012,color,parent,.40)

def background(root):
 # Dark space field of tiny individual stars, with subtle cool-blue depths.
 roundrect('Space background',0,0,6.35,11.1,.08,NAVY,root,-5)
 # Keep the star field clean to highlight the planetary textures.
 for j in range(135):
  x=random.uniform(-3.0,3.0);y=random.uniform(-5.4,5.4);r=random.choice([.009,.012,.014,.020,.023]);disc('Star',x,y,r,random.choice(['#52718A','#91AFC7','#C6D9F1','#E8F1FC']),root,-4.6)
 roundrect('Space series badge',-1.38,4.84,2.65,.40,.16,'#153B5A',root,5);text('Series','TOONIVERSE  /  SPACE',-1.38,4.84,.17,CYAN,root,5.15,False)
 # The diagram is illustrative; scale should not be mistaken for real separation.
 text('Scale note','ILLUSTRATION  •  NOT TO SCALE',-.12,-4.80,.145,MUTED,root,5.1,False)

def title(root,a,b=None):
 text('Hook',a,-.08,3.66,.48,WHITE,root,5.2)
 if b:text('Hook subtitle',b,-.08,2.93,.23,CYAN,root,5.2,False)

def caption(root,a,b=None):
 roundrect('Caption dark panel',-.10,-3.79,5.26,1.24,.20,'#0D2139',root,5.0);roundrect('Caption accent',-2.65,-3.79,.053,.96,.025,CYAN,root,5.1)
 text('Caption',a,-.10,-3.54,.286,WHITE,root,5.25,True)
 if b:text('Caption second',b,-.10,-4.02,.238,CYAN,root,5.25,False)

def label(root,name,x,y,c=WHITE):
 roundrect(name+' tag',x,y,1.25,.35,.13,'#132A42',root,4.8);text(name,name,x,y,.18,c,root,5.0,False)

def smallbar(root,textline,x,y,c):
 roundrect('Legend',x,y,2.18,.38,.13,'#102C45',root,5.0);disc('Legend dot',x-.91,y,.055,c,root,5.11);text('Legend label',textline,x+.08,y,.155,c,root,5.2,False)

P=[]
for i in range(6):
 r=empty('Scene %d'%i,(i*18,0,0));background(r);P.append(r)
# 1: dramatic Earth and Moon close-up with strong contrast and question.
r=P[0];title(r,'CHAND DHARTI PAR\nGIRTA KYUN NAHI?','Gravity hai... toh kya rokti hai?');e=planet('Earth',-.58,-.60,1.58,EARTH,r,0,4,earth=True);m=planet('Moon',1.58,1.45,.48,MOON,r,0,4);seq(m,'location',[(0,(1.73,1.58,0)),(4,(1.42,1.35,0))]);label(r,'EARTH',-.6,-2.36,CYAN);label(r,'MOON',1.54,.78,WHITE);caption(r,'Moon Earth ke paas hai...','phir bhi takrata kyun nahi?')
# 2: gravitational attraction shown by arrow.
r=P[1];title(r,'GRAVITY TOH HAI!','Earth ka pull Moon par bhi lagta hai');e=planet('Earth',0,-.73,1.25,EARTH,r,4,9,earth=True);m=planet('Moon',.0,1.50,.38,MOON,r,4,9);g=arrow('Gravity towards Earth',AMBER,r,1.00);point_arrow(g,4,(0,1.04),-math.pi/2,.1);point_arrow(g,4.7,(0,1.04),-math.pi/2,1);point_arrow(g,9,(0,1.04),-math.pi/2,1);smallbar(r,'GRAVITY PULL',1.45,.60,AMBER);caption(r,'Gravity Moon ko','Earth ki taraf kheenchti hai.')
# 3: explicitly hypothetical no sideways velocity. It would fall inwards.
r=P[2];title(r,'AGAR SPEED\nZERO HOTI...','Hypothetical example');e=planet('Earth',0,-.94,1.15,EARTH,r,9,14,earth=True);m=planet('Moon',0,1.72,.34,MOON,r,9,14);g=arrow('Inward pull',AMBER,r,.75);seq(m,'location',[(9,(0,1.72,0)),(10,(0,1.67,0)),(11,(0,1.38,0)),(12,(0,.93,0)),(13.1,(0,.51,0)),(14,(0,.51,0))]);point_arrow(g,9,(0,1.30),-math.pi/2);point_arrow(g,11,(0,.98),-math.pi/2);point_arrow(g,12,(0,.55),-math.pi/2,.7);point_arrow(g,13.1,(0,.12),-math.pi/2,.12);caption(r,'Sideways speed na ho,','toh Moon Earth ki taraf girta.')
# 4/5: gravity changes direction of sideways velocity, keeping a curved path.
for panel,start,end,travel in [(3,14,20,math.pi*.65),(4,20,28,math.tau*.88)]:
 r=P[panel];title(r,'LEKIN SIDEWAYS\nSPEED BHI HAI!' if panel==3 else 'CONTINUOUS\nFREE FALL','Gravity direction modti hai' if panel==3 else 'Orbit = girna, lekin Earth ko miss karna');cx,cy=0,-.40;R=1.91;e=planet('Earth',cx,cy,.79,EARTH,r,start,end,earth=True);m=planet('Moon',cx,cy+R,.23,MOON,r,start,end);orbit_ring(r,cx,cy,R);g=arrow('Gravity vector',AMBER,r,.65);v=arrow('Tangential speed vector',CYAN,r,.74)
 for j in range(round((end-start)*12)+1):
  t=start+j/12;theta=math.pi/2-travel*(t-start)/(end-start);x=cx+R*math.cos(theta);y=cy+R*math.sin(theta);key(m,'location',t,(x,y,0));gx=x-.28*math.cos(theta);gy=y-.28*math.sin(theta);point_arrow(g,t,(gx,gy),theta+math.pi);vx=x+.28*math.sin(theta);vy=y-.28*math.cos(theta);point_arrow(v,t,(vx,vy),theta-math.pi/2)
 smallbar(r,'GRAVITY',-1.33,-2.91,AMBER);smallbar(r,'SIDEWAYS SPEED',1.05,-2.91,CYAN)
 caption(r,'Sideways motion + gravity','Moon ka raasta curve hota hai.') if panel==3 else caption(r,'Moon girta rehta hai...','par har baar Earth ko miss karta hai!')
# 6: quantitative conclusion without misleading visual scale.
r=P[5];title(r,'27.3 DIN','Moon ki ek orbit');e=planet('Earth',-.65,-.37,1.48,EARTH,r,28,34,earth=True);m=planet('Moon',1.62,1.47,.39,MOON,r,28,34);seq(m,'location',[(28,(1.67,1.55,0)),(34,(1.38,1.3,0))]);stroke('Distance dashed',[(-.12,.66),(.92,1.19)],.012,CYAN,r,2.8);roundrect('Distance card',-.05,-2.57,4.92,.72,.17,'#15334F',r,4.9);text('Distance value','3,84,400 km',-.05,-2.57,.36,CYAN,r,5.05);caption(r,'Earth–Moon average distance','Source: NASA Science  •  NASA SVS')
# Lighting physically shades the mapped 3D planets; text/diagram objects are unlit.
scene=bpy.context.scene;scene.render.engine='BLENDER_EEVEE';scene.render.resolution_x=A.width;scene.render.resolution_y=A.height;scene.render.resolution_percentage=100;scene.render.fps=A.fps;scene.frame_start=1;scene.frame_end=round(34*A.fps);scene.world.color=(.018,.024,.035);scene.view_settings.view_transform='AgX';scene.view_settings.exposure=.35
try:scene.view_settings.look='AgX - Medium High Contrast';scene.eevee.taa_render_samples=24
except Exception:pass
sun=bpy.data.lights.new('Sunlight','SUN');sun.energy=2.7;sun.color=(1,.94,.83);sun.angle=.06;o=bpy.data.objects.new('Solar key',sun);bpy.context.collection.objects.link(o);o.rotation_euler=Vector((.7,-.65,-.65)).to_track_quat('-Z','Y').to_euler()
fill=bpy.data.lights.new('Cool Earthshine','SUN');fill.energy=.24;fill.color=(.52,.70,1);o=bpy.data.objects.new('Fill',fill);bpy.context.collection.objects.link(o);o.rotation_euler=Vector((-.5,.1,-1)).to_track_quat('-Z','Y').to_euler()
for i,t in enumerate([0,4,9,14,20,28]):
 d=bpy.data.cameras.new('SpaceCam %d'%i);d.type='ORTHO';d.ortho_scale=10.8;cam=bpy.data.objects.new('SpaceCam %d'%i,d);bpy.context.collection.objects.link(cam);cam.location=(i*18,0,20);cam.rotation_euler=(0,0,0);mark=scene.timeline_markers.new('Shot '+str(i+1),frame=1+round(t*A.fps));mark.camera=cam
scene.camera=bpy.data.objects['SpaceCam 0'];scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGB';scene.frame_set(1);bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'moon-orbit.blend'))
if A.preview:
 for t in [1,6,11.5,17,24,30]:scene.frame_set(1+round(t*A.fps));scene.render.filepath=str(OUT/f'key-{int(t*10):03}.png');bpy.ops.render.render(write_still=True)
else:scene.render.filepath=str(OUT/'frame_');bpy.ops.render.render(animation=True)
print('MOON_ORBIT_BLENDER_COMPLETE',flush=True)
