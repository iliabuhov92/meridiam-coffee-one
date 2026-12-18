import bpy
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
bpy.ops.wm.open_mainfile(filepath=str(ROOT/'review/control-21/product.blend'))
s=bpy.context.scene;s.render.resolution_percentage=100;s.cycles.samples=160
s.render.use_border=True;s.render.use_crop_to_border=True
s.render.border_min_x=.49;s.render.border_max_x=.98;s.render.border_min_y=.11;s.render.border_max_y=.8
s.render.filepath=str(ROOT/'review/control-21/machine-detail.png')
bpy.ops.render.render(write_still=True)
