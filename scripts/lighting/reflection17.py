import bpy, math
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
bpy.ops.wm.open_mainfile(filepath=str(ROOT/'review/physical/iteration17/hero-lighting.blend'))
s=bpy.context.scene
for o in s.objects:
 if o.type=='MESH' and o.name.startswith('coffee_mesh_') and int(o.name.split('_')[-1])<368:o.hide_render=True
c=s.camera;c.location=(0,0,1.5);c.rotation_euler=(math.pi/2,0,0);c.data.shift_x=0;c.data.shift_y=0;c.data.type='PANO';c.data.panorama_type='EQUIRECTANGULAR'
s.render.resolution_x=1024;s.render.resolution_y=512;s.cycles.samples=48
s.render.image_settings.file_format='HDR';s.render.filepath=str(ROOT/'assets/lighting/kitchen-reflections-17.hdr')
bpy.ops.render.render(write_still=True)
