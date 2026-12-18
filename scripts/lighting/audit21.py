import bpy,json,bmesh
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2];OUT=ROOT/'review/control-21'
bpy.ops.wm.open_mainfile(filepath=str(ROOT/'review/control-20/control-current.blend'))
original={o.name:o.matrix_world.copy() for o in bpy.context.scene.objects if o.type=='MESH' and o.name.startswith('scene_mesh_') and int(o.name.rsplit('_',1)[1])<368}
oldcam=bpy.context.scene.camera.matrix_world.copy()
bpy.ops.wm.open_mainfile(filepath=str(OUT/'product-final.blend'))
scene=bpy.context.scene
matrix_error=max(abs(bpy.data.objects[name].matrix_world[r][c]-matrix[r][c]) for name,matrix in original.items() for r in range(4) for c in range(4))
camera_error=max(abs(scene.camera.matrix_world[r][c]-oldcam[r][c]) for r in range(4) for c in range(4))
assert matrix_error<1e-6 and camera_error<1e-6
missing=[i.name for i in bpy.data.images if i.source=='FILE' and not i.packed_file and not Path(bpy.path.abspath(i.filepath)).exists()]
assert not missing
water=bpy.data.objects['scene_mesh_0341'];bm=bmesh.new();bm.from_mesh(water.data)
water_ml=abs(bm.calc_volume())*abs(water.matrix_world.to_3x3().determinant())*1e6
edges=sum(not e.is_manifold for e in bm.edges);bm.free();assert edges==0
r={'cameraTransformError':camera_error,'originalObjectTransformError':matrix_error,'originalObjectsChecked':len(original),'waterNonManifoldEdges':edges,'waterVolumeMl':round(water_ml,1),'missingTextures':missing,'packedFonts':[f.name for f in bpy.data.fonts if f.packed_file],'geometryChanges':['closed water volume with meniscus','return tube connection and compression collar','studio font geometry replaces fallback decal'],'productionChanged':False}
(OUT/'verification.json').write_text(json.dumps(r,indent=2));print(json.dumps(r))
