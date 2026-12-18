"""Check scene invariants; this does not assess artistic quality."""
import bpy,json
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
folder=ROOT/'review/control-20'
bpy.ops.wm.open_mainfile(filepath=str(folder/'baseline.blend'))
original={o.name:[list(o.matrix_world@v.co) for v in o.data.vertices] for o in bpy.context.scene.objects if o.type=='MESH' and o.name.startswith('scene_mesh_') and int(o.name.rsplit('_',1)[1])<368}
cam=bpy.context.scene.camera
camera={'lens':cam.data.lens,'shift_x':cam.data.shift_x,'matrix':[list(row) for row in cam.matrix_world]}
bpy.ops.wm.open_mainfile(filepath=str(folder/'control-current.blend'))
maximum=0;count=0
for name,verts in original.items():
 ob=bpy.data.objects.get(name)
 assert ob and len(ob.data.vertices)==len(verts),name
 for vertex,old in zip(ob.data.vertices,verts):
  new=ob.matrix_world@vertex.co
  maximum=max(maximum,max(abs(new[i]-old[i]*.15) for i in range(3)))
 count+=1
scene=bpy.context.scene;cam=scene.camera
assert maximum<.00001,maximum
assert abs(cam.data.lens-camera['lens'])<.000001
assert abs(cam.data.shift_x-camera['shift_x'])<.000001
suns=[o.name for o in scene.objects if o.type=='LIGHT' and o.data.type=='SUN']
assert suns==['Window sun'],suns
missing=[i.name for i in bpy.data.images if i.source=='FILE' and not i.packed_file and not Path(bpy.path.abspath(i.filepath)).exists()]
assert not missing,missing
report={'machineMeshesChecked':count,'maximumGeometryDeviationMetres':maximum,'cameraLensAndShiftPreserved':True,'sunLights':suns,'missingExternalImages':missing,'resolution':[scene.render.resolution_x,scene.render.resolution_y],'samples':scene.cycles.samples,'artisticAcceptance':'pending'}
(folder/'verification.json').write_text(json.dumps(report,indent=2))
print(json.dumps(report))
