"""Render the existing review scene in side elevation. The .blend stays unchanged."""
from pathlib import Path
import sys
import warnings
import bpy
from mathutils import Vector

if not bpy.app.background:
    raise RuntimeError('Use a separate Blender background process')
root=Path(__file__).resolve().parents[4]
out=root/'artifacts/fleet-reference/elevations'
out.mkdir(exist_ok=True,parents=True)
scene=bpy.context.scene
scene.timeline_markers.clear()
cars=[c for c in scene.collection.children if c.name.startswith('R') and c.name[1:2].isdigit()]
assert len(cars)==16, [g.name for g in cars]
for group in scene.collection.children:
    group.hide_render=True
cam=bpy.data.objects.new('Elevation',bpy.data.cameras.new('Elevation'))
scene.collection.objects.link(cam)
scene.camera=cam
cam.data.type='ORTHO'
scene.render.resolution_x=2400
scene.render.resolution_percentage=100
scene.render.film_transparent=True
scene.render.image_settings.file_format='PNG'
scene.render.image_settings.color_mode='RGBA'
# Blender saves the note as PNG metadata even when the visible stamp is off.
# Use the imported GLB's hash, since the GLB on disk may have changed since import.
scene.render.use_stamp=False
scene.render.use_stamp_note=True
scene.render.engine='CYCLES'
scene.cycles.samples=6
scene.cycles.use_denoising=True
scene.cycles.max_bounces=3
scene.cycles.transparent_max_bounces=5
scene.view_settings.exposure=.25
bg=scene.world.node_tree.nodes['Background']
bg.inputs['Strength'].default_value=.43
bg.inputs['Color'].default_value=(.72,.81,.94,1)
def area(w,h,power):
    data=bpy.data.lights.new('Softbox','AREA')
    data.shape='RECTANGLE'
    data.energy=power
    data.size=w
    data.size_y=h
    light=bpy.data.objects.new('Softbox',data)
    scene.collection.objects.link(light)
    return light
key=area(34,6,2700)
strip=area(32,2,960)
top=area(28,3,1550)
def point(obj,pos,aim):
    obj.location=pos
    obj.rotation_euler=(Vector(aim)-obj.location).to_track_quat('-Z','Y').to_euler()
selected=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
for group in sorted(cars,key=lambda c:c.name):
    code=group.name
    if selected and code not in selected:
        continue
    group.hide_render=False
    side=1 if code in ['R62','R62A','R68','R68A','R46','R142','R142A','R188'] else -1
    for sub in group.children:
        sub.hide_render=True
    for sub in group.children:
        anchor=next(o for o in sub.objects if o.type=='EMPTY')
        kind=anchor['variant']
        path=out/f'{code}-{kind}.png'
        if not selected and path.exists():
            continue
        digest=anchor.get('glb_sha256')
        if not digest:
            warnings.warn('Review scene lacks GLB hashes. Rebuild the fleet and review scenes for traceable elevations.')
        scene.render.stamp_note_text='glb_sha256='+digest if digest else ''
        sub.hide_render=False
        x,y,_=anchor.location
        aim=(x,y,1.86)
        point(cam,(x+side*28,y,1.86),aim)
        point(key,(x+side*4.8,y,6.1),aim)
        point(strip,(x+side*6.5,y,1.4),aim)
        point(top,(x-side*1.5,y,6.8),aim)
        cam.data.ortho_scale=anchor['length']
        scene.render.resolution_y=round(2400*3.86/anchor['length'])
        scene.render.filepath=str(path)
        bpy.ops.render.render(write_still=True)
        sub.hide_render=True
    group.hide_render=True
