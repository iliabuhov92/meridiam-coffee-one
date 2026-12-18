import bpy,json,bmesh
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2];OUT=ROOT/'review/jug-reference'
bpy.ops.wm.open_mainfile(filepath=str(ROOT/'review/jug-2026-12-09/pitcher-control.blend'))
for name in ['scene_mesh_0339','scene_mesh_0340','scene_mesh_0341']:
 bpy.data.objects.remove(bpy.data.objects[name],do_unlink=True)
with bpy.data.libraries.load(str(OUT/'carafe-studio.blend'), link=False) as (source,target):
 target.objects=['scene_mesh_0339','scene_mesh_0341']
for obj in target.objects:bpy.context.scene.collection.objects.link(obj)
audit={}
for obj in target.objects:
 bm=bmesh.new();bm.from_mesh(obj.data);audit[obj.name]={'nonManifoldEdges':sum(not e.is_manifold for e in bm.edges),'signedVolume':bm.calc_volume()};bm.free()
(OUT/'final-audit.json').write_text(json.dumps(audit,indent=2))
s=bpy.context.scene;s.cycles.samples=128;s.render.filepath=str(OUT/'kitchen-final.png');bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'carafe-kitchen.blend'));bpy.ops.render.render(write_still=True)
