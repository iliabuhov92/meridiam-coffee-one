import bpy,json,math,bmesh
from pathlib import Path
from mathutils import Matrix,Quaternion
ROOT=Path(__file__).resolve().parents[2];OUT=ROOT/'review/detail-blocks/scene-16'
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(OUT/'source.glb'))
data=json.loads((OUT/'camera.json').read_text());s=bpy.context.scene
s.render.engine='CYCLES';s.cycles.device='CPU';s.render.threads_mode='FIXED';s.render.threads=6
s.cycles.samples=64;s.cycles.use_denoising=True;s.cycles.adaptive_threshold=.025
s.cycles.max_bounces=16;s.cycles.transmission_bounces=12;s.cycles.transparent_max_bounces=12
s.world=bpy.data.worlds.new('Studio and kitchen');s.world.use_nodes=True
n=s.world.node_tree.nodes;n.clear();env=n.new('ShaderNodeTexEnvironment');env.image=bpy.data.images.load(str(ROOT/'assets/environment/studio_small_09_1k.hdr'))
bg=n.new('ShaderNodeBackground');bg.inputs['Strength'].default_value=.35;out=n.new('ShaderNodeOutputWorld')
s.world.node_tree.links.new(env.outputs['Color'],bg.inputs['Color']);s.world.node_tree.links.new(bg.outputs[0],out.inputs[0])
convert=Matrix.Rotation(math.pi/2,4,'X')
for i,L in enumerate(data['lights']):
 light=bpy.data.lights.new('Softbox '+str(i),'AREA');light.shape='RECTANGLE';light.size=L['width'];light.size_y=L['height'];light.energy=L['intensity']*L['width']*L['height']*math.pi;light.color=L['color']
 ob=bpy.data.objects.new(light.name,light);s.collection.objects.link(ob);q=L['quaternion'];m=Quaternion((q[3],q[0],q[1],q[2])).to_matrix().to_4x4();m.translation=L['position'];ob.matrix_world=convert@m
camera=bpy.data.cameras.new('Hero');ob=bpy.data.objects.new('Hero',camera);s.collection.objects.link(ob);s.camera=ob
m=data['matrix'];ob.matrix_world=convert@Matrix([[m[col*4+row] for col in range(4)] for row in range(4)])
camera.sensor_fit='VERTICAL';camera.sensor_height=24;camera.lens=12/math.tan(math.radians(data['fov']/2));camera.clip_start=.02;camera.clip_end=100
camera.shift_x=data['view']['offsetX']/data['height'];camera.shift_y=data['view']['offsetY']/data['height']
s.render.resolution_x=data['width'];s.render.resolution_y=data['height'];s.render.resolution_percentage=100
s.view_settings.view_transform='AgX';s.render.image_settings.file_format='PNG';s.render.image_settings.color_depth='8';s.render.filepath=str(OUT/'cycles-hero.png')
# Keep the teaching cutaway editable, but excluded from the closed-body hero render.
internal=bpy.data.objects.get('pump')
if internal:
 parent=internal.parent
 collection=bpy.data.collections.new('Internal mechanisms — cutaway');s.collection.children.link(collection)
 for obj in [parent,*parent.children_recursive]:
  for old in list(obj.users_collection):old.objects.unlink(obj)
  collection.objects.link(obj)
 collection.hide_render=True;collection.hide_viewport=True
water=bpy.data.objects.get('Water volume')
if water:
 bm=bmesh.new();bm.from_mesh(water.data);bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.000001);bmesh.ops.dissolve_degenerate(bm,edges=list(bm.edges),dist=.000001);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(water.data);bm.free();water.data.update()
audit={'objects':len(s.objects),'meshes':sum(o.type=='MESH' for o in s.objects),'materials':len(bpy.data.materials),'parts':{}}
for name in ['Carafe glass','Water volume','cup','tamper','fascia','portafilter','pump','heater','valve','tank']:
 o=bpy.data.objects.get(name)
 if o is None:audit['parts'][name]={'present':False};continue
 result={'present':True,'dimensions':list(o.dimensions),'type':o.type}
 if o.type=='MESH':
  bm=bmesh.new();bm.from_mesh(o.data);result.update(vertices=len(bm.verts),faces=len(bm.faces),nonManifoldEdges=sum(not e.is_manifold for e in bm.edges));bm.free()
 audit['parts'][name]=result
(OUT/'scene-audit.json').write_text(json.dumps(audit,ensure_ascii=False,indent=2))
bpy.ops.file.pack_all();bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'coffee-one-details.blend'))
bpy.ops.render.render(write_still=True)
