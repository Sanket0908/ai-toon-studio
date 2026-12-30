"""Dedicated local Tooniverse Blender scene. Launch via engines/blender/render.py."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import kit
kit.initialize("bubble")
from kit import *

# Tooniverse original: Chotu and the impossible bubble
# Character and garden geometry from the local Blender kit above; new original
# choreography, bubble shaders, camera, lighting, expressions and soap props.

def rounded_cylinder(name, loc, radius, depth, material, rot=(0,0,0)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=48,radius=radius,depth=depth,location=loc,rotation=rot)
    obj=bpy.context.object; obj.name=name; obj.data.materials.append(material)
    mod=obj.modifiers.new("Rounded toy edges","BEVEL"); mod.width=.035; mod.segments=4
    obj.modifiers.new("Smooth normals","WEIGHTED_NORMAL")
    for poly in obj.data.polygons: poly.use_smooth=True
    return obj

def soft_fur(mat):
    node=mat.node_tree.nodes.get("Principled BSDF")
    if "Sheen Weight" in node.inputs: node.inputs["Sheen Weight"].default_value=.31
    node.inputs["Roughness"].default_value=.52
    nodes=mat.node_tree.nodes; links=mat.node_tree.links
    noise=nodes.new("ShaderNodeTexNoise"); noise.inputs["Scale"].default_value=180
    noise.inputs["Detail"].default_value=2.0; noise.inputs["Roughness"].default_value=.62
    bump=nodes.new("ShaderNodeBump"); bump.inputs["Strength"].default_value=.075
    bump.inputs["Distance"].default_value=.007
    links.new(noise.outputs["Fac"],bump.inputs["Height"]); links.new(bump.outputs["Normal"],node.inputs["Normal"])

def bubble_shell_material():
    mat=bpy.data.materials.new("Soap film - soft translucent iridescence")
    mat.use_nodes=True
    if hasattr(mat,"surface_render_method"): mat.surface_render_method="BLENDED"
    nt=mat.node_tree; nt.nodes.clear(); nodes=nt.nodes; links=nt.links
    out=nodes.new("ShaderNodeOutputMaterial")
    trans=nodes.new("ShaderNodeBsdfTransparent")
    glossy=nodes.new("ShaderNodeBsdfPrincipled")
    glossy.inputs["Base Color"].default_value=(.14,.65,.88,1)
    glossy.inputs["Roughness"].default_value=.11
    glossy.inputs["Metallic"].default_value=.08
    glossy.inputs["Coat Weight"].default_value=.65
    glossy.inputs["Coat Roughness"].default_value=.11
    layer=nodes.new("ShaderNodeLayerWeight"); layer.inputs["Blend"].default_value=.24
    ramp=nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position=0.
    ramp.color_ramp.elements[0].color=(.13,.13,.13,1)
    ramp.color_ramp.elements[1].position=1.
    ramp.color_ramp.elements[1].color=(.84,.84,.84,1)
    mix=nodes.new("ShaderNodeMixShader")
    links.new(layer.outputs["Facing"],ramp.inputs["Fac"]); links.new(ramp.outputs["Color"],mix.inputs[0])
    links.new(trans.outputs[0],mix.inputs[1]); links.new(glossy.outputs[0],mix.inputs[2])
    links.new(mix.outputs[0],out.inputs["Surface"])
    return mat

soapmat=material("Soap bottle sunny turquoise","#2abac4",.34)
soapcap=material("Soap cap lemon","#ffe360",.32)
bubbleblue=material("Iridescent cyan rim","#9ceffa",.16)
bubblepink=material("Iridescent pink rim","#f8b8f4",.16)
bubblegold=material("Iridescent golden rim","#fde1a1",.16)
popsplash=material("Crystal blue bubble droplets","#bce9fb",.18)
soft_fur(orange); soft_fur(cream)

def make_soap_props():
    x=-.92; y=-.83
    rounded_cylinder("Bubble solution bottle",(x,y,.25),.155,.45,soapmat)
    sphere("Bottle bottom",(x,y,.044),(.15,.15,.045),soapmat,segments=24,rings=12)
    rounded_cylinder("Bottle yellow cap",(x,y,.49),.141,.12,soapcap)
    for j in range(8):
        t=j*math.tau/8
        sphere("Cap ridge",(x+math.cos(t)*.134,y+math.sin(t)*.134,.49),(.023,.023,.057),soapcap,segments=16,rings=8)
    # A label with soap-bubble pictogram (no words or brand).
    sphere("Bottle label",(x,y-.152,.265),(.106,.018,.112),cream,segments=24,rings=12)
    sphere("Label bubble icon",(x+.032,y-.174,.29),(.046,.009,.048),blue,segments=20,rings=10)
    sphere("Label bubble icon small",(x-.038,y-.174,.234),(.029,.008,.031),soapmat,segments=20,rings=10)
    wand=empty("Bubble wand lying on ground",(-.63,-.91,.055))
    curve("Wand handle",[(0,0,0),(.2,.02,0),(.40,.08,0)],.025,soapcap,wand)
    points=[(.49+.11*math.cos(i*math.tau/8),.08+.11*math.sin(i*math.tau/8),0) for i in range(9)]
    curve("Wand circular ring",points,.024,soapcap,wand)

def make_bubble():
    root=empty("BUBBLE - soap film & iridescent highlights")
    sphere("Thin translucent soap shell",(0,0,0),(.405,.405,.405),bubble_shell_material(),root,segments=40,rings=24)
    # Color shifts on the rim, glossy arc highlights, view-independent 3D shell.
    for a,b,col,w in [(8,93,bubbleblue,.014),(105,161,bubblepink,.012),
                      (175,250,bubbleblue,.013),(260,330,bubblegold,.012),
                      (340,367,bubblepink,.012)]:
        pts=[(.397*math.cos(math.radians(v)),-.035,.397*math.sin(math.radians(v)))
             for v in [a+(b-a)*k/8 for k in range(9)]]
        curve("Soap-film hue band",pts,w,col,root,[.2,.7,1,1,1,1,.85,.55,.2])
    # Convex white reflection and tiny glint on the front surface.
    curve("Long reflected softbox",[(-.27,-.20,.20),(-.214,-.278,.218),(-.146,-.335,.186),(-.102,-.366,.111)],.018,white,root,[.35,1,1,.2])
    sphere("Small pearl reflection",(.17,-.33,-.13),(.029,.009,.044),white,root,rot=(.1,.4,0),segments=16,rings=8)
    return root

def make_surprise_mouth(head):
    m=empty("Mouth surprise and laugh",(0,-.77,-.242),head)
    sphere("Open delighted mouth",(0,-.045,-.024),(.174,.052,.115),ink,m)
    sphere("Little pink tongue",(0,-.089,-.078),(.095,.016,.048),pink,m)
    sequence(m,"scale",[(0,(.001,.001,.001)),(7.9,(.001,.001,.001)),(8.17,(1,1,1)),
                        (8.9,(.82,.9,.72)),(9.4,(.001,.001,.001)),(10.2,(.001,.001,.001)),
                        (10.5,(.72,.9,.56)),(11.2,(1,1,.75)),(12,(.001,.001,.001))])
    return m

def animate_bubble_gag(kit,body,head,tail,arms,eyes,bubble):
    # Objective: pop the giant bubble. Two playful misses, then unexpected nose pop.
    sequence(kit,"location",[(0,(0,.02,0)),(.45,(0,.02,0)),(1.0,(-.07,-.02,0)),
       (1.65,(-.23,-.03,0)),(2.15,(-.18,.02,0)),(2.60,(-.14,.02,.08)),
       (3.10,(.03,.01,.40)),(3.48,(.20,.01,.09)),(3.85,(.23,.02,0)),(4.5,(.16,.02,0)),
       (5.0,(.09,.02,0)),(5.9,(.02,.01,0)),(6.8,(0,-.02,0)),(7.74,(0,-.03,0)),
       (8.12,(0,.02,.27)),(8.40,(0,.18,.15)),(8.72,(0,.34,0)),(9.22,(0,.22,0)),
       (9.75,(0,.02,0)),(10.2,(0,.02,0)),(12,(0,.02,0))])
    sequence(kit,"rotation_euler",[(0,(0,0,-.11)),(1.02,(0,-.14,-.20)),(1.66,(0,-.24,-.1)),
       (2.12,(0,.08,.07)),(3.12,(0,.16,.14)),(3.77,(0,.10,.10)),(4.55,(0,0,.08)),
       (6.6,(0,0,0)),(7.78,(.08,0,0)),(8.14,(-.24,0,0)),(8.46,(-.43,0,-.05)),
       (8.75,(-.54,.03,.03)),(9.25,(-.20,0,.02)),(9.75,(0,0,0)),(12,(0,0,-.11))])
    sequence(body,"scale",[(0,(1,1,1)),(.82,(1.04,1,.95)),(1.62,(1.02,1,.99)),(2.44,(1.10,1,.89)),
       (3.08,(.90,1,1.10)),(3.76,(1.10,1,.86)),(4.25,(1,1,1)),(6.9,(1.01,1,.98)),
       (7.72,(1.03,1,.91)),(8.1,(.92,1,1.12)),(8.74,(1.12,1,.81)),(9.22,(.97,1,1.04)),
       (9.85,(1,1,1)),(12,(1,1,1))])
    sequence(head,"rotation_euler",[(0,(.045,-.15,-.17)),(.85,(.0,-.18,-.26)),
       (1.66,(-.15,-.24,-.12)),(2.18,(-.22,0,.25)),(3.08,(-.20,.20,.25)),(3.78,(-.10,.12,.19)),
       (4.6,(-.15,.08,.04)),(5.5,(-.12,0,0)),(6.6,(.03,0,0)),(7.82,(.11,0,0)),
       (8.02,(-.27,0,0)),(8.45,(-.32,.13,.06)),(8.74,(-.20,-.12,-.02)),(9.2,(.04,.14,-.06)),
       (10.1,(.0,0,.03)),(10.70,(0,-.14,-.16)),(12,(.045,-.15,-.17))])
    sequence(tail,"rotation_euler",[(i*.25,(.10*math.cos(i*1.2),.14*math.sin(i*1.05),.22*math.sin(i*1.2))) for i in range(49)])
    # First swat: left paw sweeps across and misses at head height. Right paw reaches in jump.
    sequence(arms[0],"rotation_euler",[(0,(-.14,.12,.04)),(.52,(-.18,.50,.04)),
       (1.13,(-.40,1.83,.0)),(1.50,(-.34,1.47,.08)),(2.0,(-.14,.13,.04)),
       (2.78,(-.20,.65,.03)),(3.1,(-.70,.86,.03)),(3.62,(-.14,.12,.04)),
       (6.92,(-.14,.12,.04)),(7.55,(-.31,.42,.02)),(8.13,(-.90,1.25,.14)),
       (8.51,(-.87,.92,.17)),(8.90,(-.30,.35,.05)),(9.5,(-.14,.12,.04)),(12,(-.14,.12,.04))])
    sequence(arms[1],"rotation_euler",[(0,(-.14,-.12,-.04)),(2.1,(-.16,-.18,-.03)),
       (2.46,(-.26,-.62,-.02)),(3.07,(-.44,-1.87,-.02)),(3.42,(-.37,-1.28,-.08)),(3.82,(-.14,-.12,-.04)),
       (7.3,(-.14,-.12,-.04)),(8.13,(-.91,-1.24,-.15)),(8.51,(-.77,-.92,-.13)),
       (8.9,(-.30,-.35,-.05)),(9.5,(-.14,-.12,-.04)),(12,(-.14,-.12,-.04))])
    # Eye-tracking sells the joke before the pop. Both eyes go comically cross-eyed.
    for side,(e,p) in zip([-1,1],eyes):
        sequence(p,"location",[(0,(-.046,-.139,-.014)),(.85,(-.069,-.139,.027)),
            (1.7,(-.058,-.139,.041)),(2.42,(.045,-.139,.050)),(3.05,(.069,-.139,.049)),
            (3.91,(.046,-.139,.035)),(4.6,(.015,-.139,.075)),(5.45,(0,-.139,.039)),
            (6.25,(-side*.042,-.139,-.023)),(6.85,(-side*.081,-.139,-.060)),
            (7.72,(-side*.087,-.139,-.074)),(8.09,(0,-.139,.015)),(8.7,(.024,-.139,-.01)),
            (9.75,(.0,-.139,0)),(10.5,(-.046,-.139,-.014)),(12,(-.046,-.139,-.014))])
        sequence(e,"scale",[(0,(1,1,1)),(1.76,(1,1,1)),(1.85,(1,1,.13)),(1.99,(1,1,1)),
            (3.75,(1,1,1)),(3.83,(1,1,.13)),(3.99,(1,1,1)),(6.73,(1,1,1)),
            (6.82,(1,1,.13)),(6.96,(1,1,1)),(7.85,(1,1,1)),(7.96,(1.06,1,1.12)),
            (8.18,(1.12,1,1.25)),(8.55,(1,1,1)),(8.72,(1,1,.10)),(8.9,(1,1,.11)),
            (9.24,(1,1,1)),(10.2,(1,1,1)),(10.31,(1,1,.13)),(10.44,(1,1,1)),(12,(1,1,1))])
    sequence(bubble,"location",[(0,(-.77,-.78,1.37)),(.72,(-.82,-.78,1.93)),(1.16,(-.91,-.77,2.20)),
       (1.64,(-.61,-.79,2.46)),(2.38,(.26,-.69,2.62)),(3.02,(.82,-.65,2.56)),
       (3.57,(.82,-.70,2.02)),(4.20,(.48,-.64,2.55)),(4.9,(.16,-.83,2.80)),
       (5.55,(.0,-1.0,2.31)),(6.45,(0,-1.16,1.54)),(7.0,(0,-1.17,1.52)),
       (7.8,(0,-1.19,1.56)),(7.98,(0,-1.20,1.56)),(8.02,(0,-1.2,1.56)),
       (9.7,(-.81,-.78,.64)),(10.35,(-.79,-.78,.92)),(11.15,(-.79,-.78,1.20)),(12,(-.77,-.78,1.37))])
    sequence(bubble,"rotation_euler",[(0,(-.35,0,0)),(2,(-.32,.13,.40)),(4,(-.29,-.14,-.2)),(6,(-.31,0,.11)),
       (8,(-.31,0,.04)),(12,(-.35,0,0))])
    sequence(bubble,"scale",[(0,(.82,.82,.82)),(.8,(.87,.87,.87)),(1.15,(.92,.91,1.0)),
       (1.5,(.89,.91,.94)),(2.2,(.96,.96,.86)),(3.13,(.86,.9,.99)),(4.02,(.91,.90,.97)),
       (5.55,(.92,.90,.92)),(6.45,(.93,.75,.94)),(7.1,(1.03,.80,1.03)),
       (7.65,(1.30,.92,1.32)),(7.98,(1.65,1.08,1.62)),(8.02,(.001,.001,.001)),
       (9.68,(.001,.001,.001)),(10.15,(.42,.42,.42)),(11.15,(.74,.74,.74)),(12,(.82,.82,.82))])
    # The pop is a visible one-frame switch plus a 3D scatter of tiny colorful droplets.
    for j in range(15):
        a=j*math.tau/15; y=-1.2+(j%3-1)*.12
        d=sphere("Flying soap droplet",(0,y,1.56),(.043,.029,.044),[popsplash,bubblepink,bubblegold][j%3],segments=16,rings=8)
        dist=.61+.12*(j%4); x=math.cos(a); z=math.sin(a)
        sequence(d,"location",[(0,(0,y,1.56)),(7.98,(x*.44,y,1.56+z*.42)),
            (8.13,(x*dist,y-.18,1.56+z*dist)),(8.34,(x*(dist+.28),y-.20,1.44+z*(dist+.27))),
            (8.56,(x*(dist+.36),y-.16,1.22+z*(dist+.30)))])
        sequence(d,"scale",[(0,(.001,.001,.001)),(7.98,(.001,.001,.001)),(8.02,(.061,.033,.059)),
            (8.13,(.045,.029,.045)),(8.34,(.034,.022,.034)),(8.59,(.001,.001,.001)),(12,(.001,.001,.001))])

# Higher-quality sculpted look and a seamless soft-lit miniature park.
def object_named(name):
    obj=bpy.data.objects.get(name)
    if obj is None: raise RuntimeError(f"Expected scene object {name}")
    return obj

def remove_named(prefixes):
    for obj in list(bpy.data.objects):
        if any(obj.name == p or obj.name.startswith(p+".") for p in prefixes):
            bpy.data.objects.remove(obj,do_unlink=True)

def paint_tabby_head():
    h=object_named("Round sculpted kitten head")
    mat=orange.copy(); mat.name="Chotu - soft painted tabby mask"
    nt=mat.node_tree; nodes=nt.nodes; links=nt.links
    shader=nodes.get("Principled BSDF")
    coord=nodes.new("ShaderNodeTexCoord"); sep=nodes.new("ShaderNodeSeparateXYZ")
    links.new(coord.outputs["Generated"],sep.inputs[0])
    def mathnode(op,a,b=None):
        n=nodes.new("ShaderNodeMath"); n.operation=op
        for i,x in enumerate([a,b]):
            if x is None: continue
            if isinstance(x,(int,float)): n.inputs[i].default_value=x
            else: links.new(x,n.inputs[i])
        return n.outputs[0]
    def ellipse(cx,cz,rx,rz):
        x=mathnode("DIVIDE",mathnode("SUBTRACT",sep.outputs["X"],cx),rx)
        z=mathnode("DIVIDE",mathnode("SUBTRACT",sep.outputs["Z"],cz),rz)
        d=mathnode("ADD",mathnode("MULTIPLY",x,x),mathnode("MULTIPLY",z,z))
        return mathnode("MULTIPLY",mathnode("LESS_THAN",d,1),mathnode("LESS_THAN",sep.outputs["Y"],.51))
    masks=[ellipse(cx,.847,.023,.087) for cx in [.37,.50,.63]]
    masks.extend(ellipse(cx,cz,.10,.026) for cx in [.12,.88] for cz in [.46,.55])
    mask=masks[0]
    for m in masks[1:]: mask=mathnode("MAXIMUM",mask,m)
    n=nodes.new("ShaderNodeMixRGB"); n.blend_type="MIX"; links.new(mask,n.inputs[0])
    n.inputs[1].default_value=orange.diffuse_color
    n.inputs[2].default_value=ginger.diffuse_color
    links.new(n.outputs[0],shader.inputs["Base Color"])
    h.data.materials.clear(); h.data.materials.append(mat)

def paint_tabby_tail():
    obj=object_named("Curly thick orange tail")
    mat=orange.copy(); mat.name="Chotu - painted wraparound tail stripes"
    nodes=mat.node_tree.nodes; links=mat.node_tree.links
    tex=nodes.new("ShaderNodeTexCoord"); wave=nodes.new("ShaderNodeTexWave")
    wave.wave_type="BANDS"; wave.bands_direction="Z"; wave.wave_profile="SIN"
    wave.inputs["Scale"].default_value=3.1; wave.inputs["Distortion"].default_value=.15
    links.new(tex.outputs["Generated"],wave.inputs["Vector"])
    ramp=nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position=.13; ramp.color_ramp.elements[0].color=ginger.diffuse_color
    ramp.color_ramp.elements[1].position=.25; ramp.color_ramp.elements[1].color=orange.diffuse_color
    ramp.color_ramp.interpolation="EASE"; links.new(wave.outputs["Fac"],ramp.inputs["Fac"])
    links.new(ramp.outputs["Color"],nodes.get("Principled BSDF").inputs["Base Color"])
    obj.data.materials.clear(); obj.data.materials.append(mat)

def improve_kitten(head):
    remove_named(["Forehead stripe","Cheek stripe upper","Cheek stripe lower","Center forehead stripe","Tail tabby band","Cream belly","Pink button nose"])
    paint_tabby_head(); paint_tabby_tail()
    sphere("Rounded painted tail tip",(.42,.02,1.09),(.071,.071,.071),ginger,object_named("Tail pivot"),segments=24,rings=12)
    chest=object_named("Round chest"); chest.location=(0,-.366,.69); chest.scale=(.375,.214,.55)
    for obj in bpy.data.objects:
        if obj.name.startswith("Cream cheek"):
            obj.scale=(.273,.142,.195); obj.location.z=-.145
        if obj.name.startswith("Whisker freckles"):
            obj.scale=(.017,.007,.017)
        if obj.name.startswith("eyeliner"):
            obj.scale=(.255,.102,.307)
        if obj.type=="CURVE" and (obj.name.startswith("Smile line") or obj.name=="Mouth center"):
            obj.data.bevel_depth=.011
    sphere("Satin kitten nose",(0,-.766,-.08),(.102,.060,.075),pink,head,segments=32,rings=16)
    sphere("Nose soft sparkle",(-.033,-.822,-.051),(.025,.008,.013),cream,head,segments=20,rings=10)
    whiskmat=material("Soft chocolate whiskers","#96734f",.68)
    for s in [-1,1]:
        for j in range(3):
            curve("Fine curving whisker",[(s*.285,-.720,-.148-j*.035),
               (s*.423,-.742,-.127-j*.063),(s*.56,-.69,-.089-j*.092),(s*.69,-.61,-.05-j*.114)],.006,
               whiskmat,head,[.95,.8,.6,.15])
    # Tiny forehead tuft follows the head motion and softens its silhouette.
    for i,(x,z) in enumerate([(-.14,.703),(-.02,.756),(.09,.709)]):
        curve("Rounded little fur tuft",[(x,-.07,z-.08),(x-.027,-.04,z+.055),(x-.07,-.055,z+.096)],.093,orange,head,[1,.72,.045])
    # Surprise expression swaps out the drawn resting smile rather than layering it.
    for obj in bpy.data.objects:
        if obj.type=="CURVE" and (obj.name.startswith("Smile line") or obj.name=="Mouth center"):
            for t,hidden in [(0,False),(7.95,False),(8.04,True),(9.38,True),(9.45,False),
                             (10.35,False),(10.48,True),(11.91,True),(12,False)]:
                key(obj,"hide_render",t,hidden)

def seamless_park():
    remove_named(["Soft meadow world"])
    # One continuous matte cyclorama curves up into the far wall; eliminates any horizon seam.
    xcoords=[-15,15]
    profile=[(-16,-.045),(2,-.045),(3.3,-.045),(4.0,.05),(4.6,.18),(5.12,.42),
       (5.55,.78),(5.91,1.24),(6.15,1.8),(6.29,2.45),(6.35,3.16),(6.35,9)]
    verts=[(x,y,z) for y,z in profile for x in xcoords]
    faces=[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(profile)-1)]
    mesh=bpy.data.meshes.new("Smooth garden cyclorama"); mesh.from_pydata(verts,[],faces); mesh.update()
    wall=bpy.data.objects.new("Seamless garden cyclorama",mesh); bpy.context.collection.objects.link(wall)
    for poly in mesh.polygons: poly.use_smooth=True
    m=material("Seamless mint garden floor and dreamy background","#91d18b",.69)
    nt=m.node_tree; nodes=nt.nodes; links=nt.links
    p=nodes.get("Principled BSDF"); geo=nodes.new("ShaderNodeNewGeometry"); s=nodes.new("ShaderNodeSeparateXYZ")
    links.new(geo.outputs["Position"],s.inputs[0]); remap=nodes.new("ShaderNodeMapRange"); remap.inputs["From Min"].default_value=-.045
    remap.inputs["From Max"].default_value=4.2; links.new(s.outputs["Z"],remap.inputs["Value"])
    ramp=nodes.new("ShaderNodeValToRGB"); ramp.color_ramp.elements[0].color=(.30,.64,.29,1)
    ramp.color_ramp.elements[1].color=(.59,.79,.58,1)
    middle=ramp.color_ramp.elements.new(.42); middle.color=(.38,.69,.53,1)
    links.new(remap.outputs["Result"],ramp.inputs[0]); links.new(ramp.outputs["Color"],p.inputs["Base Color"])
    links.new(ramp.outputs["Color"],p.inputs["Emission Color"]); p.inputs["Emission Strength"].default_value=.13
    wall.data.materials.append(m)
    bark=material("Caramel tree bark","#9e835f",.79)
    fresh=material("Fresh crown green","#65b283",.61)
    sunleaf=material("Lit crown lime","#b0d47c",.63)
    moss=material("Deep emerald crown","#429f83",.63)
    for x,y,scale in [(-1.98,3.50,1.12),(2.12,4.1,.95),(-.16,5.05,.65)]:
        t=empty("Distant stylized tree",(x,y,0)); t.scale=(scale,scale,scale)
        curve("Curved tree trunk",[(0,0,.05),(.045,0,.70),(-.09,0,1.50),(.05,0,2.16),(.12,.02,2.58)],.145,bark,t,[1.40,1.1,.87,.56,.18])
        curve("Rounded tree branch",[(0,0,1.62),(-.25,.02,1.93),(-.43,.02,2.34)],.075,bark,t,[1,.75,.12])
        curve("Rounded tree branch",[(.035,0,1.90),(.35,.02,2.16),(.55,0,2.54)],.071,bark,t,[1,.75,.10])
        for i,(cx,cy,cz,sx,sz,mat) in enumerate([
            (-.53,0,2.49,.59,.52,moss),(-.28,.07,2.87,.64,.56,fresh),(.20,.05,2.92,.74,.66,sunleaf),
            (.65,.03,2.58,.56,.48,fresh),(0,-.03,2.40,.75,.54,fresh),(.14,.15,3.28,.55,.48,sunleaf)]):
            sphere("Soft overlapping tree crown",(cx,cy,cz),(sx,.43,sz),mat,t,segments=32,rings=16)
    # Delicate stylized flowers in the midground and soft-focus foliage near the corners.
    for x,y,s,p,t in [(-1.41,.88,1.14,peach,-.21),(1.46,.95,1.10,sunleaf,.19),
       (-1.85,1.65,1.35,yellow,.18),(1.96,1.76,.95,peach,-.18),
       (-1.21,-1.50,.68,cream,-.22),(1.25,-1.42,.72,yellow,.17)]:
        make_flower(x,y,.03,s,p,t)
    for x,y in [(-1.66,-1.21),(1.66,-1.28),(-1.50,1.65),(1.58,1.47)]:
        for dx,z,s in [(-.15,.14,.20),(.08,.21,.25),(.26,.11,.16)]:
            sphere("Framing foliage",(x+dx,y,z),(s,s*.55,s*.78),fresh,segments=24,rings=12)

def hide_pop_droplets_until_pop():
    for obj in bpy.data.objects:
        if not obj.name.startswith("Flying soap droplet"): continue
        for t,hidden in [(0,True),(7.99,True),(8.02,False),(8.55,False),(8.61,True),(12,True)]:
            key(obj,"hide_render",t,hidden)


# Richer color and depth than the first procedural garden test.
garden()
seamless_park()
make_soap_props()
kit,body,head,tail,arms,eyes=make_kitten()
improve_kitten(head)
bubble=make_bubble()
make_surprise_mouth(head)
animate_bubble_gag(kit,body,head,tail,arms,eyes,bubble)
hide_pop_droplets_until_pop()
area("Large warm softbox",(-3,-4.0,5.8),(0,0,1.3),850,4.5,(1.0,.84,.68))
area("Cool sky bounce",(3.9,-2.0,4.4),(0,0,1.4),420,3.5,(.77,.91,1.0))
area("Warm sunlight rim",(1.6,4.2,5.3),(0,0,1.3),920,3.0,(1.0,.91,.74))
area("Large dreamy background wash",(0,1.4,4.8),(0,6.0,3.0),700,5.7,(1,.95,.81))
scene=bpy.context.scene
scene.world.use_nodes=True
bg=scene.world.node_tree.nodes.get("Background"); bg.inputs[0].default_value=(.43,.63,.76,1)
bg.inputs[1].default_value=.24
camdata=bpy.data.cameras.new("Portrait comedy camera"); camera=bpy.data.objects.new("Portrait comedy camera",camdata)
bpy.context.collection.objects.link(camera); scene.camera=camera
camdata.type="PERSP"; camdata.lens=48; camdata.sensor_fit="VERTICAL"; camdata.sensor_height=32
for t,loc,target in [(0,(.04,-7.85,4.1),(0,0,1.52)),(2.5,(.02,-7.72,3.95),(0,0,1.56)),
                     (4.2,(.01,-7.85,4.1),(0,0,1.55)),(6.6,(.01,-7.57,3.9),(0,-.08,1.45)),
                     (8.2,(.02,-7.9,4.14),(0,0,1.46)),(10.1,(.04,-7.85,4.1),(0,0,1.52)),
                     (12,(.04,-7.85,4.1),(0,0,1.52))]:
    camera.location=loc; camera.rotation_euler=(Vector(target)-camera.location).to_track_quat("-Z","Y").to_euler()
    key(camera,"location",t,camera.location.copy()); key(camera,"rotation_euler",t,camera.rotation_euler.copy())
camdata.dof.use_dof=True; camdata.dof.focus_distance=8.15; camdata.dof.aperture_fstop=3.6
scene.render.engine="BLENDER_EEVEE"
eevee=getattr(scene,"eevee",None)
if eevee:
    for prop in ("taa_render_samples","taa_samples"):
        if hasattr(eevee,prop): setattr(eevee,prop,A.samples)
scene.render.resolution_x=A.width; scene.render.resolution_y=A.height; scene.render.resolution_percentage=100
scene.render.fps=A.fps; scene.frame_start=1; scene.frame_end=round(A.seconds*A.fps)
scene.render.image_settings.file_format="PNG"; scene.render.image_settings.color_mode="RGB"; scene.render.image_settings.compression=20
scene.render.film_transparent=False
try:
    scene.view_settings.view_transform="AgX"
    scene.view_settings.look="AgX - Medium High Contrast"
except Exception:
    pass
scene.view_settings.exposure=-.08
OUT.mkdir(parents=True,exist_ok=True)
if A.preview:
    preview=OUT/"preview-v2"; preview.mkdir(exist_ok=True)
    for name,sec in [("01-hook",.2),("02-miss",3.08),("03-nose",7.65),("04-pop",8.16),("05-loop",11.25)]:
        scene.frame_set(round(sec*A.fps)+1); scene.render.filepath=str(preview/(name+".png"))
        bpy.ops.render.render(write_still=True)
else:
    frames=OUT/"frames"; frames.mkdir(exist_ok=True)
    scene.render.filepath=str(frames/"frame_")
    bpy.ops.render.render(animation=True)
