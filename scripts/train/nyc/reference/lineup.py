"""Make the gallery cover from five actual cab cars in the packed review scene."""
from pathlib import Path
import bpy
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

if not bpy.app.background:
    raise RuntimeError('Use a separate Blender background process')
scene = bpy.context.scene
scene.timeline_markers.clear()
line = ['R211T', 'R160', 'R142', 'R68', 'R62A']
positions = {code: (i-2)*4.2 for i,code in enumerate(line)}
studio = scene.collection.children['Review studio']
for group in scene.collection.children:
    if group == studio:
        continue
    group.hide_render = group.name not in positions
    if not group.hide_render:
        x = positions[group.name]
        for sub in group.children:
            car = next(obj for obj in sub.objects if obj.type == 'EMPTY')
            sub.hide_render = car['variant'] != 'cab'
            car.location.x = x
# Reuse the studio's floor, lamps and six rail sections for each pair of rails.
for obj in studio.objects:
    if obj.type == 'LIGHT':
        obj.hide_render = abs(obj.location.x)>15 or obj.location.z<4
    if obj.type == 'MESH' and obj.active_material.name in ('Web','Rail'):
        center = round(obj.location.x/8.35+.5)-.5
        obj.hide_render = not (-2.5 <= center <= 1.5)
        obj.location.x += (center+.5)*4.2-center*8.35

cam = bpy.data.objects.new('Fleet cover', bpy.data.cameras.new('Cover'))
scene.collection.objects.link(cam)
scene.camera = cam
cam.location = (-15,19,5.6)
cam.rotation_euler = (Vector((0,0,1.92))-cam.location).to_track_quat('-Z','Y').to_euler()
scene.render.resolution_x = 2400
scene.render.resolution_y = 940
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
cam.data.lens = 48
bpy.context.view_layer.update()
corners = [world_to_camera_view(scene,cam,Vector((x,y,z)))
           for x in (-9.92,9.92) for y in (-.8,0) for z in (0,3.72)]
left,right = min(p.x for p in corners),max(p.x for p in corners)
cam.data.lens *= .9/(right-left)
cam.data.shift_x = ((right+left)/2-.5)*cam.data.lens/48
scene.cycles.samples = 12
scene.cycles.max_bounces = 4
scene.cycles.use_denoising = True
scene.world.node_tree.nodes['Background'].inputs['Strength'].default_value = .36
scene.render.filepath = str(Path(__file__).resolve().parents[4]/'artifacts/NYC-Subway-Fleet.png')
bpy.ops.render.render(write_still=True)
