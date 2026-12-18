import bpy,bmesh,json,struct,math
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2];OUT=ROOT/'review/detail-blocks/01-carafe'
bpy.ops.wm.open_mainfile(filepath=str(ROOT/'review/jug-reference/carafe-studio.blend'))
body=bpy.data.objects['scene_mesh_0339'];mesh=body.data
for v in mesh.vertices:
 x,y,z=v.co;r=math.hypot(x,y)
 # Thicker inner floor blends into the existing lower wall; outer footprint is unchanged.
 if .029<z<.061 and v.normal.z>.25:
  t=max(0,min(1,(z-.034)/.027));weight=1-t*t*(3-2*t)
  v.co.z+=.012*weight
 # Broader formed-glass handle with its existing fused attachment retained.
 if x>.225 and z>.24:
  blend=min(1,max(0,(x-.225)/.06));v.co.y*=1+.28*blend
mesh.update()
mat=mesh.materials[0];bs=next(n for n in mat.node_tree.nodes if n.type=='BSDF_PRINCIPLED');bs.inputs['Roughness'].default_value=.016;bs.inputs['IOR'].default_value=1.46
water=bpy.data.objects['scene_mesh_0341'];water.hide_render=True
s=bpy.context.scene;s.cycles.samples=64;s.render.resolution_x=800;s.render.resolution_y=800;s.render.resolution_percentage=100;s.render.filepath=str(OUT/'dry-studio.png')
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'carafe-master.blend'))
bm=bmesh.new();bm.from_mesh(mesh);audit={'nonManifoldEdges':sum(not e.is_manifold for e in bm.edges),'signedVolume':bm.calc_volume(),'vertices':len(mesh.vertices)};bm.free();assert audit['nonManifoldEdges']==0 and audit['signedVolume']>0,audit
bpy.context.view_layer.objects.active=body;dec=body.modifiers.new('Web mesh','DECIMATE');dec.ratio=.25;bpy.ops.object.modifier_apply(modifier=dec.name)
m=body.data;m.calc_loop_triangles();positions=[];normals=[];indices=[]
for v in m.vertices:positions.extend((v.co.x,v.co.z,-v.co.y));normals.extend((v.normal.x,v.normal.z,-v.normal.y))
for face in m.loop_triangles:indices.extend(face.vertices)
(ROOT/'assets/models/carafe.bin').write_bytes(struct.pack('<II',len(m.vertices),len(indices))+struct.pack('<%sf'%len(positions),*positions)+struct.pack('<%sf'%len(normals),*normals)+struct.pack('<%sI'%len(indices),*indices))
audit['webVertices']=len(m.vertices);audit['webTriangles']=len(indices)//3;(OUT/'geometry-audit.json').write_text(json.dumps(audit,indent=2));print(audit)
bpy.ops.render.render(write_still=True)
