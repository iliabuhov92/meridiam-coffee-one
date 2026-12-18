import bpy,json
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2];OUT=ROOT/'review/control-21'
bpy.ops.wm.open_mainfile(filepath=str(OUT/'product-final.blend'))
s=bpy.context.scene
bpy.data.objects['Meridiam actual typeface'].data.offset=.022
p=bpy.data.materials['Graphite laser marking'].node_tree.nodes.get('Principled BSDF')
p.inputs['Base Color'].default_value=(.001,.0015,.002,1);p.inputs['Roughness'].default_value=1;p.inputs['Specular IOR Level'].default_value=0
# Powder coating grain should survive a full-size product photograph.
for name in ['Material_0','Material_4']:
 for n in bpy.data.materials[name].node_tree.nodes:
  if n.type=='TEX_NOISE':n.inputs['Scale'].default_value=1100
s.cycles.samples=128;s.cycles.adaptive_threshold=.015;s.cycles.adaptive_min_samples=16
s.render.use_border=False;s.render.use_crop_to_border=False
old=OUT/'product-final.png'
if old.exists() and not (OUT/'product-256-before-marking.png').exists():old.rename(OUT/'product-256-before-marking.png')
s.render.filepath=str(OUT/'product-final.png')
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'product-final.blend'))
bpy.ops.render.render(write_still=True)
s.render.use_border=True;s.render.use_crop_to_border=True;s.render.border_min_x=.49;s.render.border_max_x=.98;s.render.border_min_y=.11;s.render.border_max_y=.8
s.render.filepath=str(OUT/'product-detail.png');bpy.ops.render.render(write_still=True)
p=OUT/'render-settings.json';r=json.loads(p.read_text());r.update({'samplesMax':128,'adaptiveThreshold':.015,'adaptiveMinimumSamples':16,'prior256SampleRender':'product-256-before-marking.png'});p.write_text(json.dumps(r,indent=2))
