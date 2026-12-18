import bpy
from pathlib import Path
root=Path(__file__).resolve().parents[3]
bpy.ops.wm.open_mainfile(filepath=str(root/'meridiam-restaurant/blender/m07/photoreal/assets/pachira/pachira_aquatica_01_1k.blend'))
bpy.ops.object.select_all(action='DESELECT')
for o in bpy.data.objects:
 if o.name in ['pachira_aquatica_01_bark_c','pachira_aquatica_01_leaves_c']:o.select_set(True)
for im in bpy.data.images:
 if im.size[0]>512:im.scale(512,512)
print('SELECTED',[(o.name,list(o.dimensions)) for o in bpy.context.selected_objects],flush=True)
bpy.ops.export_scene.gltf(filepath=str(root/'meridiam-coffee-one/assets/models/pachira.glb'),use_selection=True,export_format='GLB',export_image_format='WEBP',export_image_quality=80)
