"""Tooniverse 2D flat-vector animated Hinglish science explainer, rendered entirely in Blender."""
import bpy, math, random, sys, argparse
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('--output-dir',required=True);p.add_argument('--preview',action='store_true');p.add_argument('--fps',type=int,default=24);p.add_argument('--width',type=int,default=720);p.add_argument('--height',type=int,default=1280);A=p.parse_args(sys.argv[sys.argv.index('--')+1:]); OUT=Path(A.output_dir);OUT.mkdir(parents=True,exist_ok=True)
random.seed(603);bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)

def col(hex):
 v=[int(hex.lstrip('#')[n:n+2],16)/255 for n in (0,2,4)];return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in v)
M={}
def material(c):
 if c in M:return M[c]
 m=bpy.data.materials.new(c);m.use_nodes=True;n=m.node_tree.nodes;n.clear();e=n.new('ShaderNodeEmission');e.inputs['Color'].default_value=(*col(c),1);o=n.new('ShaderNodeOutputMaterial');m.node_tree.links.new(e.outputs[0],o.inputs[0]);M[c]=m;return m
INK='#142C45';WHITE='#FFF8E6';CORAL='#FF916C';PINK='#E66571';DARK='#B64C65';YELL='#FFDC72';MINT='#8FE6D5';TEAL='#185F72';BLUE='#66D5FF';LIGHT='#C7F2FC';VIOLET='#BD9AF4'

def empty(name,x=0,y=0,z=0,parent=None):
 o=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(o);o.parent=parent;o.location=(x,y,z);return o

def polygon(name,pts,color,parent=None,z=0):
 m=bpy.data.meshes.new(name);m.from_pydata([(x,y,0) for x,y in pts],[],[list(range(len(pts)))]);m.update();o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o);o.parent=parent;o.location.z=z;o.data.materials.append(material(color));return o

def ellipse(name,x,y,rx,ry,c,parent=None,z=0):
 o=polygon(name,[(rx*math.cos(i*math.tau/72),ry*math.sin(i*math.tau/72)) for i in range(72)],c,parent,z);o.location.x=x;o.location.y=y;return o

def outlined_ellipse(name,x,y,rx,ry,c,parent=None,z=0,edge=INK,w=.045):
 ellipse(name+' outline',x,y,rx+w,ry+w,edge,parent,z);return ellipse(name,x,y,rx,ry,c,parent,z+.01)

def rounded(name,x,y,w,h,r,c,parent=None,z=0):
 pts=[]
 for cx,cy,begin in [(w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)]:
  for i in range(13):a=math.radians(begin+i*90/12);pts.append((cx+r*math.cos(a),cy+r*math.sin(a)))
 o=polygon(name,pts,c,parent,z);o.location.x=x;o.location.y=y;return o

def line(name,pts,width,c,parent=None,z=0):
 cu=bpy.data.curves.new(name,'CURVE');cu.dimensions='3D';cu.bevel_depth=width;cu.bevel_resolution=3;cu.resolution_u=12;sp=cu.splines.new('BEZIER');sp.bezier_points.add(len(pts)-1)
 for b,(x,y) in zip(sp.bezier_points,pts):b.co=(x,y,0);b.handle_left_type='AUTO';b.handle_right_type='AUTO'
 o=bpy.data.objects.new(name,cu);bpy.context.collection.objects.link(o);o.parent=parent;o.location.z=z;cu.materials.append(material(c));return o

font=bpy.data.fonts.load('/System/Library/Fonts/Supplemental/Arial Rounded Bold.ttf');heavy=bpy.data.fonts.load('/System/Library/Fonts/Supplemental/Arial Black.ttf')
def text(name,body,x,y,size,c,parent=None,z=.75,bold=True):
 cu=bpy.data.curves.new(name,'FONT');cu.body=body;cu.align_x='CENTER';cu.align_y='CENTER';cu.size=size;cu.space_line=.93;cu.font=heavy if bold else font
 o=bpy.data.objects.new(name,cu);bpy.context.collection.objects.link(o);o.parent=parent;o.location=(x,y,z);cu.materials.append(material(c));return o

def key(o,prop,t,v):setattr(o,prop,v);o.keyframe_insert(data_path=prop,frame=1+round(t*A.fps))
def seq(o,prop,pairs):
 for t,v in pairs:key(o,prop,t,v)
def pulse(o,start,end,scale=1):
 for j in range(int((end-start)*2)+1):
  t=start+j*.5; s=scale*(1+.10*math.sin(j*math.pi/2));key(o,'scale',t,(s,s,1))
def pop(o,start,scale=1):seq(o,'scale',[(start,(.001,.001,1)),(start+.30,(scale*1.13,scale*1.13,1)),(start+.52,(scale,scale,1))])
def drift(o,start,end,x,y,amp=.1):
 for j in range(int((end-start)*2)+1):t=start+j*.5;key(o,'location',t,(x+amp*.45*math.sin(j*.8),y+amp*math.sin(j*1.2),o.location.z))

def heart(name,x,y,scale,parent,c=PINK,z=.5):
 pts=[]
 for j in range(100):
  t=j*math.tau/100;pts.append((scale*(16*math.sin(t)**3)/17,scale*(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))/17))
 o=polygon(name,pts,c,parent,z);o.location.x=x;o.location.y=y;return o

def drop(x,y,scale,parent,z=.4):
 pts=[(0,scale*1.15)]+[(scale*.65*math.cos(math.pi*j/30),-.19*scale-scale*.63*math.sin(math.pi*j/30)) for j in range(31)]
 o=polygon('Blue droplet',pts,BLUE,parent,z);o.location.x=x;o.location.y=y;ellipse('Drop sparkle',x-.22*scale,y-.12*scale,.10*scale,.22*scale,LIGHT,parent,z+.01);return o

def ribbon(name,p0,p1,p2,p3,w,root,c,z):
 pts=[];left=[];right=[]
 for j in range(33):
  t=j/32;u=1-t;x=u**3*p0[0]+3*u*u*t*p1[0]+3*u*t*t*p2[0]+t**3*p3[0];y=u**3*p0[1]+3*u*u*t*p1[1]+3*u*t*t*p2[1]+t**3*p3[1];dx=3*u*u*(p1[0]-p0[0])+6*u*t*(p2[0]-p1[0])+3*t*t*(p3[0]-p2[0]);dy=3*u*u*(p1[1]-p0[1])+6*u*t*(p2[1]-p1[1])+3*t*t*(p3[1]-p2[1]);length=math.hypot(dx,dy) or 1;wid=w*(.85*(1-t)+.15);left.append((x-dy/length*wid,y+dx/length*wid));right.append((x+dy/length*wid,y-dx/length*wid));pts.append((x,y))
 polygon(name,left+right[::-1],c,root,z);line(name+' top contour',left[::4],.022,INK,root,z+.008);line(name+' bottom contour',right[::4],.022,INK,root,z+.008)
 for j in [12,18,23,28]:x,y=pts[j];ellipse('Sucker',x,y,.065*(1-.35*j/32),.055*(1-.35*j/32),'#FFD3A4',root,z+.02)

def octo(name,x,y,s,parent,start,end,expression='smile'):
 r=empty(name,x,y,.18,parent);r.scale=(s,s,1)
 # Eight individually deforming arms, face and body in foreground.
 for k in range(8):
  side=-1 if k<4 else 1;idx=k if k<4 else 7-k;ax=side*(.25+.23*idx);arm=empty('Arm '+str(k+1),ax,-.73,.01,r);target=side*(.68+.29*idx);low=-.67-.12*(3-idx);ribbon('Sinuous arm',(0,0),(side*.25,-.55),(target*1.10,low-.25),(target,low+.20*idx),.22,arm, CORAL if idx%2==0 else '#FA8069',.01+idx*.040)
  for j in range(int((end-start)*3)+1):t=start+j/3;key(arm,'rotation_euler',t,(0,0,.13*math.sin(j*.85+k*.8)*side))
 outlined_ellipse('Rounded mantle',0,.08,1.03,1.00,CORAL,r,.15,w=.055);ellipse('Soft mantle highlight',-.34,.52,.49,.23,'#FFB18F',r,.17);ellipse('Warm belly',0,-.51,.72,.29,'#FBA17A',r,.165)
 for side in [-1,1]:
  e=empty('Eye',side*.40,.13,.24,r);outlined_ellipse('Eye white',0,0,.28,.34,WHITE,e,0,w=.028);ellipse('Pupil',.045*side,-.02,.134,.204,INK,e,.04);ellipse('Eye shine',.045*side-.043,.075,.047,.058,WHITE,e,.05);ellipse('Cheek',side*.65,-.31,.17,.09,'#F16C78',r,.23)
  if expression=='shock':line('Raised eyebrow',[(side*.40-.18,.60),(side*.40,.72),(side*.40+.18,.61)],.028,INK,r,.26)
  else:line('Curved eyebrow',[(side*.40-.18,.54),(side*.40,.59),(side*.40+.18,.54)],.024,INK,r,.26)
  for t in [start+1.4,start+3.9,start+5.5]:
   if t<end-.2:seq(e,'scale',[(t-.08,(1,1,1)),(t,(1,.09,1)),(t+.10,(1,1,1))])
 if expression=='shock':outlined_ellipse('Open mouth',0,-.43,.16,.20,INK,r,.26,w=.012);ellipse('Tongue',0,-.53,.09,.05,PINK,r,.28)
 elif expression=='tired':line('Tired face',[(-.16,-.45),(0,-.41),(.16,-.45)],.032,INK,r,.26)
 else:line('Big smile',[(-.21,-.37),(0,-.53),(.21,-.37)],.035,INK,r,.26)
 drift(r,start,end,x,y,.10);return r

def fish(x,y,s,parent,start,end,shock=True):
 r=empty('Host fish',x,y,.20,parent);r.scale=(s,s,1);polygon('Fish tail',[(-.49,0),(-.95,.34),(-.95,-.34)],MINT,r,.01);outlined_ellipse('Fish body',0,0,.62,.38,MINT,r,.08,w=.04);ellipse('Fish fin',-.15,-.24,.30,.12,TEAL,r,.10);outlined_ellipse('Fish eye',.26,.07,.20,.23,WHITE,r,.13,w=.025);ellipse('Fish pupil',.33,.06,.10,.145,INK,r,.17);ellipse('Fish glint',.30,.11,.037,.039,WHITE,r,.19)
 if shock:ellipse('Round fish mouth',.50,-.15,.08,.11,INK,r,.2);line('Raised brow',[(.12,.33),(.29,.40),(.42,.31)],.026,INK,r,.2)
 else:line('Fish smile',[(.39,-.14),(.48,-.19),(.55,-.12)],.021,INK,r,.18)
 drift(r,start,end,x,y,.15);return r

def background(parent,index):
 rounded('Deep sea backdrop',0,0,6.4,11.2,.16,['#124559','#123C55','#163D57','#153C56','#124859','#243950'][index],parent,-.1)
 for j in range(9):
  c=['#194D61','#1B5266','#1C5769'][j%3];ellipse('Sea light',-2.2+j*.55,4.7-j*.24,.9,1.6,c,parent,-.08+j*.002)
 # Flat ocean silhouettes, subtle bubbles and coral.
 ellipse('Seafloor',0,-4.55,4.7,1.15,'#20677A',parent,-.02);ellipse('Seafloor inner',-.5,-4.82,4,1.02,'#28778A',parent,-.01)
 for side in [-1,1]:
  for j in range(3):
   x=side*(2.15+j*.28);line('Sea grass',[(x,-4.8),(x+side*.16,-4.1),(x-side*.13,-3.5+j*.13)],.06,'#3D9F9B',parent,.01)
 for j in range(11):
  x=random.uniform(-2.65,2.65);y=random.uniform(-2.7,3.6);rr=random.uniform(.03,.09);o=outlined_ellipse('Bubble',x,y,rr,rr,'#1B5669',parent,.008,edge='#4B8DA2',w=.014);seq(o,'location',[(0,(x,y,.018)),(32,(x+.2,y+1.25,.018))])
 # Branding small enough not to compete with the hook.
 rounded('Series badge',-1.40,4.88,2.58,.44,.20,YELL,parent,.50);text('Series','TOONIVERSE  •  FACTS',-1.40,4.88,.155,INK,parent,.55,False)

def header(parent,top,sub=None):
 text('Headline',top,-.12,3.67,.47,WHITE,parent,.80)
 if sub:text('Subheadline',sub,-.12,2.98,.23,YELL,parent,.80,False)
def caption(parent,line1,line2=None):
 rounded('Caption box',-.13,-3.68,5.10,1.20,.25,INK,parent,.65);text('Caption 1',line1,-.13,-3.46,.30,WHITE,parent,.81,True)
 if line2:text('Caption 2',line2,-.13,-3.91,.23,YELL,parent,.81,False)

def arrow(name,points,parent,c=YELL):
 line(name,points,.036,c,parent,.56);x,y=points[-1];px,py=points[-2];a=math.atan2(y-py,x-px);polygon('Arrow tip',[(x,y),(x-.19*math.cos(a-.5),y-.19*math.sin(a-.5)),(x-.19*math.cos(a+.5),y-.19*math.sin(a+.5))],c,parent,.57)

# Scene 1: question with a fish reporter and the octopus entering.
P=[]
for i in range(6):
 r=empty('Panel %d'%i,i*11,0,0);background(r,i);P.append(r)
r=P[0];header(r,'OCTOPUS KE\n3 DIL?!','Sach mein?');o=octo('Octo',.12,.10,1.03,r,0,4,'shock');seq(o,'scale',[(0,(.1,.1,1)),(.35,(1.16,1.16,1)),(.60,(1.03,1.03,1)),(4,(1.03,1.03,1))]);fish(-1.82,1.75,.78,r,0,4);heart('Question heart',1.75,1.65,.44,r);text('Question','?',1.75,1.69,.46,WHITE,r,.68);caption(r,'Imagine 3 hearts!','Bhai, ek bhi kaafi nahi tha?')
r=P[1];header(r,'EK NAHI...\nTEEN!','3 hearts. 1 octopus.');o=octo('Octo',0,-.90,.90,r,4,9);fish(-1.78,.92,.62,r,4,9,False)
for j,x in enumerate([-1.23,0,1.23]):
 h=heart('Heart '+str(j+1),x,1.35,.49,r);pop(h,4.15+j*.35);pulse(h,4.9+j*.3,9);text('Number',str(j+1),x,1.34,.27,WHITE,r,.62)
caption(r,'Par teen kyun?','Chalo andar dekhte hain!')
r=P[2];header(r,'2 + 1 = 3','Ye hai asli reason!');o=octo('Diagram octo',0,-1.22,.55,r,9,15,'smile')
for x in [-.8,.8]:
 h=heart('Gill heart',x,1.24,.32,r);pulse(h,9,15);arrow('To gills',[(x,1.02),(x*.95,.68),(x*.78,.36)],r,MINT);rounded('Gill tag',x,1.92,1.32,.48,.18,MINT,r,.51);text('Gill','GILLS',x,1.92,.19,INK,r,.63)
h=heart('Body heart',0,.05,.30,r,PINK,.55);pulse(h,9,15);arrow('Body flow',[(0,-.23),(0,-.50),(0,-.65)],r,YELL);rounded('Body label',0,-2.60,2.03,.46,.17,YELL,r,.6);text('Body','WHOLE BODY',0,-2.60,.20,INK,r,.68);caption(r,'2 dil: gills se oxygen','1 dil: oxygen poori body tak!')
r=P[3];header(r,'BLUE BLOOD?!','Na, superhero nahi.');o=octo('Octo',-.65,-.6,.74,r,15,21,'shock');fish(-1.82,1.63,.69,r,15,21);d=drop(1.02,.86,1.13,r,.53);pop(d,15.3);pulse(d,16,21);rounded('Copper token',1.27,-.88,1.38,.83,.17,'#DDA16A',r,.62);text('Copper','Cu',1.27,-.85,.33,INK,r,.71);text('Copper label','COPPER',1.27,-1.24,.14,WHITE,r,.75,False);caption(r,'Copper wala hemocyanin','isi liye blood blue!')
r=P[4];header(r,'HAATH SE TASTE?','Suckers = taste sensors');o=octo('Octo',-.28,-.4,.88,r,21,27);fish(-1.94,1.57,.67,r,21,27,False)
food=empty('Snack',1.67,-.42,.53,r);outlined_ellipse('Cartoon cookie',0,0,.41,.41,'#EAB77B',food,.01,w=.035)
for x,y in [(-.15,.15),(.17,.10),(-.08,-.21),(.15,-.15)]:ellipse('Choc chip',x,y,.055,.07,'#6C4635',food,.06)
seq(food,'location',[(21,(2.0,-.85,.53)),(22.5,(1.43,-.89,.53)),(24,(.90,-.22,.53)),(25.1,(.66,-.37,.53)),(25.4,(.66,-.37,.53)),(27,(.66,-.37,.53))]);seq(food,'scale',[(21,(1,1,1)),(25.1,(1,1,1)),(25.4,(.05,.05,1)),(27,(.05,.05,1))]);caption(r,'Suckers se taste','Finger licking ka pro version!')
r=P[5];header(r,'8 HAATH HAIN?','MUMMY ENTERS THE CHAT');o=octo('Octo',0,0,.94,r,27,32,'tired');fish(-1.99,1.77,.77,r,27,32,True)
for k,(x,y,c) in enumerate([(-1.94,-1.8,VIOLET),(1.85,-1.72,YELL),(.96,-2.2,BLUE),(-.85,-2.2,PINK)]):
 item=empty('Scattered toy',x,y,.43,r);rounded('Toy cube',0,0,.43,.43,.09,c,item,0);seq(item,'location',[(27,(x,y,.43)),(28.8,(x*.9,y+.75,.43)),(30,(x*.45,-.78,.43)),(31.2,(x*.20,-1.77,.43)),(32,(x*.20,-1.77,.43))]);seq(item,'rotation_euler',[(27,(0,0,k*.3)),(30,(0,0,k*.3+2)),(32,(0,0,.05*k))])
caption(r,'Mummy: Room saaf kar!','3 dil, 8 haath... no excuses.')
# Six real 2D stages from distinct cameras, 32 seconds.
scene=bpy.context.scene;scene.render.engine='BLENDER_EEVEE';scene.render.resolution_x=A.width;scene.render.resolution_y=A.height;scene.render.resolution_percentage=100;scene.render.fps=A.fps;scene.frame_start=1;scene.frame_end=round(32*A.fps);scene.world.color=(0,0,0);scene.view_settings.view_transform='Standard';scene.view_settings.exposure=0;scene.view_settings.gamma=1
try:scene.view_settings.look='None';scene.eevee.taa_render_samples=12
except Exception:pass
for i,t in enumerate([0,4,9,15,21,27]):
 d=bpy.data.cameras.new('Panel Camera %d'%i);d.type='ORTHO';d.ortho_scale=10.8;cam=bpy.data.objects.new('Panel Camera %d'%i,d);bpy.context.collection.objects.link(cam);cam.location=(i*11,0,20);cam.rotation_euler=(0,0,0);m=scene.timeline_markers.new('Panel '+str(i+1),frame=1+round(t*A.fps));m.camera=cam
scene.camera=bpy.data.objects['Panel Camera 0'];scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGB';scene.frame_set(1);bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'octopus-facts.blend'))
if A.preview:
 for t in [1,5.5,11,17,23,30]:scene.frame_set(1+round(t*A.fps));scene.render.filepath=str(OUT/f'key-{int(t*10):03}.png');bpy.ops.render.render(write_still=True)
else:scene.render.filepath=str(OUT/'frame_');bpy.ops.render.render(animation=True)
print('OCTOPUS_BLENDER_COMPLETE',flush=True)
