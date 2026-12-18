"""Product photography pass; original control is kept untouched."""
import bpy, bmesh, math, os
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/'review/control-21';OUT.mkdir(exist_ok=True)
bpy.ops.wm.open_mainfile(filepath=str(ROOT/'review/control-20/control-current.blend'))
scene=bpy.context.scene
# Preserve the camera; retain product detail throughout its depth.
scene.camera.data.dof.aperture_fstop=8
key=bpy.data.objects['Low broad photographic fill'];key.data.energy=.95;key.data.size=.33;key.data.size_y=.6
# Satin rear plate has more diffuse reflections than the polished facade.
mat=bpy.data.materials['Material_9'];nodes=mat.node_tree.nodes
for n in nodes:
 if n.type=='MAP_RANGE':n.inputs['To Min'].default_value=.42;n.inputs['To Max'].default_value=.54
p=next(n for n in nodes if n.type=='BSDF_PRINCIPLED');p.inputs['Anisotropic'].default_value=.5
# Brushing is a surface finish, not painted grey bands in the metal albedo.
for name,color in [('Material_8',(.56,.57,.58,1)),('Material_9',(.43,.45,.46,1))]:
 mat=bpy.data.materials[name];links=mat.node_tree.links
 p=next(n for n in mat.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
 for link in list(p.inputs['Base Color'].links):links.remove(link)
 p.inputs['Base Color'].default_value=color
 for link in list(p.inputs['Metallic'].links):links.remove(link)
 p.inputs['Metallic'].default_value=1
# Powder-coated shell: dielectric paint, no polished-metal or lacquer response.
for name in ['Material_0','Material_4','Material_5','Material_6']:
 mat=bpy.data.materials[name];nodes=mat.node_tree.nodes;links=mat.node_tree.links
 p=next(n for n in nodes if n.type=='BSDF_PRINCIPLED')
 for socket in ['Metallic','Roughness']:
  for link in list(p.inputs[socket].links):links.remove(link)
 p.inputs['Metallic'].default_value=0;p.inputs['Roughness'].default_value=.52;p.inputs['Coat Weight'].default_value=0
 noise=next((n for n in nodes if n.type=='TEX_NOISE'),None)
 if noise:
  remap=nodes.new('ShaderNodeMapRange');remap.inputs['To Min'].default_value=.43;remap.inputs['To Max'].default_value=.63
  links.new(noise.outputs['Fac'],remap.inputs['Value']);links.new(remap.outputs[0],p.inputs['Roughness'])
# Restore the source wood at its full native resolution (the GLB capped it at 1K).
wood=bpy.data.images.load(str(ROOT/'assets/materials/walnut.png'),check_existing=True)
wood.pack()
for mat in bpy.data.materials:
 if not mat.use_nodes:continue
 for n in mat.node_tree.nodes:
  if n.type=='TEX_IMAGE' and n.image and n.image.name=='Image_21':n.image=wood
# Closed water volume with a real curved meniscus; no glowing outline.
water=bpy.data.objects['scene_mesh_0341']
profile=[(0,-.2),(.249,-.2),(.249,-.196),(.255,.192),(.255,.207),(.252,.201),(.245,.198),(.23,.197),(0,.197)]
segments=128;verts=[];faces=[]
for r,z in profile:
 for i in range(segments):
  a=i*2*math.pi/segments;verts.append((r*math.cos(a),r*math.sin(a),z))
for j in range(len(profile)-1):
 for i in range(segments):
  k=(i+1)%segments;faces.append((j*segments+i,j*segments+k,(j+1)*segments+k,(j+1)*segments+i))
mesh=bpy.data.meshes.new('Closed water with meniscus');mesh.from_pydata(verts,[],faces)
bm=bmesh.new();bm.from_mesh(mesh);bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.00001);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(mesh);bm.free()
mesh.materials.append(water.data.materials[0]);water.data=mesh
for polygon in mesh.polygons:polygon.use_smooth=True
# Connect the return tube to the underside of the chassis with a compression fitting.
from mathutils import Vector
chrome=bpy.data.materials['Material_1']
def cylinder_between(name,a,b,radius,material):
 a,b=Vector(a),Vector(b);d=b-a
 bpy.ops.mesh.primitive_cylinder_add(vertices=64,radius=radius,depth=d.length,location=(a+b)/2)
 o=bpy.context.object;o.name=name;o.rotation_euler=d.to_track_quat('Z','Y').to_euler();o.data.materials.append(material)
 bevel=o.modifiers.new('Machined edge','BEVEL');bevel.width=.00025;bevel.segments=3
 for f in o.data.polygons:f.use_smooth=True
 return o
cylinder_between('Return tube connected to header',(.0924,-.105,.29892),(.0924,-.105,.31866),.0042,chrome)
cylinder_between('Return compression collar',(.0924,-.105,.313),(.0924,-.105,.3175),.0065,chrome)
# Replace the fallback serif export decal with the actual studio lettering.
old=bpy.data.objects['scene_mesh_0053'];old.hide_render=True
curve=bpy.data.curves.new('Meridiam engraving','FONT');curve.body='МЕРИДИАМ';curve.font=bpy.data.fonts.load(str(ROOT/'assets/fonts/meridiam-light.ttf'));curve.align_x='CENTER';curve.align_y='CENTER'
label=bpy.data.objects.new('Meridiam actual typeface',curve);scene.collection.objects.link(label);label.rotation_euler=(math.pi/2,0,0);label.location=old.matrix_world.translation;label.location.y-=.00005
ink=bpy.data.materials.new('Graphite laser marking');ink.use_nodes=True;bsdf=ink.node_tree.nodes.get('Principled BSDF');bsdf.inputs['Base Color'].default_value=(.024,.03,.033,1);bsdf.inputs['Roughness'].default_value=.55;curve.materials.append(ink)
bpy.context.view_layer.update();label.scale*=.065/label.dimensions.x
# Retain the photographic stone relief at a visible yet restrained strength.
stone=bpy.data.materials['Material_48']
for node in stone.node_tree.nodes:
 if node.type=='NORMAL_MAP':node.inputs['Strength'].default_value=.55
 if node.type=='TEX_NOISE':node.inputs['Scale'].default_value=950
# Enable shadow caustics only for the pitcher assembly and its receiving surface.
for o in scene.objects:
 if o.type!='MESH' or not (.24<o.matrix_world.translation.x<.43 and o.matrix_world.translation.z<.15):continue
 for slot in o.material_slots:
  if not slot.material or not slot.material.use_nodes:continue
  p=next((n for n in slot.material.node_tree.nodes if n.type=='BSDF_PRINCIPLED'),None)
  if p and p.inputs['Transmission Weight'].default_value>.8:o.cycles.is_caustics_caster=True
bpy.data.objects['coffee_mesh_0368'].cycles.is_caustics_receiver=True
for name in ['Glass edge strip','Window sun']:
 light=bpy.data.objects[name].data
 if hasattr(light.cycles,'is_caustics_light'):light.cycles.is_caustics_light=True
# High ray depth avoids opaque glass caused by premature path termination.
scene.cycles.max_bounces=16;scene.cycles.transmission_bounces=12;scene.cycles.transparent_max_bounces=12
scene.cycles.samples=int(os.environ.get('COFFEE_SAMPLES','96'))
scene.render.resolution_x=1920;scene.render.resolution_y=1200
scene.render.resolution_percentage=int(os.environ.get('COFFEE_PERCENT','50'))
scene.render.filepath=str(OUT/'product-preview.png')
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'product.blend'))
bpy.ops.render.render(write_still=True)
