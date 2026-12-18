import bpy, json, math, array
from pathlib import Path
from mathutils import Vector
ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/'review/physical/bake';OUT.mkdir(exist_ok=True,parents=True)
bpy.ops.wm.open_mainfile(filepath=str(ROOT/'review/physical/hero-lighting.blend'))
scene=bpy.context.scene
# Export a physically lit reflection environment, without reflecting the machine in itself.
hidden=[]
for ob in scene.objects:
 if ob.type=='MESH' and ob.name.startswith('coffee_mesh_') and int(ob.name.split('_')[-1])<368:
  ob.hide_render=True;hidden.append(ob)
cam=scene.camera;cam.location=(0,0,1.5);cam.rotation_euler=(math.pi/2,0,0)
cam.data.type='PANO';cam.data.panorama_type='EQUIRECTANGULAR'
scene.render.resolution_x=1024;scene.render.resolution_y=512
scene.render.image_settings.file_format='HDR';scene.render.filepath=str(ROOT/'assets/lighting/kitchen-reflections.hdr')
scene.cycles.samples=48
bpy.ops.render.render(write_still=True)
for ob in hidden:ob.hide_render=False
# Store local-space geometry with a second UV set for contact occlusion.
objects=[o for o in scene.objects if o.type=='MESH' and o.name.startswith('coffee_mesh_')]
bpy.ops.object.select_all(action='DESELECT')
for ob in objects:
 ob.select_set(True)
 if ob.data.users>1:ob.data=ob.data.copy()
 ob.data.uv_layers.new(name='ContactUV');ob.data.uv_layers.active_index=len(ob.data.uv_layers)-1;ob.data.uv_layers[-1].active_render=True
bpy.context.view_layer.objects.active=objects[0]
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(70),island_margin=.003,area_weight=.7)
bpy.ops.object.mode_set(mode='OBJECT')
print('UV_READY',flush=True)
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'review/physical/hero-unwrapped.blend'))
image=bpy.data.images.new('ContactOcclusion',2048,2048,alpha=False)
image.colorspace_settings.name='Non-Color'
for ob in objects:
 for slot in ob.material_slots:
  mat=slot.material
  if not mat:continue
  nodes=mat.node_tree.nodes
  node=nodes.new('ShaderNodeTexImage');node.image=image;nodes.active=node
scene.cycles.samples=32
scene.render.bake.margin=8
scene.world.color=(1,1,1)
print('BAKING_AO',flush=True)
bpy.ops.object.bake(type='AO')
image.filepath_raw=str(OUT/'contact-occlusion.png');image.file_format='PNG';image.save()
blob=array.array('f');manifest={}
for ob in objects:
 mesh=ob.data;mesh.calc_loop_triangles()
 values={k:[] for k in ['position','normal','uv','uv1']}
 for tri in mesh.loop_triangles:
  for li in tri.loops:
   v=mesh.vertices[mesh.loops[li].vertex_index];n=mesh.corner_normals[li].vector
   values['position'].extend((v.co.x,v.co.z,-v.co.y));values['normal'].extend((n.x,n.z,-n.y))
   values['uv'].extend(mesh.uv_layers[0].data[li].uv);values['uv1'].extend(mesh.uv_layers[-1].data[li].uv)
 desc={}
 for name,v in values.items():desc[name]=[len(blob)*4,len(v)];blob.extend(v)
 manifest[ob.name]=desc
(OUT/'contact-geometry.bin').write_bytes(blob.tobytes())
(OUT/'contact-geometry.json').write_text(json.dumps(manifest,separators=(',',':')))
print('BAKE_COMPLETE',len(objects),len(blob)*4,flush=True)
