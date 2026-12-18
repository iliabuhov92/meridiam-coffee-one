import bpy
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
bpy.ops.wm.open_mainfile(filepath=str(ROOT/'review/physical/hero-unwrapped.blend'))
scene=bpy.context.scene;scene.cycles.samples=32
image=bpy.data.images.new('KitchenLight',1024,1024,alpha=False,float_buffer=True)
image.colorspace_settings.name='Non-Color'
bpy.ops.object.select_all(action='DESELECT')
for ob in scene.objects:
 if ob.type!='MESH' or not ob.name.startswith('coffee_mesh_') or int(ob.name.split('_')[-1])<368:continue
 ob.select_set(True);bpy.context.view_layer.objects.active=ob
 for slot in ob.material_slots:
  mat=slot.material
  if not mat:continue
  node=mat.node_tree.nodes.new('ShaderNodeTexImage');node.image=image;mat.node_tree.nodes.active=node
scene.render.bake.margin=8
scene.render.bake.use_pass_direct=True;scene.render.bake.use_pass_indirect=True;scene.render.bake.use_pass_color=False
bpy.ops.object.bake(type='DIFFUSE')
image.filepath_raw=str(ROOT/'assets/lighting/kitchen-light.hdr');image.file_format='HDR';image.save()
print('KITCHEN_LIGHT_COMPLETE',flush=True)
