"""Cinematic 3D revision of Tooniverse's Moon orbit explainer. Original shots, actual perspective and NASA textures."""
import bpy,math,random,sys,argparse
from pathlib import Path
from mathutils import Vector
p=argparse.ArgumentParser();p.add_argument('--output-dir',required=True);p.add_argument('--preview',action='store_true');p.add_argument('--width',type=int,default=720);p.add_argument('--height',type=int,default=1280);p.add_argument('--fps',type=int,default=24);A=p.parse_args(sys.argv[sys.argv.index('--')+1:]);OUT=Path(A.output_dir);OUT.mkdir(parents=True,exist_ok=True);ROOT=Path(__file__).resolve().parents[3];ASSET=ROOT/'assets'/'space'/'nasa'
random.seed(172);bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
scene=bpy.context.scene;scene.render.engine='BLENDER_EEVEE';scene.render.resolution_x=A.width;scene.render.resolution_y=A.height;scene.render.resolution_percentage=100;scene.render.fps=A.fps;scene.frame_start=1;scene.frame_end=34*A.fps;scene.world.use_nodes=True; bg=scene.world.node_tree.nodes.get('Background');bg.inputs['Color'].default_value=(.0015,.0030,.0090,1);bg.inputs['Strength'].default_value=.35;scene.view_settings.view_transform='AgX';scene.view_settings.exposure=.5
try:scene.view_settings.look='AgX - Medium High Contrast';scene.eevee.taa_render_samples=24
except Exception:pass

def rgb(c):
 h=c.lstrip('#');a=[int(h[i:i+2],16)/255 for i in (0,2,4)];return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in a)
M={}
def emit(color,strength=1):
 k=(color,strength)
 if k in M:return M[k]
 m=bpy.data.materials.new(f'{color} {strength}');m.use_nodes=True;n=m.node_tree.nodes;n.clear();e=n.new('ShaderNodeEmission');e.inputs['Color'].default_value=(*rgb(color),1);e.inputs['Strength'].default_value=strength;o=n.new('ShaderNodeOutputMaterial');m.node_tree.links.new(e.outputs[0],o.inputs[0]);M[k]=m;return m
WHITE='#F6F9FF';CYAN='#55CFFA';GOLD='#FFB04D';INK='#040D1D';MUTED='#82A8C7'

def empty(name,loc=(0,0,0),parent=None):o=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(o);o.parent=parent;o.location=loc;return o

def key(o,prop,t,v):setattr(o,prop,v);o.keyframe_insert(data_path=prop,frame=1+round(t*A.fps))
def seq(o,prop,pairs):
 for t,v in pairs:key(o,prop,t,v)

def tex(name,path,moon=False):
 m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;bs=n.get('Principled BSDF');im=n.new('ShaderNodeTexImage');im.image=bpy.data.images.load(str(path),check_existing=True);im.image.pack();l.new(im.outputs['Color'],bs.inputs['Base Color']);bs.inputs['Roughness'].default_value=.86 if moon else .77;bs.inputs['Specular IOR Level'].default_value=.17;l.new(im.outputs['Color'],bs.inputs['Emission Color']);bs.inputs['Emission Strength'].default_value=.11 if moon else .08
 if moon:
  bu=n.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.30;bu.inputs['Distance'].default_value=.026;l.new(im.outputs['Color'],bu.inputs['Height']);l.new(bu.outputs['Normal'],bs.inputs['Normal'])
 return m
EARTH=tex('NASA Blue Marble',ASSET/'earth-blue-marble.png');MOON=tex('NASA LROC moon',ASSET/'moon-lroc.jpg',True)
ATM=bpy.data.materials.new('Atmospheric limb glow');ATM.use_nodes=True;n=ATM.node_tree.nodes;n.clear();l=ATM.node_tree.links;out=n.new('ShaderNodeOutputMaterial');tr=n.new('ShaderNodeBsdfTransparent');em=n.new('ShaderNodeEmission');em.inputs['Color'].default_value=(.025,.36,.90,1);em.inputs['Strength'].default_value=.6;f=n.new('ShaderNodeFresnel');f.inputs['IOR'].default_value=1.035;mix=n.new('ShaderNodeMixShader');l.new(f.outputs[0],mix.inputs[0]);l.new(tr.outputs[0],mix.inputs[1]);l.new(em.outputs[0],mix.inputs[2]);l.new(mix.outputs[0],out.inputs[0]);
try:ATM.surface_render_method='BLENDED';ATM.use_transparency_overlap=False
except Exception:pass

def sphere(name,r,mat,parent):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=112,ring_count=72,radius=r);o=bpy.context.object;o.name=name;o.parent=parent;o.location=(0,0,0);o.data.materials.append(mat)
 for f in o.data.polygons:f.use_smooth=True
 return o

def planet(name,pos,r,material,parent,start,end,earth=False):
 root=empty(name,pos,parent);axis=empty(name+' axis',(0,0,0),root);axis.rotation_euler=(math.radians(-23.4 if earth else -7),0,0);obj=sphere(name+' globe',r,material,axis);seq(obj,'rotation_euler',[(start,(0,0,1.60)),(end,(0,0,2.11 if earth else 1.80))]);
 if earth:sphere('Thin physical-style atmosphere',r*1.012,ATM,root)
 return root

def tube(name,pts,r,mat,parent):
 cu=bpy.data.curves.new(name,'CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=3;sp=cu.splines.new('POLY');sp.points.add(len(pts)-1)
 for p,co in zip(sp.points,pts):p.co=(*co,1)
 o=bpy.data.objects.new(name,cu);bpy.context.collection.objects.link(o);o.parent=parent;cu.materials.append(mat);return o

def stars(parent):
 # Geometry starfield, no static photograph. Stars surround each local scene in genuine depth.
 verts=[];faces=[];midx=[]
 for j in range(2200):
  z=random.uniform(-1,1);a=random.random()*math.tau;rr=random.uniform(28,62);q=Vector((rr*math.sqrt(1-z*z)*math.cos(a),rr*math.sqrt(1-z*z)*math.sin(a),rr*z));s=random.choices([.025,.045,.07,.11],[.65,.25,.085,.015])[0];base=len(verts)
  verts +=[q+Vector(v) for v in [(s,0,0),(-s,0,0),(0,s,0),(0,-s,0),(0,0,s),(0,0,-s)]]
  for f in [(0,2,4),(2,1,4),(1,3,4),(3,0,4),(2,0,5),(1,2,5),(3,1,5),(0,3,5)]:faces.append(tuple(base+i for i in f));midx.append(j%3)
 mesh=bpy.data.meshes.new('Stars');mesh.from_pydata(verts,[],faces);mesh.update();o=bpy.data.objects.new('3D starfield',mesh);bpy.context.collection.objects.link(o);o.parent=parent
 for c,s in [('#B9D3E9',2),('#79A6DE',1.2),('#F7DEC0',1.4)]:mesh.materials.append(emit(c,s))
 for f,i in zip(mesh.polygons,midx):f.material_index=i

def circle(parent,r,mat,thick=.012,center=(0,0,0)):
 pts=[(center[0]+r*math.cos(i*math.tau/144),center[1]+r*math.sin(i*math.tau/144),center[2]) for i in range(145)];return tube('Orbital path',pts,thick,mat,parent)

def vector_arrow(name,color,length,parent):
 p=empty(name,(0,0,0),parent);mat=emit(color,1.6);bpy.ops.mesh.primitive_cylinder_add(vertices=24,radius=.031,depth=length-.15);o=bpy.context.object;o.name='Arrow shaft';o.parent=p;o.location=(0,0,(length-.15)/2);o.data.materials.append(mat);bpy.ops.mesh.primitive_cone_add(vertices=32,radius1=.105,radius2=0,depth=.22);o=bpy.context.object;o.name='Arrow head';o.parent=p;o.location=(0,0,length-.08);o.data.materials.append(mat);return p

def place_arrow(p,t,origin,direction,scale=1):
 v=Vector(direction);key(p,'location',t,Vector(origin));key(p,'rotation_euler',t,v.to_track_quat('Z','Y').to_euler());key(p,'scale',t,(scale,scale,scale))

font=bpy.data.fonts.load('/System/Library/Fonts/Supplemental/Arial Bold.ttf');heavy=bpy.data.fonts.load('/System/Library/Fonts/Supplemental/Arial Black.ttf')
def overlay_text(cam,name,body,xf,yf,size,c,bold=False):
 # Camera-local motion-graphics layer, scaled to the portrait frustum.
 corners=cam.data.view_frame(scene=scene);dist=1.65;hw=max(abs(v.x/v.z*dist) for v in corners);hh=max(abs(v.y/v.z*dist) for v in corners)
 cu=bpy.data.curves.new(name,'FONT');cu.body=body;cu.align_x='CENTER';cu.align_y='CENTER';cu.size=hw*2*size;cu.space_line=.92;cu.font=heavy if bold else font
 o=bpy.data.objects.new(name,cu);bpy.context.collection.objects.link(o);o.parent=cam;o.location=(xf*hw,yf*hh,-dist);cu.materials.append(emit(c,1.28));return o

def overlay_panel(cam,x,y,w,h,color):
 corners=cam.data.view_frame(scene=scene);dist=1.68;hw=max(abs(v.x/v.z*dist) for v in corners);hh=max(abs(v.y/v.z*dist) for v in corners)
 pts=[(-w*hw,-h*hh,0),(w*hw,-h*hh,0),(w*hw,h*hh,0),(-w*hw,h*hh,0)];me=bpy.data.meshes.new('caption panel');me.from_pydata(pts,[],[(0,1,2,3)]);me.update();o=bpy.data.objects.new('Small caption backplate',me);bpy.context.collection.objects.link(o);o.parent=cam;o.location=(x*hw,y*hh,-dist);me.materials.append(emit(color));return o

def camera(parent,index,start,end,loc0,loc1,target0,target1,lens,hook,caption,accent=CYAN):
 d=bpy.data.cameras.new(f'Cinematic camera {index}');d.type='PERSP';d.lens=lens;d.sensor_fit='VERTICAL';d.sensor_height=36;d.clip_start=.05;d.clip_end=150;cam=bpy.data.objects.new(f'Cinematic camera {index}',d);bpy.context.collection.objects.link(cam);cam.parent=parent
 for j in range(13):
  u=j/12;t=start+(end-start-.035)*u;loc=Vector(loc0).lerp(Vector(loc1),u);target=Vector(target0).lerp(Vector(target1),u);key(cam,'location',t,loc);key(cam,'rotation_euler',t,(target-loc).to_track_quat('-Z','Y').to_euler())
 m=scene.timeline_markers.new(f'Shot {index}',frame=1+round(start*A.fps));m.camera=cam
 overlay_text(cam,'series','TOONIVERSE   /   SPACE',-.47,.89,.025,CYAN,False)
 if hook:
  h=overlay_text(cam,'hook',hook,0,.69,.058,WHITE,True);seq(h,'scale',[(start,(.85,.85,1)),(start+.23,(1.025,1.025,1)),(start+.40,(1,1,1))])
 if caption:
  overlay_panel(cam,0,-.77,.86,.075,INK);overlay_text(cam,'caption',caption,0,-.77,.037,accent,True)
 overlay_text(cam,'Illustration scale','ILLUSTRATION  /  NOT TO SCALE',0,-.93,.021,MUTED,False)
 return cam

# Widely spaced 3D shot stages with their own starfields. No flat backplates or drawn planets.
P=[]
for i in range(9):root=empty('Space shot '+str(i+1),(i*180,0,0));stars(root);P.append(root)
# A big opening fly-past: Moon passes in foreground, Earth rotates behind.
r=P[0];e=planet('Earth',(0,-1.2,-.40),1.92,EARTH,r,0,4,True);m=planet('Moon',(1.0,1.65,.56),.55,MOON,r,0,4);seq(m,'location',[(0,(1.36,1.84,1.45)),(4,(.87,1.43,.32))]);c0=camera(r,1,1.8,4,(.65,-4.0,9.0),(1.6,-4.0,10.8),(0,-.35,0),(0,-.20,0),36,'CHAND ABHI\nGIR RAHA HAI!','Par Earth se takrata kyun nahi?')
# Opening: Moon fills the near foreground while Earth hangs behind it. The camera slips past the lunar limb.
r=P[7];e=planet('Distant Earth',(0,1.0,-2.2),2.14,EARTH,r,0,1.8,True);m=planet('Foreground Moon',(-1.25,-1.4,2.8),.63,MOON,r,0,1.8);seq(m,'location',[(0,(-1.15,-1.30,2.80)),(1.8,(-.92,-1.49,2.65))]);intro=camera(r,0,0,1.8,(.5,-2.1,6.9),(-.4,-1.9,7.7),(-.05,.0,.10),(.1,.1,.03),36,'CHAND ABHI\nGIR RAHA HAI!','')
# Gravity is an actual 3D directional arrow pointing toward Earth.
r=P[1];er=(0,-1.0,0);e=planet('Earth',er,1.47,EARTH,r,4,9,True);m=planet('Moon',(0,1.76,.18),.40,MOON,r,4,9);g=vector_arrow('Gravity',GOLD,1.0,r);place_arrow(g,4,(0,1.29,.18),(0,-1,-.1),.15);place_arrow(g,4.6,(0,1.29,.18),(0,-1,-.1),1);place_arrow(g,9,(0,1.29,.18),(0,-1,-.1),1);camera(r,2,4,9,(3.2,-5.1,11.8),(-1.8,-3.9,10.7),(0,-.1,0),(0,-.1,0),38,'EARTH KI GRAVITY','Moon ko andar kheenchti hai!',GOLD)
# Hypothetical radial free fall if initial sideways velocity were zero.
r=P[2];e=planet('Earth',(0,-1.18,0),1.32,EARTH,r,9,14,True);m=planet('Moon',(0,2.05,.12),.37,MOON,r,9,14);seq(m,'location',[(9,(0,2.05,.12)),(10,(0,1.95,.12)),(11,(0,1.62,.12)),(12,(0,1.12,.12)),(13,(0,.59,.12)),(14,(0,.59,.12))]);g=vector_arrow('Hypothetical pull',GOLD,.78,r)
for t,y,size in [(9,1.65,1),(10,1.55,1),(11,1.22,.9),(12,.73,.7),(13,.17,.06),(14,.17,.06)]:place_arrow(g,t,(0,y,.12),(0,-1,0),size)
for j in range(6):tube('Radial guide',[(0,1.80-j*.24,-.06),(0,1.68-j*.24,-.06)],.013,emit('#577A96'),r)
camera(r,3,9,14,(-2.5,-4,11),(-.3,-3.8,9.8),(0,.05,0),(0,.08,0),38,'AGAR SIDE SPEED\nZERO HOTI...','Toh Moon seedha andar girta.',GOLD)
# The actual orbital demonstration: inclined views of the orbit's 3D plane.
for idx,start,end,sweep,loc0,loc1,hook,cap in [(3,14,20,math.pi*.63,(4.0,-5.4,12.1),(-3.7,-6.6,12.4),'LEKIN MOON\nSIDEWAYS BHI JAATA HAI','Gravity + sideways motion = curved path.'),(4,20,24,math.tau*.48,(-3.5,-7.6,12.4),(4.6,-5.8,12.2),'CONTINUOUS\nFREE FALL','Girta rehta hai... magar Earth ko miss karta hai!')]:
 r=P[idx];R=2.3;e=planet('Earth',(0,0,0),1.03,EARTH,r,start,end,True);m=planet('Moon',(0,R,.0),.28,MOON,r,start,end);circle(r,R,emit('#3A6C9B',.95),.014)
 # Comet-like short cyan trace showing the motion around the curve, kept behind the Moon.
 trace=empty('Visible path history',(0,0,0),r);pts=[(R*math.cos(math.pi/2+d*.012),R*math.sin(math.pi/2+d*.012),0) for d in range(62)];tube('Recent orbital path',pts,.032,emit(CYAN,1.3),trace)
 g=vector_arrow('Gravity pull',GOLD,.78,r);v=vector_arrow('Tangential motion',CYAN,.90,r)
 for j in range(round((end-start)*18)+1):
  t=start+j/18;theta=math.pi/2-sweep*(t-start)/(end-start);x=R*math.cos(theta);y=R*math.sin(theta);key(m,'location',t,(x,y,0));key(trace,'rotation_euler',t,(0,0,theta-math.pi/2));place_arrow(g,t,(x-.31*math.cos(theta),y-.31*math.sin(theta),.02),(-math.cos(theta),-math.sin(theta),0));place_arrow(v,t,(x+.31*math.sin(theta),y-.31*math.cos(theta),.02),(math.sin(theta),-math.cos(theta),0))
 c=camera(r,idx+1,start,end,loc0,loc1,(0,0,0),(0,0,0),40,hook,cap);overlay_text(c,'legend gravity','AMBER: GRAVITY',-.44,-.61,.024,GOLD);overlay_text(c,'legend speed','CYAN: VELOCITY',.44,-.61,.024,CYAN)
# Follow shot: travel alongside the orbiting Moon. Real parallax and camera turn, not another fixed overview.
r=P[8];R=2.48;e=planet('Planet below the Moon',(0,0,0),1.35,EARTH,r,24,28,True);m=planet('Near orbiting Moon',(0,R,.1),.36,MOON,r,24,28)
trail=empty('Moon trail',(0,0,0),r);tube('Moving curved trajectory',[(R*math.cos(math.pi/2+i*.014),R*math.sin(math.pi/2+i*.014),.1) for i in range(75)],.037,emit(CYAN,1.5),trail)
follow=camera(r,8,24,28,(2,-3,8),(2,-3,8),(0,0,0),(0,0,0),39,'GIRTA HAI, PAR\nTAKRATA NAHI!','Yahi hai ORBIT!')
for j in range(73):
 t=24+j/18;ang=-math.pi*.46-math.pi*.50*(t-24)/4;mx=R*math.cos(ang);my=R*math.sin(ang);key(m,'location',t,(mx,my,.1));key(trail,'rotation_euler',t,(0,0,ang-math.pi/2));rad=Vector((math.cos(ang),math.sin(ang),0));tang=Vector((math.sin(ang),-math.cos(ang),0));loc=Vector((mx,my,.1))+rad*1.65-tang*.85+Vector((0,0,5.9-0.32*(t-24))); target=Vector((mx*.33,my*.33,0.20));key(follow,'location',t,loc);key(follow,'rotation_euler',t,(target-loc).to_track_quat('-Z','Y').to_euler())
# Final punchy facts: 27.3-day orbit, then average distance. Distances visually exaggerated.
r=P[5];e=planet('Earth',(0,-.85,-.12),1.72,EARTH,r,28,31,True);m=planet('Moon',(1.40,1.32,.44),.46,MOON,r,28,31);seq(m,'location',[(28,(1.58,1.37,.58)),(31,(1.19,1.44,.19))]);camera(r,6,28,31,(-2.7,-3.8,10.0),(1.5,-3.5,10.8),(0,-.2,0),(0,-.2,0),37,'27.3 DIN','Moon ki ek orbit.')
r=P[6];e=planet('Earth',(-.75,-1.0,-.18),1.65,EARTH,r,31,34,True);m=planet('Moon',(1.45,1.27,.50),.44,MOON,r,31,34);camera(r,7,31,34,(1.3,-4.6,10.7),(-1.6,-4.2,11.1),(0,-.25,0),(0,-.25,0),37,'3,84,400 KM','Average Earth–Moon distance.  /  NASA')
# Directional sunlight and cool fill; no false multiple suns visible.
for name,energy,color,direction in [('Sun',3.4,(1,.93,.79),(.60,-.46,-.75)),('Earthshine fill',.40,(.45,.67,1),(-.62,.05,-.78))]:
 d=bpy.data.lights.new(name,'SUN');d.energy=energy;d.color=color;d.angle=.075;o=bpy.data.objects.new(name,d);bpy.context.collection.objects.link(o);o.rotation_euler=Vector(direction).to_track_quat('-Z','Y').to_euler()
# Restrained glow from emissive orbit arrows and atmospheric limb.
try:
 scene.use_nodes=True;n=scene.node_tree.nodes;n.clear();inp=n.new('CompositorNodeRLayers');gl=n.new('CompositorNodeGlare');gl.glare_type='FOG_GLOW';gl.quality='MEDIUM';gl.threshold=1.6;gl.size=6;out=n.new('CompositorNodeComposite');scene.node_tree.links.new(inp.outputs['Image'],gl.inputs['Image']);scene.node_tree.links.new(gl.outputs['Image'],out.inputs['Image'])
except Exception:pass
scene.camera=intro;scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGB';scene.frame_set(1);bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'moon-cinematic.blend'))
if A.preview:
 for t in [.55,2.7,6.7,11.8,16.8,23.4,25.8,29.2,32.5]:scene.frame_set(1+round(t*A.fps));scene.render.filepath=str(OUT/f'key-{int(t*10):03}.png');bpy.ops.render.render(write_still=True)
else:scene.render.filepath=str(OUT/'frame_');bpy.ops.render.render(animation=True)
print('MOON_CINEMATIC_COMPLETE',flush=True)
