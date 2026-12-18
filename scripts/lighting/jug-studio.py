import bpy,bmesh,math,json
from pathlib import Path
from mathutils import Vector
ROOT=Path(__file__).resolve().parents[2];OUT=ROOT/'review/jug-2026-12-09'
bpy.ops.wm.open_mainfile(filepath=str(OUT/'pitcher-control.blend'))
s=bpy.context.scene
names=['scene_mesh_0339','scene_mesh_0340','scene_mesh_0341']
saved={n:bpy.data.objects[n].matrix_world.copy() for n in names}
for n in names:
 o=bpy.data.objects[n];o.parent=None;o.matrix_world=saved[n]
for o in list(s.objects):
 if o.name not in names:bpy.data.objects.remove(o,do_unlink=True)
body,handle,water=[bpy.data.objects[n] for n in names]
# Neutral photographic setup: geometry remains at its real scene scale.
s.world=bpy.data.worlds.new('Neutral studio');s.world.use_nodes=True;s.world.node_tree.nodes['Background'].inputs[0].default_value=(.72,.75,.78,1);s.world.node_tree.nodes['Background'].inputs[1].default_value=.3
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,.0028));floor=bpy.context.object;floor.name='Matte neutral sweep';m=bpy.data.materials.new('Neutral warm grey');m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(.25,.245,.23,1);p.inputs['Roughness'].default_value=.8;floor.data.materials.append(m)
center=Vector((.294,-.06,.052))
def area(name,pos,power,size,size_y):
 d=bpy.data.lights.new(name,'AREA');d.energy=power;d.shape='RECTANGLE';d.size=size;d.size_y=size_y;o=bpy.data.objects.new(name,d);s.collection.objects.link(o);o.location=pos;o.rotation_euler=(center-o.location).to_track_quat('-Z','Y').to_euler()
area('Broad left softbox',(.06,-.18,.23),9,.20,.30)
area('Rear softbox',(.36,.16,.22),5,.16,.22)
# A dark card gives a glass edge instead of relying on white outlines.
bpy.ops.mesh.primitive_plane_add(size=1,location=(.56,.01,.10));card=bpy.context.object;card.name='Dark edge card';card.scale=(.12,.24,1);card.rotation_euler=(center-card.location).to_track_quat('Z','Y').to_euler();black=bpy.data.materials.new('Black card');black.diffuse_color=(.006,.006,.006,1);card.data.materials.append(black)
c=bpy.data.cameras.new('Pitcher close-up');cam=bpy.data.objects.new(c.name,c);s.collection.objects.link(cam);s.camera=cam;cam.location=(.46,-.38,.19);cam.rotation_euler=(Vector((.304,-.06,.052))-cam.location).to_track_quat('-Z','Y').to_euler();c.lens=70;c.clip_start=.001;c.dof.use_dof=False
s.render.resolution_x=900;s.render.resolution_y=900;s.render.resolution_percentage=100;s.render.use_border=False;s.cycles.samples=96;s.cycles.adaptive_threshold=.012;s.cycles.max_bounces=24;s.cycles.transmission_bounces=20;s.view_settings.view_transform='AgX';s.view_settings.look='None';s.view_settings.exposure=0
s.render.filepath=str(OUT/'studio-before.png');bpy.ops.render.render(write_still=True)
# Thin the inner floor without changing the exterior silhouette or fill level.
for o in [body,water]:
 for v in o.data.vertices:
  z=v.co.z
  if o==body and .0475<z<.0791:
   # Only inner floor/fillet vertices: the exterior at this height lies near r=.274.
   if math.hypot(v.co.x,v.co.y)<.261:v.co.z=z-.016*max(0,1-(z-.048)/.031)
  if o==water and z<.0791:v.co.z=z-.016*max(0,1-(z-.0478)/.0312)
# Join intersecting handle/body into a single dielectric boundary.
bpy.ops.object.select_all(action='DESELECT');body.select_set(True);bpy.context.view_layer.objects.active=body
mod=body.modifiers.new('Fused glass handle','BOOLEAN');mod.operation='UNION';mod.solver='EXACT';mod.object=handle
bpy.ops.object.modifier_apply(modifier=mod.name);bpy.data.objects.remove(handle,do_unlink=True)
bm=bmesh.new();bm.from_mesh(body.data);bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=1e-6);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));audit={'glassNonManifoldEdges':sum(not e.is_manifold for e in bm.edges),'glassSignedVolume':bm.calc_volume()};bm.to_mesh(body.data);bm.free()
for poly in body.data.polygons:poly.use_smooth=True
# Mild polished-glass roughness avoids perfectly sharp computer-generated highlights.
p=body.data.materials[0].node_tree.nodes.get('Principled BSDF');p.inputs['Roughness'].default_value=.025
(OUT/'studio-audit.json').write_text(json.dumps(audit,indent=2));assert audit['glassNonManifoldEdges']==0,audit
s.render.filepath=str(OUT/'studio-after.png');bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'pitcher-studio.blend'));bpy.ops.render.render(write_still=True)
