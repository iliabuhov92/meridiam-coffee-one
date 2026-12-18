import bpy,bmesh,json,math
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2];OUT=ROOT/'review/jug-2026-12-09'
bpy.ops.wm.open_mainfile(filepath=str(ROOT/'review/release/scene.blend'))
data=json.loads((OUT/'geometry.json').read_text());audit={}
body=bpy.data.objects['scene_mesh_0339']
for key,name in [('body','scene_mesh_0339'),('handle','scene_mesh_0340'),('water','scene_mesh_0341')]:
 o=bpy.data.objects[name];g=data[key];p=g['positions'];idx=g['indices']
 verts=[(p[i],-p[i+2],p[i+1]) for i in range(0,len(p),3)]
 faces=[idx[i:i+3] for i in range(0,len(idx),3)]
 mesh=bpy.data.meshes.new('Shared pitcher '+key);mesh.from_pydata(verts,[],faces)
 bm=bmesh.new();bm.from_mesh(mesh);bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=1e-6);bmesh.ops.dissolve_degenerate(bm,edges=list(bm.edges),dist=1e-7);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
 audit[key]={'nonManifoldEdges':sum(not e.is_manifold for e in bm.edges),'signedLocalVolume':bm.calc_volume()}
 bm.to_mesh(mesh);bm.free();o.data=mesh;o.matrix_world=body.matrix_world.copy()
 for poly in mesh.polygons:poly.use_smooth=True
 mat=bpy.data.materials.new('Physical '+key);mat.use_nodes=True
 bs=mat.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=(1,1,1,1);bs.inputs['Roughness'].default_value=.012 if key!='water' else .008;bs.inputs['Transmission Weight'].default_value=1;bs.inputs['IOR'].default_value=1.333 if key=='water' else 1.46
 mesh.materials.append(mat);o.cycles.is_caustics_caster=True
assert audit['body']['nonManifoldEdges']==0,audit
assert audit['water']['nonManifoldEdges']==0,audit
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=96;s.cycles.use_denoising=True;s.cycles.max_bounces=20;s.cycles.transmission_bounces=16
s.render.resolution_x=1280;s.render.resolution_y=720;s.render.resolution_percentage=100;s.render.use_border=False
# Same desktop framing convention as scene.js; source scene retains the hero transform.
s.camera.data.sensor_fit='VERTICAL';s.camera.data.sensor_height=24;s.camera.data.lens=12/math.tan(math.radians(35/2));s.camera.data.shift_x=-.19*1280/720;s.camera.data.dof.use_dof=False
s.render.filepath=str(OUT/'cycles-hero.png');s.render.image_settings.file_format='PNG'
(OUT/'geometry-audit.json').write_text(json.dumps(audit,indent=2))
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'pitcher-control.blend'));bpy.ops.render.render(write_still=True)
