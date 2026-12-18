import bpy,math
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2];OUT=ROOT/'assets/lighting';OUT.mkdir(exist_ok=True)
bpy.ops.wm.open_mainfile(filepath=str(ROOT/'review/control-21/product-final.blend'))
s=bpy.context.scene;original={o.name:o.hide_render for o in s.objects}
c=bpy.data.cameras.new('Room reflection probe');o=bpy.data.objects.new('Room reflection probe',c);s.collection.objects.link(o);s.camera=o;c.type='PANO';c.panorama_type='EQUIRECTANGULAR';c.clip_start=.005;c.clip_end=100;o.rotation_euler=(math.pi/2,0,0)
s.render.use_border=False;s.render.use_crop_to_border=False;s.render.resolution_x=1024;s.render.resolution_y=512;s.render.resolution_percentage=100;s.cycles.samples=48;s.cycles.adaptive_threshold=.03;s.cycles.adaptive_min_samples=8
# Cycles area emitters are visible to glossy rays but not camera rays.
# A reflection probe uses camera rays; add matching luminous faces for capture.
for lamp in list(s.objects):
 if lamp.type!='LIGHT' or lamp.data.type!='AREA':continue
 d=lamp.data;bpy.ops.mesh.primitive_plane_add(size=1)
 card=bpy.context.object;card.name='Probe emitter '+lamp.name;card.matrix_world=lamp.matrix_world.copy();card.scale=(d.size,d.size_y,1)
 m=bpy.data.materials.new(card.name);m.use_nodes=True;n=m.node_tree.nodes;n.clear();e=n.new('ShaderNodeEmission');e.inputs['Color'].default_value=(*d.color,1);e.inputs['Strength'].default_value=d.energy/(math.pi*d.size*d.size_y);out=n.new('ShaderNodeOutputMaterial');m.node_tree.links.new(e.outputs[0],out.inputs[0]);card.data.materials.append(m)
 card.visible_shadow=False;card.visible_diffuse=False;card.visible_glossy=False;card.visible_transmission=False
s.view_settings.view_transform='Raw';s.view_settings.look='None';s.view_settings.exposure=0;s.view_settings.gamma=1
for kind,pos in [('metal',(0,-.08,.28)),('glass',(.294,-.06,.075))]:
 for obj in s.objects:
  if obj.name in original:obj.hide_render=original[obj.name]
  if kind=='metal':
   if obj.name.startswith('scene_mesh_') and obj.name.rsplit('_',1)[1].isdigit() and int(obj.name.rsplit('_',1)[1])<368:obj.hide_render=True
   if obj.name.startswith(('Return tube','Return compression','Meridiam actual')):obj.hide_render=True
  elif obj.type=='MESH' and .24<obj.matrix_world.translation.x<.43 and obj.matrix_world.translation.z<.15:obj.hide_render=True
 o.location=pos;s.render.image_settings.file_format='HDR';s.render.filepath=str(OUT/f'room-{kind}-21.hdr');bpy.ops.render.render(write_still=True)
