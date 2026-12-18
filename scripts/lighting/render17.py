import bpy, json, math
from pathlib import Path
from mathutils import Matrix, Quaternion
ROOT=Path(__file__).resolve().parents[2]
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
bpy.ops.import_scene.gltf(filepath=str(ROOT/'review/physical/iteration17/source.glb'))
data=json.loads((ROOT/'review/physical/iteration17/source-camera.json').read_text())
scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=48
scene.cycles.use_denoising=True
scene.cycles.max_bounces=10
scene.cycles.transmission_bounces=8
scene.world.use_nodes=True
n=scene.world.node_tree.nodes
n.clear()
env=n.new('ShaderNodeTexEnvironment');env.image=bpy.data.images.load(str(ROOT/'assets/environment/studio_small_09_1k.hdr'))
bg=n.new('ShaderNodeBackground');bg.inputs['Strength'].default_value=.35
out=n.new('ShaderNodeOutputWorld')
scene.world.node_tree.links.new(env.outputs['Color'],bg.inputs['Color'])
scene.world.node_tree.links.new(bg.outputs[0],out.inputs[0])
convert=Matrix.Rotation(math.pi/2,4,'X')
for i,L in enumerate(data['lights']):
 light=bpy.data.lights.new('Softbox '+str(i),'AREA');light.shape='RECTANGLE';light.size=L['width'];light.size_y=L['height'];light.energy=(5 if L['position'][0]<-5 else L['intensity'])*L['width']*L['height']*math.pi;light.color=L['color']
 ob=bpy.data.objects.new(light.name,light);scene.collection.objects.link(ob)
 q=L['quaternion'];m=Quaternion((q[3],q[0],q[1],q[2])).to_matrix().to_4x4();m.translation=L['position'];ob.matrix_world=convert@m
camera=bpy.data.cameras.new('Hero');ob=bpy.data.objects.new('Hero',camera);scene.collection.objects.link(ob);scene.camera=ob
a=data['matrix'];ob.matrix_world=convert@Matrix([[a[col*4+row] for col in range(4)] for row in range(4)])
camera.sensor_fit='VERTICAL';camera.sensor_height=24;camera.lens=12/math.tan(math.radians(data['fov']/2))
camera.shift_x=data['view']['offsetX']/data['height']
scene.render.resolution_x=data['width'];scene.render.resolution_y=data['height'];scene.render.resolution_percentage=100
scene.view_settings.view_transform='AgX'
scene.render.image_settings.file_format='PNG';scene.render.filepath=str(ROOT/'review/physical/iteration17/cycles-hero.png')
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'review/physical/iteration17/hero-lighting.blend'))
bpy.ops.render.render(write_still=True)
