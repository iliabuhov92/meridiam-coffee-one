"""Author a portafilter shot in Blender and export its evaluated Bezier channels.

Run with Blender -b --python scripts/animation/install-shot.py.
The existing master is read, never overwritten. No video enters the website.
"""
import bpy, json, math, sys
from pathlib import Path
from mathutils import Vector

ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/'review/install-episode'; OUT.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.open_mainfile(filepath=str(ROOT/'review/detail-blocks/scene-16/coffee-one-details.blend'))
s=bpy.context.scene
FPS=30; DURATION=7.6; END=1+round(FPS*DURATION)
s.render.fps=FPS; s.frame_start=1; s.frame_end=END
root=bpy.data.objects['root']; prop=bpy.data.objects['portafilter']
prop.animation_data_clear(); prop.rotation_mode='XYZ'
# Source is Y-up (website). Imported Blender scene uses Z-up.
def b(v): return (v[0],-v[2],v[1])
def web(v): return [v[0],v[2],-v[1]]
def world(v): return (v[0]*1.12,v[1]*.94,v[2])
def add(a,c): return tuple(x+y for x,y in zip(a,c))

# One continuous pickup/transit, deliberate alignment, axial seating, then lock.
# The through tangents keep the transit moving; docking/lock keys have horizontal handles.
path=[
 (0,[-1.7,.22,.85],0,False),
 (.035,[-1.7,.22,.85],0,False),
 (.20,[-1.66,1.12,1.30],-.36,True),
 (.43,[-.42,1.40,1.28],-.48,True),
 (.55,[0,1.40,1.18],-.48,True),
 (.66,[0,1.40,.61],-.48,False),
 (.70,[0,1.40,.61],-.48,False),
 (.81,[0,1.764,.61],-.48,False),
 (.84,[0,1.764,.61],-.48,False),
 (.955,[0,1.77,.61],0,False),
 (1,[0,1.77,.61],0,False),
]
camera_keys=[
 (0,[-.82,.96,.93],[3.3,2.05,4.9]),
 (.20,[-.72,1.15,1.0],[3.15,1.85,4.65]),
 (.56,[-.16,1.55,.83],[2.65,1.12,4.05]),
 (.83,[-.06,1.77,.76],[2.25,.73,3.65]),
 (1,[-.06,1.77,.76],[2.25,.73,3.65]),
]
def empty(name):
 o=bpy.data.objects.new(name,None);s.collection.objects.link(o);return o
rig=empty('Install camera position');target=empty('Install camera target')
mobile_rig=empty('Install portrait camera position');mobile_target=empty('Install portrait camera target')
camera=bpy.data.objects.new('Installation shot',bpy.data.cameras.new('Installation lens'))
s.collection.objects.link(camera);camera.parent=rig;camera.location=(0,0,0)
constraint=camera.constraints.new('TRACK_TO');constraint.target=target;constraint.track_axis='TRACK_NEGATIVE_Z';constraint.up_axis='UP_Y'
camera.data.sensor_fit='VERTICAL';camera.data.sensor_height=24;camera.data.lens=12/math.tan(math.radians(35)/2)
camera.data.clip_start=.02;camera.data.clip_end=100
# Match the website's room for editorial copy at the left.
camera.data.shift_x=-1280*.19/720
s.camera=camera
portrait=bpy.data.objects.new('Installation portrait',bpy.data.cameras.new('Installation portrait lens'))
s.collection.objects.link(portrait);portrait.parent=mobile_rig;portrait.location=(0,0,0)
portrait_track=portrait.constraints.new('TRACK_TO');portrait_track.target=mobile_target;portrait_track.track_axis='TRACK_NEGATIVE_Z';portrait_track.up_axis='UP_Y'
portrait.data.sensor_fit='VERTICAL';portrait.data.sensor_height=24;portrait.data.lens=12/math.tan(math.radians(39)/2)
portrait.data.shift_y=-.21;portrait.data.clip_start=.02;portrait.data.clip_end=100

def curves(obj):
 action=obj.animation_data.action
 return [fc for layer in action.layers for strip in layer.strips for bag in strip.channelbags for fc in bag.fcurves]

def key_channel(obj, data_path, keys):
 for t,values,through in keys:
  setattr(obj,data_path,values);obj.keyframe_insert(data_path=data_path,frame=1+t*(END-1),group='Installation')
 for fc in [f for f in curves(obj) if f.data_path==data_path]:
  points=fc.keyframe_points
  for i,kp in enumerate(points):
   kp.interpolation='BEZIER';kp.handle_left_type=kp.handle_right_type='FREE'
   slope=0
   if keys[i][2] and 0<i<len(points)-1:
    before,after=points[i-1],points[i+1]
    left=(kp.co.y-before.co.y)/(kp.co.x-before.co.x)
    right=(after.co.y-kp.co.y)/(after.co.x-kp.co.x)
    if left*right>0:slope=math.copysign(min(abs(left),abs(right),abs((after.co.y-before.co.y)/(after.co.x-before.co.x)))*.85,left)
   dl=(kp.co.x-points[i-1].co.x)/3 if i else 1
   dr=(points[i+1].co.x-kp.co.x)/3 if i<len(points)-1 else 1
   kp.handle_left=(kp.co.x-dl,kp.co.y-slope*dl)
   kp.handle_right=(kp.co.x+dr,kp.co.y+slope*dr)
  fc.update()

key_channel(prop,'location',[(t,b(v),through) for t,v,r,through in path])
key_channel(prop,'rotation_euler',[(t,(0,0,r),through) for t,v,r,through in path])
key_channel(rig,'location',[(t,b(add(world(v),offset)),0<i<len(camera_keys)-2) for i,(t,v,offset) in enumerate(camera_keys)])
key_channel(target,'location',[(t,b(world(v)),0<i<len(camera_keys)-2) for i,(t,v,offset) in enumerate(camera_keys)])
portrait_keys=[
 (0,[-1.60,.84,1.13],[5.28,3.28,7.84]),
 (.20,[-1.42,1.15,1.15],[5.04,2.96,7.44]),
 (.56,[-.34,1.55,.90],[3.975,1.68,6.075]),
 (.83,[-.06,1.77,.76],[3.4875,1.1315,5.6575]),
 (1,[-.06,1.77,.76],[3.4875,1.1315,5.6575]),
]
key_channel(mobile_rig,'location',[(t,b(add(world(v),offset)),0<i<len(portrait_keys)-2) for i,(t,v,offset) in enumerate(portrait_keys)])
key_channel(mobile_target,'location',[(t,b(world(v)),0<i<len(portrait_keys)-2) for i,(t,v,offset) in enumerate(portrait_keys)])

# A restrained bounce makes the underside/locking ears readable in this shot.
light=bpy.data.lights.new('Installation bounce','AREA');light.shape='RECTANGLE';light.size=1.5;light.size_y=1.0;light.energy=16
light.color=(.86,.92,1)
light_ob=bpy.data.objects.new(light.name,light);s.collection.objects.link(light_ob)
light_ob.location=b((-1.5,1.6,3.2));light_ob.rotation_euler=(Vector(b((0,1.75,.61)))-light_ob.location).to_track_quat('-Z','Y').to_euler()

# Preparation state: no cup beneath the group yet, tamped coffee stays in its basket.
cup=bpy.data.objects.get('cup')
if cup:cup.location=b((1.85,.02,1.1))
for ob in prop.children:
 if ob.type=='MESH' and 'coffee' in ' '.join(m.name.lower() for m in ob.data.materials if m): ob.hide_render=False

def channel(obj,path,index,sign=1):
 fc=next(f for f in curves(obj) if f.data_path==path and f.array_index==index)
 return [[round((kp.co.x-1)/(END-1),9),round(sign*kp.co.y,9),round(sign*kp.handle_left.y,9),round(sign*kp.handle_right.y,9)] for kp in fc.keyframe_points]
def xyz(obj):return [channel(obj,'location',0),channel(obj,'location',2),channel(obj,'location',1,-1)]
clip={'duration':DURATION,'fps':FPS,'source':'review/install-episode/installation.blend','position':xyz(prop),'yaw':channel(prop,'rotation_euler',2),'cameraPosition':xyz(rig),'cameraTarget':xyz(target),'portraitPosition':xyz(mobile_rig),'portraitTarget':xyz(mobile_target),'cues':{'seat':.81,'turn':.84,'lock':.955},'fov':35}
payload=json.dumps(clip,separators=(',',':'),ensure_ascii=False)
(ROOT/'assets/animation/install-shot.json').write_text(payload)
(ROOT/'src/install-shot-data.js').write_text('// Generated by Blender: scripts/animation/install-shot.py. Do not hand-edit.\nexport default '+payload+';\n')
# Independent dense evaluation is retained for parity tests, not shipped to the browser.
parity=[]
for i in range(501):
 p=i/500;frame=1+p*(END-1);s.frame_set(math.floor(frame),subframe=frame%1)
 parity.append({'p':p,'position':web(prop.location),'yaw':prop.rotation_euler.z,'cameraPosition':web(rig.location),'cameraTarget':web(target.location),'portraitPosition':web(mobile_rig.location),'portraitTarget':web(mobile_target.location)})
(OUT/'blender-evaluation.json').write_text(json.dumps(parity,separators=(',',':')))
s.frame_set(1);s.render.resolution_x=1280;s.render.resolution_y=720;s.render.resolution_percentage=100
s.render.engine='CYCLES';s.cycles.samples=32;s.cycles.use_denoising=True;s.render.threads_mode='FIXED';s.render.threads=6
s.render.image_settings.file_format='PNG'
for marker in list(s.timeline_markers):s.timeline_markers.remove(marker)
for title,p in [('Подъём',.20),('Подвод',.55),('Совмещение',.70),('Посадка',.81),('Фиксация',.955)]:s.timeline_markers.new(title,frame=round(1+p*(END-1)))
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'installation.blend'))
print('SHOT_EXPORTED '+json.dumps({'duration':DURATION,'bytes':len(payload),'frames':END,'file':str(OUT/'installation.blend')}))
if '--render-check' in sys.argv:
 for label,p in [('pickup',.20),('align',.70),('locked',1)]:
  s.frame_set(round(1+p*(END-1)));s.render.resolution_percentage=60
  s.render.filepath=str(OUT/(label+'.png'));bpy.ops.render.render(write_still=True)
if '--render-portrait' in sys.argv:
 s.camera=portrait;s.render.resolution_x=390;s.render.resolution_y=844;s.render.resolution_percentage=100
 s.frame_set(round(1+.2*(END-1)));s.render.filepath=str(OUT/'portrait-pickup.png');bpy.ops.render.render(write_still=True)
