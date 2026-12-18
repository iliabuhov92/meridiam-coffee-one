import bpy
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2];OUT=ROOT/'review/release'
bpy.ops.wm.open_mainfile(filepath=str(OUT/'scene.blend'))
s=bpy.context.scene;s.render.resolution_percentage=100;s.cycles.samples=128;s.cycles.adaptive_threshold=.015;s.render.image_settings.color_depth='8';s.render.filepath=str(OUT/'scene.png')
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'scene.blend'));bpy.ops.render.render(write_still=True)
