import bpy,math
from pathlib import Path
from mathutils import Vector
ROOT=Path(__file__).resolve().parents[2];OUT=ROOT/'review/detail-blocks/scene-16';DEST=ROOT/'assets/lighting'
bpy.ops.wm.open_mainfile(filepath=str(OUT/'coffee-one-details.blend'))
s=bpy.context.scene;s.cycles.samples=32;s.cycles.adaptive_threshold=.04;s.render.threads_mode='FIXED';s.render.threads=6
root=bpy.data.objects.get('root')
for o in [root,*root.children_recursive]:o.hide_render=True
camera=bpy.data.cameras.new('Reflection probe');camera.type='PANO';camera.panorama_type='EQUIRECTANGULAR'
ob=bpy.data.objects.new('Reflection probe',camera);s.collection.objects.link(ob);s.camera=ob
# Blender camera looks along -Z, up +Y. Panorama faces Three.js -Z after conversion.
ob.rotation_euler=(math.pi/2,0,0)
s.render.resolution_x=1024;s.render.resolution_y=512;s.render.resolution_percentage=100
s.render.image_settings.file_format='HDR';s.view_settings.view_transform='Standard'
for name,point in [('machine-details-16',(0,0,1.5)),('carafe-details-16',(1.96,-.4,.43))]:
 ob.location=point;s.render.filepath=str(DEST/(name+'.hdr'));bpy.ops.render.render(write_still=True)
