import bpy,bmesh,math,json
from pathlib import Path
from mathutils import Vector
ROOT=Path(__file__).resolve().parents[2];OUT=ROOT/'review/jug-reference';OUT.mkdir(exist_ok=True)
bpy.ops.wm.open_mainfile(filepath=str(ROOT/'review/jug-2026-12-09/pitcher-studio-final.blend'))
s=bpy.context.scene;body=bpy.data.objects['scene_mesh_0339'];water=bpy.data.objects['scene_mesh_0341']
# Revolved, gently tapered carafe. Dimensions remain in the existing local scale.
def lathe(name,profile,spout=False):
 verts=[];faces=[];N=160
 for r,z in profile:
  for i in range(N):
   a=2*math.pi*i/N;x=r*math.cos(a);y=r*math.sin(a)
   lip=max(0,min(1,(z-.66)/.18))**2*max(0,-math.sin(a))**18 if spout else 0
   verts.append((x,y-.105*lip,z+.035*lip))
 for j in range(len(profile)-1):
  for i in range(N):
   k=(i+1)%N;faces.append((j*N+i,j*N+k,(j+1)*N+k,(j+1)*N+i))
 mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);bm=bmesh.new();bm.from_mesh(mesh);bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=1e-6);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(mesh);bm.free()
 for p in mesh.polygons:p.use_smooth=True
 return mesh
outer=[(0,.009),(.22,.009),(.272,.014),(.297,.028),(.305,.052),(.305,.085),(.295,.13),(.278,.21),(.254,.32),(.23,.43),(.209,.54),(.193,.64),(.192,.71),(.2,.78),(.208,.825),(.207,.835),(.2,.839),(.193,.835),(.192,.825),(.184,.78),(.177,.71),(.178,.64),(.194,.54),(.215,.43),(.239,.32),(.263,.21),(.280,.13),(.289,.085),(.289,.058),(.28,.043),(.252,.035),(.22,.034),(0,.034)]
# Subdivision smooths profile without hard stacked rings.
mat=body.data.materials[0];body.data=lathe('Tapered glass carafe',outer,True);body.data.materials.append(mat)
sub=body.modifiers.new('Continuous formed glass','SUBSURF');sub.levels=2;sub.render_levels=2;bpy.context.view_layer.objects.active=body;bpy.ops.object.modifier_apply(modifier=sub.name)
# Long open-ended handle attached at the neck, as in the reference.
curve=bpy.data.curves.new('Long curved handle','CURVE');curve.dimensions='3D';curve.resolution_u=32;curve.bevel_depth=.023;curve.bevel_resolution=6;curve.use_fill_caps=True
sp=curve.splines.new('BEZIER');pts=[(.192,0,.748),(.29,0,.72),(.36,0,.65),(.395,0,.49),(.42,0,.29)]
sp.bezier_points.add(len(pts)-1)
for p,co in zip(sp.bezier_points,pts):p.co=co;p.handle_left_type=p.handle_right_type='AUTO'
handle=bpy.data.objects.new('Reference handle',curve);s.collection.objects.link(handle);handle.matrix_world=body.matrix_world.copy();curve.materials.append(mat)
bpy.ops.object.select_all(action='DESELECT');handle.select_set(True);bpy.context.view_layer.objects.active=handle;bpy.ops.object.convert(target='MESH')
bpy.context.view_layer.objects.active=body;mod=body.modifiers.new('Fused neck attachment','BOOLEAN');mod.operation='UNION';mod.solver='EXACT';mod.object=handle;bpy.ops.object.modifier_apply(modifier=mod.name);bpy.data.objects.remove(handle,do_unlink=True)
wm=water.data.materials[0];water.data=lathe('Low water fill',[(0,.0338),(.22,.0338),(.252,.035),(.28,.043),(.2892,.058),(.2892,.085),(.2802,.13),(.2675,.19),(.266,.193),(.262,.189),(.25,.188),(0,.188)]);water.data.materials.append(wm)
# Camera framing leaves room for the taller silhouette.
cam=s.camera;target=Vector((.304,-.06,.064));cam.location=(.48,-.43,.21);cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.lens=65
s.cycles.samples=128;s.render.filepath=str(OUT/'carafe-studio.png')
audit={}
for o in [body,water]:
 bm=bmesh.new();bm.from_mesh(o.data);audit[o.name]={'nonManifoldEdges':sum(not e.is_manifold for e in bm.edges),'volume':bm.calc_volume()};bm.free()
(OUT/'audit.json').write_text(json.dumps(audit,indent=2));bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'carafe-studio.blend'));bpy.ops.render.render(write_still=True)
