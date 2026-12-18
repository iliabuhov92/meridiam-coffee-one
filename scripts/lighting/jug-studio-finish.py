import bpy,math,bmesh,json
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2];OUT=ROOT/'review/jug-2026-12-09'
bpy.ops.wm.open_mainfile(filepath=str(OUT/'pitcher-studio.blend'))
s=bpy.context.scene;body=bpy.data.objects['scene_mesh_0339'];bpy.context.view_layer.objects.active=body
bpy.data.objects['Broad left softbox'].data.energy=3.5;bpy.data.objects['Rear softbox'].data.energy=2
s.world.node_tree.nodes['Background'].inputs[1].default_value=.55
s.render.filepath=str(OUT/'studio-final.png');bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'pitcher-studio-final.blend'));bpy.ops.render.render(write_still=True)
