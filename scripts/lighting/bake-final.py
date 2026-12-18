import bpy
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
bpy.ops.wm.open_mainfile(filepath=str(ROOT/'review/final-pass/physical/hero-lighting.blend'))
s=bpy.context.scene;s.cycles.samples=40
im=bpy.data.images.new('KitchenFinal',2048,2048,alpha=False,float_buffer=True);im.colorspace_settings.name='Non-Color'
bpy.ops.object.select_all(action='DESELECT')
selected=[]
for ob in s.objects:
 if ob.type!='MESH' or len(ob.data.uv_layers)<2:continue
 ob.select_set(True);bpy.context.view_layer.objects.active=ob;selected.append(ob.name)
 ob.data.uv_layers.active_index=1;ob.data.uv_layers[1].active_render=True
 for slot in ob.material_slots:
  if not slot.material:continue
  mat=slot.material
  for texture in list(mat.node_tree.nodes):
   if texture.type=='TEX_IMAGE' and not texture.inputs['Vector'].is_linked:
    uv=mat.node_tree.nodes.new('ShaderNodeUVMap');uv.uv_map=ob.data.uv_layers[0].name
    mat.node_tree.links.new(uv.outputs['UV'],texture.inputs['Vector'])
  node=mat.node_tree.nodes.new('ShaderNodeTexImage');node.image=im;mat.node_tree.nodes.active=node
print('BAKE_TARGETS',len(selected),selected,flush=True)
s.render.bake.margin=12;s.render.bake.use_pass_direct=True;s.render.bake.use_pass_indirect=True;s.render.bake.use_pass_color=False
bpy.ops.object.bake(type='DIFFUSE')
im.filepath_raw=str(ROOT/'assets/lighting/kitchen-light-final.hdr');im.file_format='HDR';im.save()
print('FINAL_BAKE_COMPLETE',flush=True)
