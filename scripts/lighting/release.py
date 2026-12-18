import bpy,json
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2];OUT=ROOT/'review/release';OUT.mkdir(exist_ok=True)
bpy.ops.wm.open_mainfile(filepath=str(ROOT/'review/control-21/product-final.blend'))
images={}
for kind in ['diffuse','normal','roughness']:
 im=bpy.data.images.load(str(ROOT/f'assets/materials/wood-detail-{kind}.jpg'),check_existing=True)
 if kind!='diffuse':im.colorspace_settings.name='Non-Color'
 im.pack();images[kind]=im
changed=[]
for mat in bpy.data.materials:
 if not mat.use_nodes:continue
 nodes=mat.node_tree.nodes;links=mat.node_tree.links
 sources=[n for n in nodes if n.type=='TEX_IMAGE' and n.image and ('walnut' in n.image.name.lower() or n.image.name=='Image_21')]
 if not sources:continue
 p=next((n for n in nodes if n.type=='BSDF_PRINCIPLED'),None)
 if not p:continue
 source=sources[0];source.image=images['diffuse']
 for name in ['Base Color','Normal','Roughness']:
  for l in list(p.inputs[name].links):links.remove(l)
 tint=nodes.new('ShaderNodeMixRGB');tint.blend_type='MULTIPLY';tint.inputs[0].default_value=1;tint.inputs[2].default_value=(.644,.558,.445,1);links.new(source.outputs['Color'],tint.inputs[1]);links.new(tint.outputs[0],p.inputs['Base Color'])
 for kind in ['normal','roughness']:
  n=nodes.new('ShaderNodeTexImage');n.image=images[kind];n.extension=source.extension
  if source.inputs['Vector'].is_linked:links.new(source.inputs['Vector'].links[0].from_socket,n.inputs['Vector'])
  if kind=='normal':
   normal=nodes.new('ShaderNodeNormalMap');normal.inputs['Strength'].default_value=.35;links.new(n.outputs['Color'],normal.inputs['Color']);links.new(normal.outputs[0],p.inputs['Normal'])
  else:
   mul=nodes.new('ShaderNodeMath');mul.operation='MULTIPLY';mul.inputs[1].default_value=.75;links.new(n.outputs['Color'],mul.inputs[0]);links.new(mul.outputs[0],p.inputs['Roughness'])
 changed.append(mat.name)
s=bpy.context.scene;s.render.resolution_x=1920;s.render.resolution_y=1200;s.render.resolution_percentage=50;s.render.use_border=False;s.render.use_crop_to_border=False;s.cycles.samples=64;s.cycles.adaptive_threshold=.025;s.cycles.adaptive_min_samples=16
s.render.filepath=str(OUT/'scene-preview.png');bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'scene.blend'));(OUT/'wood-materials.json').write_text(json.dumps(changed));bpy.ops.render.render(write_still=True)
