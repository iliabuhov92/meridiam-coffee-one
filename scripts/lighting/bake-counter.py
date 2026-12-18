import bpy, math, array, json, gzip
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
bpy.ops.wm.open_mainfile(filepath=str(ROOT/'review/final-pass/physical/hero-lighting.blend'))
s=bpy.context.scene;s.cycles.samples=48
ob=bpy.data.objects['coffee_mesh_0368']
bpy.ops.object.select_all(action='DESELECT');ob.select_set(True);bpy.context.view_layer.objects.active=ob
ob.data.uv_layers.active_index=1;ob.data.uv_layers[1].active_render=True
for slot in ob.material_slots:
 mat=slot.material
 for texture in list(mat.node_tree.nodes):
  if texture.type=='TEX_IMAGE' and not texture.inputs['Vector'].is_linked:
   uv=mat.node_tree.nodes.new('ShaderNodeUVMap');uv.uv_map=ob.data.uv_layers[0].name;mat.node_tree.links.new(uv.outputs['UV'],texture.inputs['Vector'])
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(66),island_margin=.012);bpy.ops.object.mode_set(mode='OBJECT')
im=bpy.data.images.new('CounterFinal',1024,1024,alpha=False,float_buffer=True);im.colorspace_settings.name='Non-Color'
for slot in ob.material_slots:
 n=slot.material.node_tree.nodes.new('ShaderNodeTexImage');n.image=im;slot.material.node_tree.nodes.active=n
s.render.bake.margin=10;s.render.bake.use_pass_direct=True;s.render.bake.use_pass_indirect=True;s.render.bake.use_pass_color=False
bpy.ops.object.bake(type='DIFFUSE')
im.filepath_raw=str(ROOT/'assets/lighting/counter-final.hdr');im.file_format='HDR';im.save()
mesh=ob.data;mesh.calc_loop_triangles();values={k:[] for k in ['position','normal','uv','uv1']}
for tri in mesh.loop_triangles:
 for li in tri.loops:
  v=mesh.vertices[mesh.loops[li].vertex_index];n=mesh.corner_normals[li].vector
  values['position'].extend((v.co.x,v.co.z,-v.co.y));values['normal'].extend((n.x,n.z,-n.y))
  values['uv'].extend(mesh.uv_layers[0].data[li].uv);values['uv1'].extend(mesh.uv_layers[1].data[li].uv)
blob=array.array('f');desc={}
for name,v in values.items():desc[name]=[len(blob)*4,len(v)];blob.extend(v)
(ROOT/'assets/lighting/counter-final.bin.gz').write_bytes(gzip.compress(blob.tobytes(),compresslevel=9))
(ROOT/'assets/lighting/counter-final.json').write_text(json.dumps({'coffee_mesh_0368':desc},separators=(',',':')))
print('COUNTER_COMPLETE',len(blob)*4,flush=True)
