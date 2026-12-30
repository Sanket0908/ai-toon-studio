"""Original 32-second Blender-only plush-character film: The Broken Teddy."""
import bpy, math, random, sys, argparse
from pathlib import Path
from mathutils import Vector
p=argparse.ArgumentParser(); p.add_argument('--output-dir',required=True); p.add_argument('--preview',action='store_true'); p.add_argument('--fps',type=int,default=18); p.add_argument('--width',type=int,default=540); p.add_argument('--height',type=int,default=960); p.add_argument('--samples',type=int,default=24); A=p.parse_args(sys.argv[sys.argv.index('--')+1:]); OUT=Path(A.output_dir); OUT.mkdir(parents=True,exist_ok=True)
random.seed(420); bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)

def mat(name,color,rough=.58,metal=0,sheen=0,bump=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; bs=n.get('Principled BSDF'); bs.inputs['Base Color'].default_value=(*color,1); bs.inputs['Roughness'].default_value=rough; bs.inputs['Metallic'].default_value=metal
    if 'Sheen Weight' in bs.inputs: bs.inputs['Sheen Weight'].default_value=sheen
    if bump:
        t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=95; t.inputs['Detail'].default_value=2.4; b=n.new('ShaderNodeBump'); b.inputs['Strength'].default_value=bump; b.inputs['Distance'].default_value=.025; l.new(t.outputs['Fac'],b.inputs['Height']); l.new(b.outputs['Normal'],bs.inputs['Normal'])
    return m
orange=mat('Honey ginger velvet',(.58,.208,.047),.72,sheen=.5,bump=.24); stripe=mat('Chestnut tabby velvet',(.28,.071,.019),.75,sheen=.4,bump=.2); ivory=mat('Soft ivory fur',(.91,.78,.57),.75,sheen=.45,bump=.2); bunnyfur=mat('Rabbit pearl plush',(.81,.76,.67),.77,sheen=.45,bump=.24); pink=mat('Dusty rose velvet',(.68,.25,.24),.58,sheen=.3,bump=.15); navy=mat('Worn denim',(.045,.17,.27),.84,sheen=.6,bump=.38); sky=mat('Powder blue cotton',(.12,.32,.48),.83,sheen=.54,bump=.31); leather=mat('Backpack russet',(.22,.09,.045),.62,bump=.28); tan=mat('Teddy honey wool',(.39,.19,.076),.77,sheen=.67,bump=.35); tanlight=mat('Teddy oatmeal muzzle',(.64,.42,.24),.78,sheen=.55,bump=.23); pupil=mat('Obsidian glass',(.012,.008,.005),.14); iris=mat('Amber iris',(.23,.087,.022),.22); shade=mat('Dark seam',(.075,.032,.019),.65); white=mat('Highlight',(.96,.91,.83),.20); patch=mat('Blue cotton patch',(.08,.29,.50),.9,sheen=.65,bump=.4); thread=mat('Cream stitches',(.94,.77,.43),.70); wood=mat('Honey oak',(.29,.15,.075),.6,bump=.16); wall=mat('Warm cream plaster',(.55,.41,.27),.9,bump=.14); pale=mat('Window trim',(.8,.64,.40),.62); green=mat('Sage cloth',(.14,.31,.23),.85,sheen=.35,bump=.35); rose=mat('Rose cotton rug',(.39,.155,.11),.85,sheen=.5,bump=.32); gold=mat('Brass',(.55,.33,.075),.33,.63); black=mat('Tiny black stitches',(.025,.013,.01),.75)

def empty(name,loc=(0,0,0),parent=None):
    o=bpy.data.objects.new(name,None); bpy.context.collection.objects.link(o); o.parent=parent; o.location=loc; return o

def sphere(name,loc,scale,material,parent=None,rot=(0,0,0),segments=40,rings=20):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments,ring_count=rings); o=bpy.context.object; o.name=name; o.parent=parent; o.location=loc; o.scale=scale; o.rotation_euler=rot; o.data.materials.append(material)
    for f in o.data.polygons:f.use_smooth=True
    return o

def box(name,loc,scale,material,parent=None,bevel=.055):
    bpy.ops.mesh.primitive_cube_add(size=1); o=bpy.context.object; o.name=name; o.parent=parent; o.location=loc; o.scale=scale; o.data.materials.append(material); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); m=o.modifiers.new('Soft edges','BEVEL');m.width=bevel;m.segments=3; o.modifiers.new('Weighted normals','WEIGHTED_NORMAL'); return o

def curve(name,pts,radius,material,parent=None,radii=None):
    c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.resolution_u=8;c.bevel_resolution=2;c.bevel_depth=radius; sp=c.splines.new('BEZIER'); sp.bezier_points.add(len(pts)-1)
    for i,(bp,co) in enumerate(zip(sp.bezier_points,pts)):
        bp.co=co;bp.handle_left_type='AUTO';bp.handle_right_type='AUTO';bp.radius=radii[i] if radii else 1
    o=bpy.data.objects.new(name,c);bpy.context.collection.objects.link(o);o.parent=parent;c.materials.append(material);return o

def fuzz(name,center,axes,material,parent,count=900,front_gap=False):
    # Fine curved plush fibres on the sculpted surface, kept off the facial features.
    c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.resolution_u=1;c.bevel_depth=.0009;c.bevel_resolution=0
    for _ in range(count):
        z=random.uniform(-1,1); a=random.random()*math.tau; r=math.sqrt(1-z*z); d=Vector((r*math.cos(a),r*math.sin(a),z))
        if front_gap and d.y<-.45 and -.65<d.z<.78:continue
        q=Vector(center)+Vector((d.x*axes[0],d.y*axes[1],d.z*axes[2])); ln=random.uniform(.006,.018); end=q+d*ln+Vector((random.uniform(-.004,.004),0,-.003));sp=c.splines.new('POLY');sp.points.add(1);sp.points[0].co=(*q,1);sp.points[1].co=(*end,1);sp.points[1].radius=.3
    o=bpy.data.objects.new(name,c);bpy.context.collection.objects.link(o);o.parent=parent;c.materials.append(material)

def key(o,prop,t,v):
    setattr(o,prop,v);o.keyframe_insert(data_path=prop,frame=1+round(t*A.fps))
def seq(o,prop,pairs):
    for t,v in pairs:key(o,prop,t,v)
def interp(o,how='BEZIER'):
    # Blender 5 actions use slots; keyframe interpolation defaults ease naturally.
    try:
        for fc in o.animation_data.action.fcurves:
            for k in fc.keyframe_points:k.interpolation=how
    except Exception:pass

def character(name,x,bunny=False):
    base=empty(name,(x,0,0)); body=empty(name+' torso',(0,0,0),base); fur=bunnyfur if bunny else orange; garment=sky if bunny else navy
    sphere(name+' soft sweater',(0,0,.64),(.43,.34,.56),garment,body); sphere(name+' collar',(0,-.015,1.07),(.31,.28,.11),garment,body); curve('Ribbed neckline',[(-.25,-.19,1.09),(0,-.30,1.01),(.25,-.19,1.09)],.027,ivory if bunny else sky,body)
    if not bunny:
        sphere('Little leather backpack',(0,.28,.73),(.36,.19,.46),leather,body); curve('Pack strap L',[(-.23,-.05,1.06),(-.31,-.29,.82),(-.25,-.27,.50)],.047,leather,body); curve('Pack strap R',[(.23,-.05,1.06),(.31,-.29,.82),(.25,-.27,.50)],.047,leather,body)
    arms=[]
    for s in [-1,1]:
        sphere(name+' seated foot',(s*.29,-.15,.14),(.22,.31,.15),fur,body); fuzz(name+' foot fibres',(s*.29,-.15,.14),(.22,.31,.15),fur,body,130)
        arm=empty(name+' paw pivot',(s*.35,-.035,.95),body);sphere('Soft sleeve',(0,-.015,-.18),(.14,.16,.245),garment,arm);sphere('Furry paw',(0,-.055,-.40),(.16,.19,.16),fur,arm);fuzz('Paw fibres',(0,-.055,-.40),(.16,.19,.16),fur,arm,130);arms.append(arm)
    h=empty(name+' head',(0,0,1.27),body);sphere(name+' sculpted head',(0,-.02,.28),(.60,.46,.54),fur,h);fuzz(name+' velvet microfibres',(0,-.02,.28),(.60,.46,.54),fur,h,1800,True)
    ears=[]
    for s in [-1,1]:
        e=empty('Ear pivot',(s*(.29 if bunny else .39),-.015,.63),h); ears.append(e)
        if bunny:
            sphere('Long bunny ear',(0,0,.32),(.15,.105,.48),fur,e,rot=(0,s*.16,0));sphere('Velvet inner ear',(0,-.091,.32),(.087,.027,.36),pink,e);fuzz('Ear fibres',(0,0,.32),(.15,.10,.48),fur,e,220,True)
        else:
            # Round tapered ear sculpted from a soft cone and velvet inner oval.
            bpy.ops.mesh.primitive_cone_add(vertices=48,radius1=.23,radius2=.025,depth=.52);o=bpy.context.object;o.parent=e;o.location=(0,0,.17);o.rotation_euler[1]=s*.22;o.data.materials.append(fur);m=o.modifiers.new('Soft tip','BEVEL');m.width=.075;m.segments=5
            for f in o.data.polygons:f.use_smooth=True
            sphere('Inner rose ear',(s*.035,-.125,.15),(.105,.038,.175),pink,e,rot=(0,s*.20,0))
        seq(e,'rotation_euler',[(0,(0,s*.05,0)),(2,(.05,s*.16,0)),(5,(-.05,s*.05,0)),(9,(0,-s*.05,0)),(16,(0,.05*s,0)),(22,(.04,.16*s,0)),(27,(0,.05*s,0)),(32,(0,.05*s,0))])
    eyes=[]
    for s in [-1,1]:
        eye=empty('Expressive eye',(s*.247,-.400,.35),h);sphere('Eye dark rim',(0,-.015,0),(.179,.074,.222),shade,eye);sphere('Amber luminous iris',(0,-.05,0),(.164,.075,.207),iris if not bunny else navy,eye);sphere('Huge glossy pupil',(0,-.105,.005),(.129,.038,.172),pupil,eye);sphere('Softbox sparkle',(-.046,-.138,.067),(.037,.008,.044),white,eye);sphere('Tiny catchlight',(.045,-.138,-.055),(.014,.005,.016),white,eye);eyes.append(eye)
        sphere('Cream cheek',(s*.141,-.438,.10),(.20,.115,.14),ivory if not bunny else bunnyfur,h)
        if not bunny:
            curve('Delicate cheek stripe',[(s*.49,-.20,.42),(s*.49,-.30,.36),(s*.45,-.37,.31)],.029,stripe,h,[.5,1,.15]);curve('Small cheek stripe',[(s*.53,-.18,.23),(s*.50,-.29,.19),(s*.44,-.35,.14)],.024,stripe,h,[.55,1,.1]);
            for j in range(3):curve('Fine whisker',[(s*.15,-.54,.12-j*.035),(s*.36,-.52,.11-j*.04),(s*(.56+j*.015),-.48,.13-j*.055)],.003,ivory,h,[1,.65,.10])
    if not bunny:
        for s in [-1,1]:curve('Tabby forehead stripe',[(s*.17,-.24,.76),(s*.16,-.34,.68),(s*.19,-.39,.60)],.034,stripe,h,[.6,1,.1])
        curve('Center tabby marking',[(0,-.24,.80),(0,-.32,.71),(0,-.39,.61)],.034,stripe,h,[.65,1,.1])
    sphere('Rose nose',(0,-.565,.165),(.066,.043,.044),pink,h);curve('Mouth philtrum',[(0,-.584,.13),(0,-.589,.073)],.011,shade,h)
    smile=empty('Smile pose',(0,0,0),h);concern=empty('Concern pose',(0,0,0),h)
    for s in [-1,1]:curve('Soft happy smile',[(0,-.584,.072),(s*.085,-.578,.055),(s*.14,-.547,.097)],.012,shade,smile)
    curve('Worried little mouth',[(-.095,-.563,.041),(0,-.585,.074),(.095,-.563,.041)],.012,shade,concern)
    seq(smile,'scale',[(0,(.001,)*3),(19,(.001,)*3),(21,(1,)*3),(32,(1,)*3)]);seq(concern,'scale',[(0,(1,)*3),(19,(1,)*3),(21,(.001,)*3),(32,(.001,)*3)])
    for eye in eyes:
        keys=[(0,(1,)*3),(32,(1,)*3)]
        for t in ([.9,4.8,8.7,14.4,20.2,25.6,30.1] if bunny else [1.6,5.4,9.9,13.1,18.0,23.4,28.5]):keys.extend([(t-.09,(1,)*3),(t,(1,1,.08)),(t+.12,(1,)*3)])
        seq(eye,'scale',sorted(keys))
    return base,body,h,arms,ears

kit,kbody,khead,ka,ke=character('Chotu',-.79); rabbit,rbody,rhead,ra,re=character('Bunny',.78,True)
# Handcrafted teddy with a torn seam and a visible sewn blue heart repair.
bear=empty('Teddy hero prop',(.77,-.66,.63));sphere('Teddy torso',(0,0,.04),(.23,.16,.27),tan,bear);fuzz('Teddy fuzzy weave',(0,0,.04),(.23,.16,.27),tan,bear,600);sphere('Teddy head',(0,-.01,.37),(.23,.17,.20),tan,bear);fuzz('Teddy fluffy head',(0,-.01,.37),(.23,.17,.20),tan,bear,350,True)
for s in [-1,1]:
    sphere('Round bear ear',(s*.17,.0,.52),(.09,.055,.095),tan,bear);sphere('Teddy ear lining',(s*.17,-.043,.52),(.051,.013,.057),tanlight,bear);sphere('Teddy little paw',(s*.23,-.02,.11),(.089,.11,.14),tan,bear,rot=(0,-s*.2,0));sphere('Teddy boot',(s*.12,-.03,-.17),(.13,.15,.11),tan,bear);sphere('Teddy button eye',(s*.082,-.174,.39),(.028,.016,.031),pupil,bear)
sphere('Teddy suede muzzle',(0,-.158,.32),(.09,.042,.062),tanlight,bear);sphere('Teddy nose',(0,-.194,.345),(.032,.017,.021),shade,bear)
tear=empty('Torn fabric and loose thread',(0,0,0),bear)
curve('Torn dark seam',[(-.09,-.153,.13),(-.045,-.180,.07),(.012,-.182,.12),(.061,-.168,.02),(.09,-.143,-.025)],.012,black,tear)
for j in range(9):
    x=-.085+j*.021;z=.10-.010*j;curve('Loose frayed thread',[(x,-.177,z),(x+.017,-.20,z+.026),(x+.034,-.185,z+.015)],.0018,thread,tear)
seq(tear,'scale',[(0,(1,)*3),(17.5,(1,)*3),(18.25,(.001,)*3),(32,(.001,)*3)])
heart=empty('Sewn heart patch',(0,-.200,.07),bear)
pts=[]
for i in range(64):
    t=i*math.tau/64; x=16*math.sin(t)**3; z=13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t);pts.append((x*.008,0,z*.008))
mesh=bpy.data.meshes.new('Heart patch mesh');mesh.from_pydata(pts,[],[list(range(64))]);mesh.update();o=bpy.data.objects.new('Heart fabric',mesh);bpy.context.collection.objects.link(o);o.parent=heart;o.data.materials.append(patch); mod=o.modifiers.new('Fabric thickness','SOLIDIFY');mod.thickness=.012;mod=o.modifiers.new('Rounded edge','BEVEL');mod.width=.004;mod.segments=3
for i in range(0,64,4):
    x,_,z=pts[i]; nx,_,nz=pts[(i+2)%64]; curve('Hand sewn gold stitch',[(x*.92,-.014,z*.92),(nx*.92,-.015,nz*.92)],.0035,thread,heart)
seq(heart,'scale',[(0,(.001,)*3),(17.5,(.001,)*3),(18.25,(1.08,)*3),(19,(1,)*3),(32,(1,)*3)])
# Set / warm miniature workshop. Background depth is real 3D, not a painted pan.
box('Oak floor',(0,0,-.08),(20,20,.15),wood,bevel=.02);box('Back plaster wall',(0,3.2,2.35),(10,.2,5),wall);box('Warm trim',(0,3.01,.20),(10,.14,.36),pale)
for i in range(-6,7):box('Oak plank seam',(i*.55,0,.005),(.012,15,.006),shade,bevel=.002)
sphere('Woven oval rug',(0,-.15,.022),(2.05,1.19,.025),rose,segments=80,rings=20);sphere('Inner rug',(0,-.15,.044),(1.91,1.06,.013),green,segments=80,rings=20)
for i in range(52):
    a=i*math.tau/52;curve('Rug embroidered stitch',[(1.98*math.cos(a),-.15+1.13*math.sin(a),.052),(1.95*math.cos(a+.021),-.15+1.1*math.sin(a+.021),.052)],.008,thread)
# Window, mullions, bench, flower pot and sewing basket.
box('Window luminous pale insert',(0,3.045,2.55),(2.4,.075,2.45),pale,bevel=.025)
for xx in [-1.24,0,1.24]:box('Window mullion',(xx,2.97,2.55),(.10,.13,2.55),wood,bevel=.015)
for zz in [1.29,2.54,3.78]:box('Window crossbeam',(0,2.97,zz),(2.55,.13,.10),wood,bevel=.015)
box('Window shelf',(0,2.83,1.26),(2.73,.39,.12),wood)
for x,y in [(-2.03,1.72),(2.05,1.75)]:
    sphere('Soft linen cushion',(x,y,.28),(.48,.36,.19),sky if x<0 else rose);sphere('Decorative pillow',(x,y+.1,.53),(.35,.18,.25),green,rot=(0,.3,0))
bench=empty('Sewing workbench',(-.70,-.13,.20));box('Rounded oak tabletop',(0,0,.21),(1.00,.57,.13),wood,bench)
for s in [-1,1]:
    for y in [-.18,.18]:box('Bench leg',(s*.40,y,.04),(.07,.07,.36),wood,bench,bevel=.025)
seq(bench,'scale',[(0,(.001,)*3),(7,(.001,)*3),(8.2,(1,)*3),(21,(1,)*3),(22,(.001,)*3),(32,(.001,)*3)])
spool=empty('Thread spool',(-1.12,-.56,.47));sphere('Spool thread core',(0,0,0),(.085,.085,.12),thread,spool);sphere('Top wooden spool cap',(0,0,.12),(.11,.11,.024),wood,spool);sphere('Bottom spool cap',(0,0,-.12),(.11,.11,.024),wood,spool);seq(spool,'scale',[(0,(.001,)*3),(8,(.001,)*3),(9,(1,)*3),(20,(1,)*3),(21,(.001,)*3),(32,(.001,)*3)])
# Poses and prop choreography: tears noticed, repair, reveal, embrace.
seq(khead,'rotation_euler',[(0,(.13,.04,.25)),(2,(.24,.07,.30)),(5,(.03,-.07,.52)),(8,(.22,.06,0)),(12,(.22,-.06,0)),(16,(.25,.02,0)),(19,(.06,0,0)),(22,(.0,-.03,.52)),(25,(0,-.08,.20)),(29,(-.04,0,.1)),(32,(.03,0,.1))])
seq(rhead,'rotation_euler',[(0,(.29,-.05,-.08)),(4,(.13,.05,-.41)),(7,(.19,.04,-.32)),(11,(.20,-.04,-.2)),(16,(.20,.08,-.25)),(20,(.06,.01,-.43)),(23,(-.08,0,-.37)),(27,(.015,0,-.17)),(32,(.03,0,-.05))])
seq(kit,'location',[(0,(-.82,.05,0)),(3,(-.72,.02,0)),(6,(-.59,.02,0)),(8,(-.70,.22,0)),(20,(-.70,.22,0)),(23,(-.56,.01,0)),(27,(-.47,.01,0)),(32,(-.46,.01,0))])
seq(rabbit,'location',[(0,(.78,0,0)),(6,(.69,0,0)),(8,(.79,.08,0)),(20,(.79,.08,0)),(25,(.62,0,0)),(27,(.46,0,0)),(32,(.46,0,0))])
for s,arm in zip([-1,1],ka):
    seq(arm,'rotation_euler',[(0,(-.10,-s*.10,0)),(3,(-.62,-s*.26,0)),(6,(-1.0,-s*.55,0)),(8,(-.88,-s*.17,0)),(10,(-1.06,-s*.28,0)),(12,(-.79,-s*.23,0)),(14,(-1.12,-s*.25,0)),(16,(-.80,-s*.21,0)),(18,(-1.13,-s*.22,0)),(20,(-.66,-s*.26,0)),(22,(-1.31,-s*.37,0)),(24,(-1.06,-s*.49,0)),(27,(-1.07,-s*.77,0)),(32,(-.83,-s*.55,0))])
for s,arm in zip([-1,1],ra):seq(arm,'rotation_euler',[(0,(-1.12,-s*.62,0)),(3,(-1.12,-s*.62,0)),(6,(-1.15,-s*.75,0)),(8,(-.10,-s*.12,0)),(20,(-.12,-s*.12,0)),(22,(-.64,-s*.42,0)),(24,(-1.06,-s*.62,0)),(27,(-1.08,-s*.77,0)),(32,(-1.0,-s*.55,0))])
seq(bear,'location',[(0,(.77,-.58,.70)),(3,(.77,-.58,.73)),(5,(.34,-.64,.78)),(7,(-.48,-.62,.73)),(8.5,(-.70,-.55,.69)),(17.8,(-.70,-.55,.69)),(19.4,(-.63,-.58,.80)),(21,(-.46,-.66,.88)),(23,(.35,-.66,.83)),(25,(.62,-.60,.79)),(28,(.43,-.63,.72)),(32,(.43,-.63,.72))]);seq(bear,'rotation_euler',[(0,(0,-.08,-.12)),(3,(.05,.02,0)),(5,(0,-.13,.10)),(8,(.05,.12,.06)),(11,(-.1,.05,-.08)),(14,(.05,-.09,.04)),(18,(0,0,0)),(21,(-.05,.08,.02)),(24,(0,-.12,-.08)),(28,(0,.07,.0)),(32,(0,.07,0))])
# A hand-sewing needle and loose thread travel in small deliberate stitch arcs.
needle=empty('Sewing needle pivot',(-.8,-.78,.84))
curve('Brass rounded craft needle',[(0,0,-.10),(0,0,.075),(0,0,.12)],.008,gold,needle,[.2,1,.15]);curve('Trailing cream thread',[(0,0,.075),(.12,.008,.05),(.19,.012,-.07),(.25,.03,-.05)],.004,thread,needle)
seq(needle,'scale',[(0,(.001,)*3),(9,(.001,)*3),(9.4,(1,)*3),(18,(1,)*3),(18.8,(.001,)*3),(32,(.001,)*3)])
seq(needle,'location',[(0,(-.8,-.78,.84))]+[(9.5+i*.33,(-.79+i*.008,-.77-.05*math.sin(i*math.pi/2),.82+.14*math.sin(i*math.pi/2))) for i in range(25)]+[(18.5,(-.61,-.83,.80)),(32,(-.61,-.83,.80))])
seq(needle,'rotation_euler',[(0,(0,0,0))]+[(9.5+i*.33,(.3*math.cos(i*math.pi/2),.6*math.sin(i*math.pi/2),0)) for i in range(25)])
# Tear droplets at opening. Real prop movement and expression beats.
water=mat('Glass tear',(.30,.57,.68),.12,.12)
for j in range(3):
    drop=sphere('Bunny tear',(1.02,-.50,1.53),(.022,.014,.046),water); t=.45+j*.57
    seq(drop,'location',[(0,(1.02,-.50,1.55)),(t,(1.02,-.50,1.53)),(t+.8,(1.025,-.54,1.22))]);seq(drop,'scale',[(0,(.001,)*3),(t,(.023,.017,.037)),(t+.75,(.019,.015,.034)),(t+.8,(.001,)*3),(32,(.001,)*3)])
# Cinematic warm lighting with rim and soft shadow. Renderable 12-camera timeline.
def light(name,loc,target,energy,size,color):
    d=bpy.data.lights.new(name,'AREA');d.energy=energy;d.shape='DISK';d.size=size;d.color=color;o=bpy.data.objects.new(name,d);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
light('Warm sunset window',(0,2.3,4.0),(0,-.25,1.1),650,3.0,(1,.72,.42));light('Large soft film key',(-3.4,-4.0,4.5),(0,0,1.2),430,3.2,(1,.81,.60));light('Cool bounce',(3,-3,2.8),(0,0,1.15),100,3.0,(.57,.73,1));light('Soft face catchlight',(0,-4.5,2.8),(0,0,1.3),42,2.3,(1,.93,.81))
scene=bpy.context.scene;scene.world.color=(.07,.065,.07);scene.render.engine='BLENDER_EEVEE';scene.render.resolution_x=A.width;scene.render.resolution_y=A.height;scene.render.resolution_percentage=100;scene.render.fps=A.fps;scene.frame_start=1;scene.frame_end=round(32*A.fps)
try:scene.eevee.taa_render_samples=A.samples
except Exception:pass
scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast';scene.view_settings.exposure=-.22
shots=[(0,2.0,(.32,-5.4,2.20),(.28,-.10,1.15),51),(2.0,4.7,(1.02,-2.8,1.52),(.76,-.36,.83),60),(4.7,7.4,(-.03,-5.0,2.1),(0,0,1.20),52),(7.4,10.1,(-1.12,-4.0,2.26),(-.56,-.10,1.12),55),(10.1,12.8,(-.92,-2.95,1.75),(-.74,-.43,.72),54),(12.8,15.5,(-1.02,-3.8,2.0),(-.67,-.1,1.10),56),(15.5,18.2,(1.05,-3.75,2.2),(.78,0,1.35),58),(18.2,20.9,(-.7,-2.78,1.55),(-.7,-.50,.84),62),(20.9,23.6,(-.1,-4.8,2.2),(0,0,1.22),52),(23.6,26.3,(.55,-3.1,1.7),(.42,-.36,.92),58),(26.3,29,(0,-5.2,2.1),(0,0,1.26),54),(29,32,(.32,-3.05,1.73),(.43,-.28,.92),58)]
for i,(start,end,pos,target,lens) in enumerate(shots):
    d=bpy.data.cameras.new(f'Shot {i+1:02}');cam=bpy.data.objects.new(f'Shot {i+1:02}',d);bpy.context.collection.objects.link(cam);d.lens=lens*.88;d.sensor_width=36;d.dof.use_dof=True;d.dof.focus_distance=(Vector(target)-Vector(pos)).length;d.dof.aperture_fstop=4.5
    for t,offset in [(start,0),(max(start+.1,end-.08),.10)]:
        loc=Vector(pos)+Vector((offset,offset*.6,.015*offset));cam.location=loc;cam.rotation_euler=(Vector(target)-loc).to_track_quat('-Z','Y').to_euler();key(cam,'location',t,loc);key(cam,'rotation_euler',t,cam.rotation_euler.copy())
    marker=scene.timeline_markers.new(f'{i+1:02}',frame=round(start*A.fps)+1);marker.camera=cam
scene.camera=bpy.data.objects['Shot 01']; scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGB'
scene.frame_set(1);bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'teddy-story.blend'))
if A.preview:
    frames=[1,round(3.1*A.fps),round(12*A.fps),round(20*A.fps),round(28*A.fps)]
    for f in frames:scene.frame_set(f);scene.render.filepath=str(OUT/f'key-{f:04}.png');bpy.ops.render.render(write_still=True)
else:
    scene.render.filepath=str(OUT/'frame_');bpy.ops.render.render(animation=True)
print('BLENDER_TEDDY_COMPLETE',flush=True)
