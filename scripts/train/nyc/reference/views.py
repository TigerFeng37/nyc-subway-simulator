"""Render the review cameras used by the gallery and the offline comparison."""
from pathlib import Path
import sys
import bpy

if not bpy.app.background:
    raise RuntimeError('Use a separate Blender background process')

out = Path(__file__).resolve().parents[4] / 'artifacts/nyc-renders'
out.mkdir(parents=True, exist_ok=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.render.resolution_percentage = 75
scene.render.image_settings.file_format = 'PNG'
scene.render.use_persistent_data = True
scene.cycles.samples = 8
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 4
selected = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
common = {'Exterior': 'exterior', 'Aisle': 'interior'}
details = {
    'R160': {'Seats': 'seat', 'Desk': 'desk', 'Vestibule': 'vestibule'},
    'R211T': {'Passage': 'gangway', 'Accessible': 'accessible'},
    'R211A': {'Perches': 'perches'},
    'R211S': {'Ledge': 'ledge'},
    'R142': {'Bulkhead': 'bulkhead'},
}
cameras = []
for marker in scene.timeline_markers:
    _, code, _, label = marker.name.split()
    if selected and code not in selected:
        continue
    view = common.get(label) or details.get(code, {}).get(label)
    if view:
        cameras.append((label in common, marker.frame, marker.camera, f'{code}-{view}.png'))
if not selected:
    assert len(cameras) == 40

for _, frame, camera, filename in sorted(cameras):
    scene.frame_set(frame)
    scene.camera = camera
    scene.render.filepath = str(out / filename)
    bpy.ops.render.render(write_still=True)
