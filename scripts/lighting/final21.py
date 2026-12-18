import bpy,json,bmesh
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2];OUT=ROOT/'review/control-21'
bpy.ops.wm.open_mainfile(filepath=str(OUT/'product.blend'))
s=bpy.context.scene
label=bpy.data.objects['Meridiam actual typeface'];label.data.offset=.003
s.render.resolution_percentage=100;s.render.resolution_x=1920;s.render.resolution_y=1200
s.cycles.samples=256;s.cycles.use_adaptive_sampling=True;s.cycles.adaptive_threshold=.007;s.cycles.adaptive_min_samples=32
s.cycles.use_denoising=True;s.cycles.denoising_prefilter='ACCURATE'
s.render.image_settings.color_depth='16';s.render.filepath=str(OUT/'product-final.png')
bpy.ops.file.pack_all()
water=bpy.data.objects['scene_mesh_0341'];bm=bmesh.new();bm.from_mesh(water.data)
nonmanifold=sum(not e.is_manifold for e in bm.edges);bm.free();assert nonmanifold==0
report={'resolution':[1920,1200],'samplesMax':256,'waterNonManifoldEdges':nonmanifold,'font':label.data.font.name,'cameraLens':s.camera.data.lens,'cameraShift':s.camera.data.shift_x,'sunLights':[o.name for o in s.objects if o.type=='LIGHT' and o.data.type=='SUN'],'productionSceneUpdated':False}
(OUT/'render-settings.json').write_text(json.dumps(report,indent=2))
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'product-final.blend'))
bpy.ops.render.render(write_still=True)
# A second view crops the same rendered camera for inspection; no altered perspective.
s.render.use_border=True;s.render.use_crop_to_border=True;s.render.border_min_x=.49;s.render.border_max_x=.98;s.render.border_min_y=.11;s.render.border_max_y=.8
s.render.filepath=str(OUT/'product-detail.png');s.cycles.samples=128
bpy.ops.render.render(write_still=True)
