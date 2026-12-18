import bpy, math
from pathlib import Path
from mathutils import Matrix, Vector
ROOT=Path(__file__).resolve().parents[2]
bpy.ops.wm.open_mainfile(filepath=str(ROOT/'review/control-20/baseline.blend'))
scene=bpy.context.scene
# glTF carries punctual lamps; use only the explicitly reconstructed rig.
for ob in list(scene.objects):
 if ob.type=='LIGHT' and ob.data.type=='SUN' and ob.name!='Window sun':bpy.data.objects.remove(ob,do_unlink=True)
plant=ROOT.parent/'meridiam-restaurant/blender/m07/photoreal/assets/pachira'
with bpy.data.libraries.load(str(plant/'pachira_aquatica_01_1k.blend'),link=False) as (src,dst):
 dst.materials=src.materials
for mat in dst.materials:
 for node in mat.node_tree.nodes:
  if node.type=='TEX_IMAGE' and node.image:
   node.image.filepath=str(plant/'textures'/Path(node.image.filepath).name)
   node.image.reload();node.image.pack()
 for ob in scene.objects:
  if ob.type=='MESH':
   for slot in ob.material_slots:
    if slot.material and slot.material.name==mat.name.rsplit('.',1)[0]:slot.material=mat
# Convert geometry and lighting coherently from display units to metres.
s=.15
for ob in list(scene.objects):
 if ob.parent is None:
  if ob.type in {'LIGHT','CAMERA'}:
   ob.location*=s
  else:ob.matrix_world=Matrix.Scale(s,4)@ob.matrix_world
 if ob.type=='LIGHT' and ob.data.type=='AREA':
  ob.data.size*=s;ob.data.size_y*=s;ob.data.energy*=s*s
  if ob.name=='Softbox 4':ob.data.energy*=.54
 if ob.type=='LIGHT' and ob.data.type=='SUN':ob.data.energy=2.4;ob.data.angle=.045
for node in scene.world.node_tree.nodes:
 if node.type=='BACKGROUND':node.inputs['Strength'].default_value=.2
convert=Matrix.Rotation(math.pi/2,4,'X')
def area(name,pos,target,width,height,power,color):
 light=bpy.data.lights.new(name,'AREA');light.shape='RECTANGLE';light.size=width*s;light.size_y=height*s;light.energy=power*s*s;light.color=color
 ob=bpy.data.objects.new(name,light);scene.collection.objects.link(ob)
 ob.location=(convert@Vector(pos))*s
 direction=(convert@Vector(target))*s-ob.location
 ob.rotation_euler=direction.to_track_quat('-Z','Y').to_euler()
area('Low broad photographic fill',(-3,1.5,4.5),(0,2.1,.7),2,3.5,75,(.93,.96,1))
area('Glass edge strip',(1.8,1.4,2),(1.96,.35,.4),.3,1.8,12,(1,.98,.93))
area('Right edge softbox',(3.5,3,0),(0,1.8,.3),1,3,80,(1,.93,.84))
cam=scene.camera.data;cam.clip_start=.01;cam.clip_end=100
focus=bpy.data.objects.new('Focus on front assembly',None);scene.collection.objects.link(focus);focus.location=(convert@Vector((0,1.8,.8)))*s
cam.dof.use_dof=True;cam.dof.focus_object=focus;cam.dof.aperture_fstop=4
# Brushing relief is absent from glTF; restore a small physical surface relief.
for name in ['Material_8','Material_9']:
 mat=bpy.data.materials.get(name)
 if not mat:continue
 nodes=mat.node_tree.nodes;links=mat.node_tree.links
 p=next(n for n in nodes if n.type=='BSDF_PRINCIPLED')
 tex=next(n for n in nodes if n.type=='TEX_IMAGE' and n.image.name=='Image_9')
 bump=nodes.new('ShaderNodeBump');bump.inputs['Distance'].default_value=.000035;bump.inputs['Strength'].default_value=.3
 links.new(tex.outputs['Color'],bump.inputs['Height']);links.new(bump.outputs['Normal'],p.inputs['Normal'])
 
 for inp in p.inputs:
  if inp.name in {'Anisotropic','Anisotropy'}:inp.default_value=.35
# Restore subtle wood relief from the existing material texture.
for mat in bpy.data.materials:
 if not mat.use_nodes or not mat.name.startswith('Material_'):continue
 try:idx=int(mat.name.split('_')[1])
 except ValueError:continue
 if 49<=idx<=65:
  nodes=mat.node_tree.nodes;links=mat.node_tree.links
  p=next(n for n in nodes if n.type=='BSDF_PRINCIPLED');tex=next(n for n in nodes if n.type=='TEX_IMAGE')
  bump=nodes.new('ShaderNodeBump');bump.inputs['Distance'].default_value=.00015;bump.inputs['Strength'].default_value=.25
  links.new(tex.outputs['Color'],bump.inputs['Height']);links.new(bump.outputs['Normal'],p.inputs['Normal'])
# Move the photographic garden farther behind the real window while preserving
# its camera projection; depth of field now represents distant foliage.
bpy.context.view_layer.update()
for ob in scene.objects:
 if ob.get('cameraBackdrop'):
  m=ob.matrix_world.copy();m.translation=scene.camera.location+(m.translation-scene.camera.location)*3
  for row in range(3):
   for col in range(3):m[row][col]*=3
  ob.matrix_world=m
# The original window card concealed cabinetry extending outside the room.
# Trim those construction meshes at the actual window plane before moving the view.
import bmesh
for ob in list(scene.objects):
 if ob.type!='MESH':continue
 idx=int(ob.name.rsplit('_',1)[-1]) if ob.name.rsplit('_',1)[-1].isdigit() else -1
 if ob.name!='coffee_mesh_0368' and not 371<=idx<=401:continue
 bm=bmesh.new();bm.from_mesh(ob.data)
 co=ob.matrix_world.inverted()@Vector((-.865,0,0))
 no=ob.matrix_world.to_3x3().transposed()@Vector((1,0,0))
 result=bmesh.ops.bisect_plane(bm,geom=list(bm.verts)+list(bm.edges)+list(bm.faces),dist=.00001,plane_co=co,plane_no=no,clear_inner=True,clear_outer=False)
 edges=[e for e in result['geom_cut'] if isinstance(e,bmesh.types.BMEdge) and e.is_boundary]
 if edges:bmesh.ops.holes_fill(bm,edges=edges,sides=0)
 bm.to_mesh(ob.data);bm.free()
# Fine stone relief supplements the photographic normal map lost in a wide shot.
mat=bpy.data.materials['Material_48'];nodes=mat.node_tree.nodes;links=mat.node_tree.links
p=next(n for n in nodes if n.type=='BSDF_PRINCIPLED')
geo=nodes.new('ShaderNodeNewGeometry');noise=nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=1800;noise.inputs['Detail'].default_value=2
links.new(geo.outputs['Position'],noise.inputs['Vector'])
bump=nodes.new('ShaderNodeBump');bump.inputs['Distance'].default_value=.00018;bump.inputs['Strength'].default_value=.35
if p.inputs['Normal'].is_linked:links.new(p.inputs['Normal'].links[0].from_socket,bump.inputs['Normal'])
links.new(noise.outputs['Fac'],bump.inputs['Height']);links.new(bump.outputs['Normal'],p.inputs['Normal'])
# Directional microfinish in world metres, with broad machining streaks and
# restrained roughness variation rather than a uniformly white metal sheet.
for name in ['Material_8','Material_9']:
 mat=bpy.data.materials[name];nodes=mat.node_tree.nodes;links=mat.node_tree.links
 p=next(n for n in nodes if n.type=='BSDF_PRINCIPLED')
 geo=nodes.new('ShaderNodeNewGeometry');scale=nodes.new('ShaderNodeVectorMath');scale.operation='MULTIPLY';scale.inputs[1].default_value=(35,35,5500)
 links.new(geo.outputs['Position'],scale.inputs[0]);noise=nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=1;noise.inputs['Detail'].default_value=2
 links.new(scale.outputs[0],noise.inputs['Vector'])
 remap=nodes.new('ShaderNodeMapRange');remap.inputs['To Min'].default_value=.23;remap.inputs['To Max'].default_value=.39
 links.new(noise.outputs['Fac'],remap.inputs['Value']);links.new(remap.outputs[0],p.inputs['Roughness'])
 bump=nodes.new('ShaderNodeBump');bump.inputs['Distance'].default_value=.000025;bump.inputs['Strength'].default_value=.4
 links.new(noise.outputs['Fac'],bump.inputs['Height']);links.new(bump.outputs['Normal'],p.inputs['Normal'])
for name in ['Material_0','Material_4','Material_5','Material_6']:
 mat=bpy.data.materials[name];nodes=mat.node_tree.nodes;links=mat.node_tree.links
 p=next(n for n in nodes if n.type=='BSDF_PRINCIPLED');geo=nodes.new('ShaderNodeNewGeometry');noise=nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=2400
 links.new(geo.outputs['Position'],noise.inputs['Vector']);bump=nodes.new('ShaderNodeBump');bump.inputs['Distance'].default_value=.00009;bump.inputs['Strength'].default_value=.35
 links.new(noise.outputs['Fac'],bump.inputs['Height']);links.new(bump.outputs['Normal'],p.inputs['Normal'])
try:scene.view_settings.look='AgX - Medium High Contrast'
except TypeError:pass
# Controls are coated polymer, not exposed metal.
for mat in bpy.data.materials:
 if not mat.use_nodes:continue
 p=next((n for n in mat.node_tree.nodes if n.type=='BSDF_PRINCIPLED'),None)
 if not p or p.inputs['Metallic'].is_linked:continue
 m=p.inputs['Metallic'].default_value;r=p.inputs['Roughness'].default_value
 if abs(m-.55)<.001 or (abs(m-.3)<.001 and abs(r-.26)<.001):
  p.inputs['Metallic'].default_value=0;p.inputs['Base Color'].default_value=(.003,.005,.007,1)
  p.inputs['Specular IOR Level'].default_value=.22;p.inputs['Coat Weight'].default_value=.1
for mat in dst.materials:
 if 'leaves' not in mat.name:continue
 nodes=mat.node_tree.nodes;links=mat.node_tree.links
 tex=next(n for n in nodes if n.type=='TEX_IMAGE' and '_diff' in n.image.name)
 destinations=[link.to_socket for link in tex.outputs['Color'].links]
 hsv=nodes.new('ShaderNodeHueSaturation');hsv.inputs['Value'].default_value=1.65;hsv.inputs['Saturation'].default_value=1.05
 links.new(tex.outputs['Color'],hsv.inputs['Color'])
 for socket in destinations:links.new(hsv.outputs['Color'],socket)
# A real room floor replaces the exposed environment at the lower-left edge.
bpy.ops.mesh.primitive_plane_add(size=8,location=(0,0,-.65));floor=bpy.context.object;floor.name='Room floor'
mat=bpy.data.materials.new('Matte warm floor');mat.use_nodes=True;p=mat.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(.035,.029,.024,1);p.inputs['Roughness'].default_value=.8;floor.data.materials.append(mat)
# Keep the floor inside the room, never across the window opening.
for vertex in floor.data.vertices:vertex.co.x=max(vertex.co.x,-.865)
for ob in scene.objects:
 if not ob.get('cameraBackdrop'):continue
 for slot in ob.material_slots:
  mat=slot.material;nodes=mat.node_tree.nodes;links=mat.node_tree.links
  for tex in list(nodes):
   if tex.type!='TEX_IMAGE':continue
   destinations=[link.to_socket for link in tex.outputs['Color'].links]
   hsv=nodes.new('ShaderNodeHueSaturation');hsv.inputs['Saturation'].default_value=.65;hsv.inputs['Value'].default_value=.9
   links.new(tex.outputs['Color'],hsv.inputs['Color'])
   for socket in destinations:links.new(hsv.outputs['Color'],socket)
scene.render.resolution_percentage=100
scene.cycles.samples=192
scene.render.filepath=str(ROOT/'review/control-20/control-current.png')
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'review/control-20/control-current.blend'))
bpy.ops.render.render(write_still=True)
