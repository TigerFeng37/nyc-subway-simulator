"""Bake directional irradiance from the GLB ceiling lights with Cycles 5.3.

blender --background --factory-startup --python-exit-code 1 \
    --python scripts/train/nyc/bake_saloon.py -- R211A R62A

Run after generating the car GLBs. Omit the series to rebuild every pack.
Use --device METAL after the separator to use a compatible GPU.

A pack starts with SLI1 and four unsigned bytes (nx, ny, nz, channels),
then the cab followed by the coach. Each stores sqrt(irradiance / 4) as
RGB8 in [z, y, face, x, channel] order. Face order is -X,+X,-Y,+Y,-Z,+Z
in the car's glTF frame.
"""
import argparse
from pathlib import Path
import sys
import time

import bpy
import numpy as np

if not bpy.app.background:
    raise RuntimeError('Use Blender in background mode')
sys.path.insert(0, str(Path(__file__).resolve().parent))
from generate import FLEET, OUT, spec
from mesh import LIGHTING
from blender_render import device


GRID = (13, 11, 80)


def probes(f, size):
    """One tiny receiver per texel. glTF (x,y,z) maps to Blender (x,-z,y)."""
    nx, ny, nz = size
    width, height = 6*nx, ny*nz
    # Match the insets and face order in saloon-irradiance.ts.
    z, y, direction, x = np.meshgrid(
        np.linspace(f.start+.16, f.end-.16, nz),
        np.linspace(f.F+.11, f.F+1.91, ny),
        np.arange(6), np.linspace(.22-f.x, f.x-.22, nx), indexing='ij')
    center = np.stack((x, -z, y), axis=-1).reshape((-1, 3))
    axes = np.array([[-1,0,0], [1,0,0], [0,0,-1], [0,0,1], [0,1,0], [0,-1,0]])
    u = np.eye(3)[np.argmin(np.abs(axes), axis=1)]
    v = np.cross(axes, u)
    template = np.stack((-u-v, u-v, v), axis=1)
    xyz = center[:, None, :]+.001*template[direction.ravel()]
    mesh = bpy.data.meshes.new('Diffuse receivers')
    triangles = np.arange(width*height*3).reshape((-1, 3))
    mesh.from_pydata(xyz.reshape((-1, 3)).tolist(), [], triangles.tolist())
    # The centre of each texel lies strictly inside its triangle.
    pixel = np.indices((height, width))[::-1].reshape(2, -1).T
    uv = (pixel[:, None, :]+np.array([[.04,.04], [.96,.04], [.5,.96]]))/(width, height)
    mesh.uv_layers.new().uv.foreach_set('vector', uv.astype(np.float32).ravel())
    mesh.update()
    receiver = bpy.data.objects.new('Saloon grid', mesh)
    bpy.context.scene.collection.objects.link(receiver)
    receiver.visible_diffuse = receiver.visible_glossy = False
    receiver.visible_transmission = receiver.visible_shadow = False
    material = bpy.data.materials.new('White card')
    if material.node_tree is None:
        material.use_nodes = True
    image = bpy.data.images.new('Irradiance', width, height, float_buffer=True)
    image.colorspace_settings.name = 'Non-Color'
    target = material.node_tree.nodes.new('ShaderNodeTexImage')
    target.image = image
    material.node_tree.nodes.active = target
    mesh.materials.append(material)
    bpy.ops.object.select_all(action='DESELECT')
    receiver.select_set(True)
    bpy.context.view_layer.objects.active = receiver
    return image


def bake(f, samples, size, passes, backend='CPU'):
    name = f.code+('-cab' if f.cab else '-coach')
    start = time.monotonic()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(OUT/(name+'.glb')), merge_vertices=False)
    scene = bpy.context.scene
    scene.world = None
    scene.render.engine = 'CYCLES'
    device(scene, backend)
    scene.cycles.samples = samples
    scene.cycles.use_adaptive_sampling = False
    scene.cycles.use_denoising = False
    scene.cycles.seed = 803
    scene.cycles.max_bounces = 5
    scene.cycles.diffuse_bounces = 4
    scene.cycles.glossy_bounces = 3
    scene.cycles.sample_clamp_indirect = 4
    scene.render.bake.margin = 0
    if 'light' not in bpy.data.materials:
        raise ValueError(f'{name} has no light emitters')
    image = probes(f, size)
    # Exclude the receiver colour so the runtime material supplies its
    # own albedo. The indirect pass keeps the colour of surfaces hit en route.
    result = bpy.ops.object.bake(type='DIFFUSE', pass_filter=passes, margin=0)
    if 'FINISHED' not in result:
        raise RuntimeError(f'Bake failed for {name}')
    nx, ny, nz = size
    data = np.empty((nz, ny, 6, nx, 4), dtype=np.float32)
    image.pixels.foreach_get(data.ravel())
    rgb = data[..., :3]
    print(name, round(time.monotonic()-start, 1), 's', np.percentile(rgb, [0,5,50,95,100]),
          'directions', np.mean(rgb, axis=(0,1,3,4)), flush=True)
    if not np.isfinite(rgb).all() or np.median(rgb)<=0:
        raise ValueError(f'Invalid irradiance for {name}')
    return rgb


def encode(rgb, profile):
    # Filter in metres along the train, then vertically and across. Never
    # average the last probe of one row with the first probe of another.
    for axis in (1, 2, 4):
        pad = [(0, 0)]*rgb.ndim
        pad[axis] = (2, 2)
        line = np.pad(rgb, pad, mode='reflect')
        taps = np.lib.stride_tricks.sliding_window_view(line, 5, axis=axis)
        rgb = taps @ (np.array([1,4,6,4,1], dtype=np.float32)/16)
    # Soften transitions between the six cosine lobes at curved corners.
    rgb = .82*rgb+.18*rgb.mean(axis=3, keepdims=True)
    # Match the simulator's existing exposure at the inside of a wall.
    # Compress the brighter samples toward the lamps, preserving their hue.
    luma = np.array([.2126,.7152,.0722])
    lum = rgb @ luma
    wall = np.median([lum[:, :, 2:9, 0, -1], lum[:, :, 2:9, 1, 0]])
    if not np.isfinite(wall) or wall<=0:
        raise ValueError('No interior wall light for exposure calibration')
    target = profile['bounce']*(profile['tint'] @ luma)
    rgb *= (2*target/(wall+lum))[..., None]
    return np.rint(255*np.sqrt(np.clip(rgb/4, 0, 1))).astype('u1').tobytes()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('series', nargs='*')
    parser.add_argument('--samples', type=int, default=128)
    parser.add_argument('--device', default='CPU', help='Cycles backend, e.g. METAL')
    parser.add_argument('--out', type=Path, default=OUT/'lighting')
    args = parser.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
    if args.samples<1 or set(args.series)-FLEET.keys():
        parser.error('Specify a positive sample count and valid train series')
    args.out.mkdir(parents=True, exist_ok=True)
    for code in args.series or FLEET:
        rgb = np.stack([bake(spec(code, cab), args.samples, GRID, {'DIRECT','INDIRECT'}, args.device)
                        for cab in (True, False)])
        data = b'SLI1'+bytes((*GRID, 3))+encode(rgb, LIGHTING[code])
        temp = args.out/(code+'.bin.tmp')
        temp.write_bytes(data)
        temp.replace(args.out/(code+'.bin'))


if __name__ == '__main__':
    main()
