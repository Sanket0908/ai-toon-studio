"""Dedicated local Tooniverse Blender scene. Launch via engines/blender/render.py."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import kit
kit.initialize("garden")
from kit import *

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
