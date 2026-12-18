import bpy,struct,json
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
bpy.ops.wm.open_mainfile(filepath=str(ROOT/'review/jug-reference/carafe-studio.blend'))
o=bpy.data.objects['scene_mesh_0339'];bpy.context.view_layer.objects.active=o
d=o.modifiers.new('Web mesh','DECIMATE');d.ratio=.25;bpy.ops.object.modifier_apply(modifier=d.name)
m=o.data;m.calc_loop_triangles()
p=[];n=[];indices=[]
for v in m.vertices:
 p.extend((v.co.x,v.co.z,-v.co.y));n.extend((v.normal.x,v.normal.z,-v.normal.y))
for t in m.loop_triangles:indices.extend(t.vertices)
out=ROOT/'assets/models/carafe.bin'
out.write_bytes(struct.pack('<II',len(m.vertices),len(indices))+struct.pack('<%sf'%len(p),*p)+struct.pack('<%sf'%len(n),*n)+struct.pack('<%sI'%len(indices),*indices))
print(json.dumps({'vertices':len(m.vertices),'triangles':len(indices)//3,'bytes':out.stat().st_size}))
