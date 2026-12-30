"""Tooniverse: reusable local Blender Eevee character/scene kit and an original garden short.

Run with Blender --background --python this_file.py -- --output-dir <episode> --preview
or add --fps 18 --width 540 --height 960 for a full PNG-frame render.
No external models, textures, API calls or music.
"""
import argparse, math, random, sys
from pathlib import Path
import bpy
from mathutils import Vector

def parse():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--output-dir", required=True)
    p.add_argument("--preview", action="store_true")
    p.add_argument("--fps", type=int, default=18)
    p.add_argument("--seconds", type=float, default=12)
    p.add_argument("--width", type=int, default=540)
    p.add_argument("--height", type=int, default=960)
    p.add_argument("--samples", type=int, default=8)
    return p.parse_args(sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else [])

A = parse()
OUT = Path(A.output_dir).resolve()
random.seed(23)
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
for item in bpy.data.materials:
    if item.users == 0:
        bpy.data.materials.remove(item)

def material(name, hexcolor, rough=.42, metallic=0.):
    h=hexcolor.lstrip("#"); srgb=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    rgb=[x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in srgb]
    m=bpy.data.materials.new(name); m.diffuse_color=(*rgb,1)
    m.use_nodes=True
    n=m.node_tree.nodes.get("Principled BSDF")
    n.inputs["Base Color"].default_value=(*rgb,1)
    n.inputs["Roughness"].default_value=rough
    n.inputs["Metallic"].default_value=metallic
    return m

orange=material("Apricot fur","#f69a36")
ginger=material("Warm tabby stripes","#bd551c")
cream=material("Vanilla muzzle","#fff0c5")
pink=material("Rose nose and inner ears","#f47d8d")
white=material("Eyes - ivory","#fffaf4",.23)
ink=material("Eyes and smile","#26243a",.28)
green=material("Jade irises","#46b6a0",.22)
glint=material("Eye reflections","#ffffff",.16)
red=material("Ladybug scarlet shell","#f53c4e",.30)
bugdark=material("Ladybug espresso body","#282333",.32)
wingmat=material("Ladybug pearly wings","#e2f6fb",.27)
grass=material("Meadow spring green","#8dcc73",.65)
groundmat=material("Meadow base","#9ddc83",.70)
leaf=material("Garden leaf","#4da96b",.5)
reed=material("Meadow blades","#a5d764",.57)
stem=material("Flower stem","#5cb26f")
yellow=material("Sunflower center","#f5c545",.40)
peach=material("Peach petals","#ff9ea6")
lavender=material("Lilac petals","#bc8de8")
cloud=material("Cream white backdrop","#e2f4dd",.7)
hillmat=material("Distant hill green","#a1d5ad",.65)
hillmat2=material("Distant turquoise hills","#8cc7bd",.65)
soil=material("Warm sunny path","#f1ce9b",.70)
blue=material("Sky blue flowers","#a7cfff")
stone=material("Path stone","#cae2bc",.70)

def empty(name, loc=(0,0,0), parent=None):
    o=bpy.data.objects.new(name,None)
    bpy.context.collection.objects.link(o); o.parent=parent; o.location=loc
    return o

def sphere(name, loc, scale, mat, parent=None, rot=(0,0,0), segments=32, rings=16):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=rings, location=(0,0,0))
    o=bpy.context.object; o.name=name; o.parent=parent; o.location=loc; o.scale=scale
    o.rotation_euler=rot; o.data.materials.append(mat)
    for f in o.data.polygons: f.use_smooth=True
    return o

def curve(name, pts, radius, mat, parent=None, radii=None):
    cu=bpy.data.curves.new(name,"CURVE"); cu.dimensions="3D"; cu.resolution_u=12
    cu.bevel_depth=radius; cu.bevel_resolution=4
    sp=cu.splines.new("BEZIER"); sp.bezier_points.add(len(pts)-1)
    for i,(bp,co) in enumerate(zip(sp.bezier_points,pts)):
        bp.co=co; bp.handle_left_type="AUTO"; bp.handle_right_type="AUTO"
        if radii: bp.radius=radii[i]
    o=bpy.data.objects.new(name,cu); bpy.context.collection.objects.link(o)
    o.parent=parent; o.data.materials.append(mat)
    return o

def triangle(name, points, depth, mat, parent, bevel):
    # Rounded wedge (front triangle faces -Y), excellent for soft cat ears.
    verts=[(x,y-depth/2,z) for x,y,z in points]+[(x,y+depth/2,z) for x,y,z in points]
    faces=[(2,1,0),(3,4,5),(0,1,4,3),(1,2,5,4),(2,0,3,5)]
    mesh=bpy.data.meshes.new(name); mesh.from_pydata(verts,[],faces); mesh.update()
    o=bpy.data.objects.new(name,mesh); bpy.context.collection.objects.link(o)
    o.parent=parent; o.data.materials.append(mat)
    mo=o.modifiers.new("Soft rounded corners","BEVEL"); mo.width=bevel; mo.segments=5
    mo=o.modifiers.new("Weighted normals","WEIGHTED_NORMAL")
    for poly in mesh.polygons: poly.use_smooth=True
    return o

def key(o, prop, time, x):
    setattr(o,prop,x)
    o.keyframe_insert(data_path=prop, frame=max(1,round(time*A.fps)+1))

def sequence(o, prop, pairs):
    for t,v in pairs: key(o,prop,t,v)

def make_eye(parent, side):
    x=side*.32
    ep=empty("Left eye" if side<0 else "Right eye",(x,-.543,.19),parent)
    ep.rotation_euler[1]=side*.09
    sphere("eyeliner",(0,-.018,0),(.266,.105,.318),ink,ep)
    sphere("sclera",(0,-.051,0),(.25,.106,.300),white,ep)
    pupil=empty("gaze",( -.032,-.139,-.016),ep)
    sphere("iris",(0,0,0),(.163,.049,.206),green,pupil)
    sphere("pupil",(0,-.032,0),(.089,.027,.148),ink,pupil)
    sphere("big sparkle",(-.055,-.057,.081),(.050,.011,.050),glint,pupil)
    sphere("small sparkle",(.045,-.058,-.053),(.022,.008,.022),glint,pupil)
    return ep,pupil

def make_kitten():
    root=empty("KIT - whole body",(.70,.05,0))
    body=empty("Body pose",(0,0,0),root)
    sphere("Squishy seated body",(0,.045,.76),(.52,.48,.65),orange,body)
    sphere("Round chest",(0,-.354,.83),(.355,.16,.47),cream,body)
    sphere("Cream belly",(0,-.25,.45),(.36,.27,.28),cream,body)
    # Big soft rear paws, flattened against the ground.
    for s in [-1,1]:
        sphere("Haunch",(s*.37,.12,.39),(.29,.34,.38),orange,body)
        sphere("Hind paw",(s*.40,-.20,.17),(.28,.34,.15),cream,body)
        for d in [-.11,0,.11]:
            sphere("Tiny hind toe",(s*.40+d,-.43,.17),(.076,.095,.080),cream,body)
    tail=empty("Tail pivot",(.38,.29,.52),body)
    curve("Curly thick orange tail",[(0,0,0),(.32,.23,.10),(.53,.24,.48),(.58,.12,.93),(.42,.02,1.09)],.145,orange,tail,[1.2,1.0,.91,.79,.5])
    for j,(x,y,z) in enumerate([(.48,.24,.36),(.56,.17,.66),(.45,.04,1.02)]):
        sphere("Tail tabby band",(x,y,z),(.139,.145,.115),ginger,tail,rot=(0,.3,0))
    # Front limbs with stable shoulder pivots and curved rounded shapes.
    arms=[]
    for s in [-1,1]:
        arm=empty("Reaching paw" if s<0 else "Resting paw",(s*.37,-.19,.97),body)
        sphere("Front leg",(0,-.06,-.25),(.168,.178,.34),orange,arm)
        sphere("Front cream paw",(0,-.145,-.51),(.23,.262,.155),cream,arm)
        for dx in [-.092,0,.092]:
            sphere("Little toe",(dx,-.32,-.50),(.071,.082,.078),cream,arm)
        arms.append(arm)
    head=empty("Head pose",(0,-.035,1.43),body)
    sphere("Kitten round head",(0,-.10,.10),(.76,.59,.66),orange,head)
    for s in [-1,1]:
        ear=empty("Ear pose",(s*.45,-.085,.44),head)
        triangle("Rounded ginger ear",[(s*-.24,0,-.06),(s*.30,0,-.08),(s*.26,.10,.67)],.22,orange,ear,.092)
        triangle("Soft pink inner ear",[(s*-.13,-.118,.03),(s*.17,-.118,.01),(s*.19,-.03,.48)],.08,pink,ear,.054)
        sequence(ear,"rotation_euler",[(0,(0,s*.06,0)),(2,(0,s*.15,0)),(5,(0,-s*.065,0)),(6.65,(0,s*.19,0)),(8,(0,s*.04,0)),(10.5,(0,-s*.11,0)),(12,(0,s*.06,0))])
    # Muzzle and smile; two sculpted cream cheeks.
    for s in [-1,1]:
        sphere("Cream cheek",(s*.214,-.594,-.105),(.29,.153,.22),cream,head)
        sphere("Blush",(s*.46,-.577,-.10),(.12,.026,.060),pink,head,rot=(0,s*.12,s*.19))
        for j in range(3):
            loc=(s*(.251+j*.075),-.742+j*.013,-.086-(j%2)*.05)
            sphere("Whisker freckles",loc,(.022,.011,.022),ginger,head,segments=16,rings=8)
    sphere("Cream lower chin",(0,-.526,-.291),(.31,.133,.165),cream,head)
    # Tiny heart-shaped nose.
    triangle("Pink button nose",[(-.103,-.763,-.049),(.103,-.763,-.049),(0,-.785,-.149)],.035,pink,head,.043)
    curve("Mouth center",[(0,-.791,-.145),(0,-.792,-.205)],.018,ink,head)
    for s in [-1,1]:
        curve("Smile line",[(0,-.794,-.202),(s*.108,-.781,-.235),(s*.197,-.749,-.18)],.018,ink,head)
    eyes=[]
    for s in [-1,1]: eyes.append(make_eye(head,s))
    # Short sculpted forehead/cheek markings, follow round orange surface.
    for s in [-1,1]:
        curve("Forehead stripe",[(s*.18,-.44,.604),(s*.18,-.53,.53),(s*.20,-.59,.45)],.042,ginger,head,[.65,1,.25])
        curve("Cheek stripe upper",[(s*.62,-.35,.15),(s*.60,-.43,.12),(s*.56,-.50,.07)],.042,ginger,head,[.7,1,.18])
        curve("Cheek stripe lower",[(s*.64,-.32,-.02),(s*.63,-.39,-.075),(s*.57,-.47,-.12)],.035,ginger,head,[.6,1,.17])
        # Cute curved eyebrows on the orange brow.
        curve("Eyebrow",[(s*.15,-.588,.51),(s*.29,-.592,.53),(s*.43,-.552,.48)],.026,ginger,head,[.4,1,.4])
    curve("Center forehead stripe",[(0,-.43,.65),(0,-.52,.59),(0,-.587,.49)],.044,ginger,head,[.75,1,.2])
    return root,body,head,tail,arms,eyes

def make_ladybug():
    root=empty("PIP - whole ladybug",(-.78,-.49,.32))
    sphere("Rounded beetle body",(0,0,0),(.295,.36,.216),bugdark,root)
    sphere("Smiling ladybug head",(0,-.315,.02),(.237,.213,.220),bugdark,root)
    # Use two convex shell pieces mounted to separate pivots to open on takeoff.
    elytra=[]; wings=[]
    for s in [-1,1]:
        p=empty("Shell hinge",(s*.042,.06,.045),root)
        sphere("Cherry-red spotted shell",(s*.112,-.015,.087),(.19,.31,.19),red,p,rot=(0,s*.21,0))
        for y,z,dx,sz in [(-.17,.225,.124,.058),(.03,.266,.102,.069),(.18,.219,.135,.044)]:
            sphere("Round shell spot",(s*dx,y,z), (sz,sz,.022),bugdark,p,rot=(0,s*.24,0))
        elytra.append(p)
        w=empty("Wings - hinge",(s*.08,.01,.02),root)
        sphere("Pearlescent flutter wing",(s*.21,.06,.035),(.30,.155,.023),wingmat,w,rot=(0,0,s*.23))
        wings.append(w)
        for j,y in enumerate([-.21,-.04,.13]):
            leg=empty("Wiggly leg",(s*.17,y,-.11),root)
            curve("Round insect leg",[(0,0,0),(s*.14,-.04,-.10),(s*.20,-.13,-.17)],.027,bugdark,leg)
            seq=[]
            for j2 in range(16):
                t=j2*.38
                seq.append((t,(.25*math.sin(j2*2.8+j),s*.36*math.cos(j2*2.4+j),0)))
            seq.extend([(6.1,(0,0,0)),(7.6,(.08,0,0)),(12,(0,0,0))])
            sequence(leg,"rotation_euler",seq)
        # expressive eyes
        sphere("Pip eye",(s*.105,-.472,.091),(.086,.053,.099),white,root)
        sphere("Pip iris",(s*.105-.018,-.510,.081),(.041,.025,.057),ink,root)
        sphere("Pip sparkle",(s*.105-.032,-.528,.111),(.017,.008,.018),glint,root,segments=16,rings=8)
        curve("Pip antenna",[(s*.10,-.31,.17),(s*.16,-.30,.31),(s*.195,-.32,.37)],.024,bugdark,root)
        sphere("Antenna ball",(s*.195,-.32,.37),(.054,.054,.054),bugdark,root,segments=20,rings=12)
    curve("Pip smile",[(-.062,-.496,-.037),(0,-.505,-.065),(.062,-.496,-.037)],.014,cream,root)
    return root,elytra,wings

def make_flower(x,y,z,s,palette, tilt=0):
    base=empty("Garden daisy",(x,y,z)); base.scale=(s,s,s); base.rotation_euler[1]=tilt
    curve("Stem",[(0,0,0),(.04,0,.35),(0,0,.62)],.025,stem,base)
    sphere("Leaf",(-.11,0,.28),(.16,.05,.072),leaf,base,rot=(0,-.63,0),segments=20,rings=10)
    sphere("Leaf",(.11,0,.39),(.16,.05,.072),leaf,base,rot=(0,.65,0),segments=20,rings=10)
    flower=empty("Daisy blossom",(0,0,.65),base)
    for a in range(5):
        angle=2*math.pi*a/5
        sphere("Daisy petal",(.12*math.sin(angle),0,.12*math.cos(angle)),(.09,.045,.13),palette,flower,rot=(0,angle,0),segments=20,rings=10)
    sphere("Golden flower heart",(0,-.035,0),(.085,.059,.085),yellow,flower,segments=24,rings=12)
    return base

def garden():
    bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.04))
    floor=bpy.context.object; floor.name="Soft meadow world"; floor.data.materials.append(groundmat)
    sphere("Sandy garden clearing",(0,-.14,-.072),(1.68,1.25,.112),soil,segments=48,rings=16)
    # Pastel meadow landscape rolling behind the characters, clearly 3D.
    for x,y,z,s,mat in [(-2.1,3,.08,(2.35,1.23,.91),hillmat),(2.4,3.5,.09,(2.6,1.29,1.03),hillmat2),
                        (0,5,.16,(3.25,1.30,1.28),hillmat),(-3.2,6,.16,(3.1,2.2,1.40),hillmat2)]:
        sphere("Soft rounded background hill",(x,y,z),s,mat,segments=32,rings=16)
    # Simple toy-like bushes (clusters of leaf spheres).
    for x,y in [(-1.75,1.45),(1.7,1.3),(-2.1,2.1),(2.25,2.3)]:
        for dx,dy,zz,ss in [(-.26,0,.28,.33),(.06,0,.42,.43),(.35,.05,.23,.29)]:
            sphere("Round garden hedge",(x+dx,y+dy,zz),(ss,ss,.92*ss),grass,segments=20,rings=10)
    flowers=[(-1.34,.52,.9,peach,-.19),(-1.49,-.02,.64,yellow,.16),(-1.28,1.08,.77,lavender,.17),
             (1.35,.52,.91,lavender,.17),(1.48,.12,.67,peach,-.17),(1.14,1.36,.76,blue,.15),
             (-1.43,-1.05,.65,blue,.10),(1.38,-.87,.60,peach,-.17),(-.72,1.14,.50,yellow,.1),
             (.36,1.24,.51,peach,-.09)]
    for x,y,s,p,t in flowers: make_flower(x,y,.015,s,p,t)
    # A few clusters of broad rounded blades, kept away from story action.
    for x,y in [(-1.5,.3),(-1.18,.89),(-1.3,-.68),(1.42,.86),(1.45,-.4),(1.15,1.0),(-1.34,-1.25),(1.33,-1.4)]:
        for j in range(4):
            dx=(j-1.5)*.065
            sphere("Grass blade",(x+dx,y,.128),(.035,.054,.16),reed,rot=(0,(j-1.5)*.22,0),segments=12,rings=8)
    for x,y in [(-1.15,-.13),(-.92,.7),(1.20,-.28),(.90,1.02),(-.50,-1.22)]:
        sphere("Pebble",(x,y,.022),(.11,.075,.04),stone,segments=16,rings=8)

def animate(kit,body,head,tail,arms,eyes,bug,shells,wings):
    sequence(kit,"location",[(0,(.70,.05,0)),(1.8,(.70,.05,0)),(3.7,(.60,-.01,0)),(5.4,(.53,-.02,0)),
                              (6.5,(.67,.04,0)),(8.0,(.70,.05,0)),(9.1,(.70,.05,.06)),(9.35,(.70,.05,.16)),
                              (9.7,(.70,.05,0)),(11.8,(.70,.05,0))])
    sequence(kit,"rotation_euler",[(0,(0,0,-.11)),(2.5,(0,0,-.22)),(5.4,(0,0,-.27)),(6.7,(0,0,-.11)),(9.8,(0,0,.02)),(12,(0,0,-.05))])
    sequence(body,"scale",[(0,(1,1,1)),(3.4,(1.03,1, .94)),(5.4,(1.04,1,.92)),(6.6,(1,1,1)),(9.0,(1.04,1,.91)),
                           (9.34,(.96,1,1.07)),(9.7,(1.05,1,.92)),(10.15,(1,1,1)),(12,(1,1,1))])
    sequence(head,"rotation_euler",[(0,(.035,0,-.12)),(1.8,(.12,-.20,-.16)),(3.2,(.23,-.25,-.20)),(5.4,(.19,-.30,-.22)),
                                    (6.65,(.05,.10,-.10)),(8.0,(-.08,-.12,-.10)),(9.3,(-.22,.04,0)),
                                    (10.4,(-.19,.12,.10)),(11.6,(-.04,0,.02))])
    sequence(tail,"rotation_euler",[(i*.5,(.10*math.cos(i*1.2),.11*math.sin(i*1.7),.17*math.sin(i*1.4))) for i in range(25)])
    sequence(arms[0],"rotation_euler",[(0,(-.14,.12,.04)),(2,(-.13,.12,.04)),(3.1,(-.17,.43,.02)),
                                      (4.75,(-.25,1.22,.03)),(5.25,(-.29,1.41,.04)),(5.62,(-.25,1.36,.04)),
                                      (6.35,(-.15,.45,.03)),(7.1,(-.14,.12,.04)),(9.23,(-.45,.67,.1)),
                                      (9.8,(-.14,.12,.04)),(12,(-.14,.12,.04))])
    sequence(arms[1],"rotation_euler",[(0,(-.13,-.12,-.04)),(5.0,(-.15,-.22,-.03)),(7,(-.13,-.12,-.04)),
                                      (9.23,(-.45,-.68,-.11)),(9.8,(-.13,-.12,-.04)),(12,(-.13,-.12,-.04))])
    for e,p in eyes:
        sequence(p,"location",[(0,(-.035,-.139,-.016)),(1.4,(-.052,-.139,-.035)),(4.9,(-.066,-.139,-.05)),(6.8,(-.047,-.139,.0)),
                               (8.5,(-.042,-.139,.035)),(9.7,(.012,-.139,.05)),(10.8,(.034,-.139,.035)),(12,(0,-.139,0))])
        blink_times=[1.12,3.21,6.28,8.82,11.3]
        key(e,"scale",0,(1,1,1))
        for t in blink_times:
            for dt,scale in [(-.10,1),(0,.11),(.12,1)]: key(e,"scale",t+dt,(1,1,scale))
        key(e,"scale",12,(1,1,1))
    # Pip wiggles upside down, Kit nudges her upright, then she flies off.
    sequence(bug,"location",[(0,(-.77,-.49,.25)),(2,(-.78,-.49,.25)),(4.9,(-.77,-.49,.25)),(5.35,(-.74,-.48,.34)),
                              (5.78,(-.78,-.46,.47)),(6.37,(-.90,-.44,.28)),(6.85,(-.89,-.44,.30)),(7.7,(-.90,-.45,.27)),
                              (8.25,(-1.03,-.36,.52)),(8.8,(-1.03,-.19,1.14)),(9.48,(-.68,-.04,2.03)),
                              (10.28,(.04,.10,2.46)),(11.2,(.72,.32,2.65)),(12,(1.02,.35,2.49))])
    sequence(bug,"rotation_euler",[(0,(0,math.pi,.03)),(.7,(0,math.pi-.16,.08)),(1.4,(0,math.pi+.14,-.09)),
                                    (2.1,(0,math.pi-.12,.1)),(3.0,(0,math.pi+.10,-.06)),(4.9,(0,math.pi,.03)),
                                    (5.45,(0,2.65,.04)),(5.79,(0,1.56,.02)),(6.24,(0,.08,-.10)),
                                    (6.55,(0,-.10,.04)),(6.82,(0,0,.05)),(7.85,(0,0,-.18)),
                                    (8.5,(-.12,-.12,.12)),(9.5,(-.05,.13,.2)),(10.5,(.03,-.08,-.1)),(12,(.1,.08,.05))])
    for s,cover,w in zip([-1,1],shells,wings):
        sequence(cover,"rotation_euler",[(0,(0,0,0)),(7.73,(0,0,0)),(8.12,(0,s*.68,-s*.3)),(12,(0,s*.68,-s*.3))])
        sequence(w,"scale",[(0,(.001,.001,.001)),(7.73,(.001,.001,.001)),(8.1,(1,1,1)),(12,(1,1,1))])
        for j in range(68):
            t=8.08+j*.058
            if t>12: break
            key(w,"rotation_euler",t,(0,s*.80*math.sin(j*math.pi/2),s*.27*math.cos(j*math.pi/2)))

def area(name, loc, target, energy, size, color):
    d=bpy.data.lights.new(name,"AREA"); d.energy=energy; d.shape="DISK"; d.size=size; d.color=color
    o=bpy.data.objects.new(name,d); bpy.context.collection.objects.link(o); o.location=loc
    o.rotation_euler=(Vector(target)-o.location).to_track_quat("-Z","Y").to_euler()

garden()
kit,body,head,tail,arms,eyes=make_kitten()
bug,shells,wings=make_ladybug()
animate(kit,body,head,tail,arms,eyes,bug,shells,wings)
area("Warm softbox",(-3.5,-4.0,6.2),(0,0,1.0),1200,5.2,(1.0,.85,.68))
area("Cool bounce",(4,-2.4,4.8),(0,0,1.2),680,4.0,(.75,.87,1.0))
area("Sunny rim",(2.4,3.8,5.5),(0,0,1.1),1150,4.0,(1.0,.93,.72))

scene=bpy.context.scene
scene.world.use_nodes=True
bg=scene.world.node_tree.nodes.get("Background"); bg.inputs[0].default_value=(.53,.76,.85,1); bg.inputs[1].default_value=.40
camdata=bpy.data.cameras.new("Portrait story camera"); camera=bpy.data.objects.new("Portrait story camera",camdata)
bpy.context.collection.objects.link(camera); scene.camera=camera
camdata.type="PERSP"; camdata.lens=44; camdata.sensor_fit="VERTICAL"; camdata.sensor_height=32
for t,loc,target in [(0,(0,-7.3,3.28),(0,-.02,1.36)),(4,(.03,-6.94,3.06),(0,-.02,1.27)),
                     (7,(0,-7.2,3.16),(0,0,1.35)),(12,(.12,-7.35,3.4),(0,0,1.48))]:
    camera.location=loc; camera.rotation_euler=(Vector(target)-camera.location).to_track_quat("-Z","Y").to_euler()
    key(camera,"location",t,camera.location.copy()); key(camera,"rotation_euler",t,camera.rotation_euler.copy())
# Both characters remain in focus, foreground and background retain gentle depth.
camdata.dof.use_dof=True; camdata.dof.focus_distance=7.35; camdata.dof.aperture_fstop=4.5
scene.render.engine="BLENDER_EEVEE"
# Blender releases name Eevee's sampling controls differently.
eevee=getattr(scene,"eevee",None)
if eevee:
    for prop in ("taa_render_samples","taa_samples"):
        if hasattr(eevee,prop):
            setattr(eevee,prop,A.samples)
scene.render.resolution_x=A.width; scene.render.resolution_y=A.height; scene.render.resolution_percentage=100
scene.render.fps=A.fps; scene.frame_start=1; scene.frame_end=round(A.seconds*A.fps)
scene.render.image_settings.file_format="PNG"; scene.render.image_settings.color_mode="RGB"; scene.render.image_settings.compression=25
scene.render.film_transparent=False
try:
    scene.view_settings.view_transform="AgX"
    scene.view_settings.look="AgX - Medium High Contrast"
except Exception:
    pass
scene.view_settings.exposure=.38
OUT.mkdir(parents=True,exist_ok=True)
if A.preview:
    preview=OUT/"preview"; preview.mkdir(exist_ok=True)
    for name,sec in [("01-trouble",1.1),("02-helping",5.4),("03-happy",10.3)]:
        scene.frame_set(round(sec*A.fps)+1); scene.render.filepath=str(preview/(name+".png"))
        bpy.ops.render.render(write_still=True)
else:
    frames=OUT/"frames"; frames.mkdir(exist_ok=True)
    scene.render.filepath=str(frames/"frame_")
    bpy.ops.render.render(animation=True)
