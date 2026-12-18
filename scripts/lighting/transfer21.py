"""Record scene parameters for a later browser transfer; do not change the site."""
import bpy,json,math
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2];OUT=ROOT/'review/control-21'
bpy.ops.wm.open_mainfile(filepath=str(OUT/'product-final.blend'))
def three(v):return [v.x/.15,v.z/.15,-v.y/.15]
lights=[]
for o in bpy.context.scene.objects:
 if o.type!='LIGHT':continue
 d=o.data;entry={'name':o.name,'type':d.type,'positionThreeUnits':three(o.matrix_world.translation),'colorLinear':list(d.color),'energyCycles':d.energy}
 if d.type=='AREA':entry.update({'widthThreeUnits':d.size/.15,'heightThreeUnits':d.size_y/.15,'radianceEquivalent':d.energy/(math.pi*d.size*d.size_y)})
 lights.append(entry)
materials={}
for role,name in {'facade':'Material_8','rearPlate':'Material_9','leftShell':'Material_0','rightShell':'Material_4'}.items():
 m=bpy.data.materials[name];p=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
 ranges=[{'min':n.inputs['To Min'].default_value,'max':n.inputs['To Max'].default_value} for n in m.node_tree.nodes if n.type=='MAP_RANGE']
 materials[role]={'baseColorLinear':list(p.inputs['Base Color'].default_value),'baseColorIsLinked':p.inputs['Base Color'].is_linked,'metalness':p.inputs['Metallic'].default_value,'coat':p.inputs['Coat Weight'].default_value,'roughnessRanges':ranges,'anisotropy':p.inputs['Anisotropic'].default_value}
(OUT/'browser-transfer.json').write_text(json.dumps({'status':'parameters only; browser appearance must be verified separately','sceneMetresPerThreeUnit':.15,'lights':lights,'materials':materials,'geometry':{'returnTube':{'start':[.55,2.12,.7],'end':[.55,2.26,.7],'radius':.028},'waterProfileFile':'scripts/lighting/refine21.py'},'notes':['Cycles and WebGL light units/tone mapping are not guaranteed identical.','Bake or reproduce procedural roughness/normal maps; do not substitute the hero PNG.','Keep actual Meridiam font loaded before drawing labels.']},indent=2))
