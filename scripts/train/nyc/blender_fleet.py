"""Optional Blender 5.3 import check and editable collection of the exported cars.

Run from the project root with Blender -b --factory-startup --python-exit-code 1
--python scripts/train/nyc/blender_fleet.py. Set TRAIN_MODELS to override
the GLB folder, or append -- --smee to import only the five older series.
"""
from argparse import ArgumentParser
from hashlib import sha256
import json
import os
from pathlib import Path
import sys

import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[3]
SOURCE = Path(os.environ.get('TRAIN_MODELS',ROOT/'public/models/trains')).expanduser().resolve()
SMEE = ('R62','R62A','R46','R68','R68A')


def options(kind):
    parser = ArgumentParser()
    parser.add_argument('--smee',action='store_true',help='Build just R62/A, R46 and R68/A')
    parser.add_argument('--out',type=Path,help='Destination .blend')
    args = parser.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
    label = 'SMEE' if args.smee else 'Subway'
    args.out = (args.out or ROOT/f'artifacts/NYC-{label}-{kind}.blend').expanduser().resolve()
    return args


def material_key(description,doc,data,code):
    """Only share matching glTF finishes. A texture index is local to its GLB.

    The two R46 maps for floor and wood veneer occupy the same UV atlas.
    Their PBR factors and *names* are identical to the other vinyl.
    Include the embedded image bytes to keep these finishes independent.
    """
    name = description['name']
    label = name
    if name=='light':
        label=f'{code} diffusers'
    elif code in SMEE:
        label = {'floor':'R46 floor and laminate' if code=='R46' else 'SMEE vinyl',
                 'steel':'SMEE stainless steel','glass':'SMEE tinted glass'}.get(name,name)
    elif code.startswith('R211') and name=='floor':
        label = 'R211 vinyl'
    # The generator writes one BIN chunk after the padded JSON chunk.
    start = 28+int.from_bytes(data[12:16],'little')
    digest = sha256(json.dumps(description,sort_keys=True).encode())
    properties = {**description,**description['pbrMetallicRoughness']}
    for key,ref in sorted(properties.items()):
        if not key.endswith('Texture'):
            continue
        tex = doc['textures'][ref['index']]
        image = doc['images'][tex['source']]
        view = doc['bufferViews'][image['bufferView']]
        offset = start+view.get('byteOffset',0)
        digest.update(memoryview(data)[offset:offset+view['byteLength']])
    return label,digest.hexdigest()


def collect_materials(created,doc,data,code,library):
    # Remap only this import. Blender appends .001 etc. to duplicate names.
    sources = {v['name']:v for v in doc['materials']}
    for mat in created:
        name = mat.name.split('.')[0]
        key = material_key(sources[name],doc,data,code)
        if key in library:
            mat.user_remap(library[key])
            bpy.data.materials.remove(mat)
        else:
            mat.name = key[0]
            mat['glb_material'] = name
            mat['glb_signature'] = key[1]
            library[key] = mat


def load_car(parent, path, x, lead_length, library):
    code = path.stem
    coll = bpy.data.collections.new(code)
    parent.children.link(coll)
    before = set(bpy.data.objects)
    materials = set(bpy.data.materials)
    bpy.ops.import_scene.gltf(filepath=str(path),merge_vertices=False,import_pack_images=True)
    created = set(bpy.data.objects)-before
    meshes = [obj for obj in created if obj.type == 'MESH']
    data = path.read_bytes()
    doc = json.loads(data[20:20+int.from_bytes(data[12:16],'little')])
    spec = doc['scenes'][0]['extras']
    nodes = {node['name']: node for node in doc['nodes']}
    assert nodes.keys() == {obj.name for obj in meshes}, code
    assert len(meshes) == len(created)
    assert len([o for o in meshes if o.name.startswith('door_')]) == 4*len(spec['doors'])
    # Keep each car's own local origin on the rail, just like its GLB.
    anchor = bpy.data.objects.new(code,None)
    anchor['glb_sha256'] = sha256(data).hexdigest()
    anchor.empty_display_size = .3
    coll.objects.link(anchor)
    anchor.location = (x,-lead_length-spec['length']/2,0)
    for key, value in spec.items():
        anchor[key] = value
    for obj in meshes:
        for original in list(obj.users_collection):
            original.objects.unlink(obj)
        coll.objects.link(obj)
        # Wheelsets keep their local axle centres under a swivelling truck.
        if obj.parent is None:
            obj.parent = anchor
        obj['glb_node'] = obj.name
        if obj.name.startswith('door_'):
            assert any(mat.name.startswith('glass') for mat in obj.data.materials)
        if obj.name.startswith(('sign_', 'display_', 'strip_', 'rider_', 'ad_',
                                'storm_notices','end_decals','smee_placards','cab_screen','cab_velocity')):
            assert obj.data.uv_layers.active, obj.name
            # Curved blinds, racks and batches of placards have more than
            # one quad. Check against the source tessellation for each node.
            parts = doc['meshes'][nodes[obj.name]['mesh']]['primitives']
            assert all('TEXCOORD_0' in part['attributes'] for part in parts)
            indices = sum(doc['accessors'][part['indices']]['count'] for part in parts)
            assert indices >= 6 and indices == 3*len(obj.data.polygons), obj.name
        obj.name = code+' / '+obj.name
        obj.data.name = obj.name
    collect_materials(set(bpy.data.materials)-materials,doc,data,spec['code'],library)
    print('Verified',code,len(meshes),'mesh nodes')
    return spec['length']


def assemble(smee=False):
    if not bpy.app.background:
        raise RuntimeError('Run in background mode in a fresh Blender process')
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.name = 'NYC Subway Sim'
    fleet = json.loads((SOURCE/'manifest.json').read_text())
    if smee:
        fleet = {code:fleet[code] for code in SMEE}
    library = {}
    for i, (code, paths) in enumerate(fleet.items()):
        x = (i-(len(fleet)-1)/2)*5.2
        group = bpy.data.collections.new(code)
        scene.collection.children.link(group)
        length = load_car(group,SOURCE/paths['cab'],x,0,library)
        load_car(group,SOURCE/paths['coach'],x,length,library)
    assert len(library)==len(bpy.data.materials)
    for image in list(bpy.data.images):
        if not image.users:
            bpy.data.images.remove(image)
        elif image.source=='FILE':
            assert image.packed_file, image.name
    bpy.ops.object.select_all(action='DESELECT')
    bpy.context.view_layer.objects.active = None
    scene.unit_settings.system = 'METRIC'
    scene.unit_settings.length_unit = 'METERS'
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type != 'VIEW_3D':
                continue
            space = area.spaces.active
            space.overlay.show_overlays = False
            space.shading.color_type = 'VERTEX'
            space.shading.show_cavity = True
            space.shading.cavity_type = 'BOTH'
            space.clip_start = .015
            view = space.region_3d
            view.view_distance = 67
            view.view_location = (0,-13,1.4)
            view.view_rotation = Vector((.42,1,.55)).to_track_quat('Z','Y')
    return scene


def save(out):
    out.parent.mkdir(parents=True, exist_ok=True)
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(out), compress=True)


if __name__ == '__main__':
    args = options('Fleet')
    assemble(args.smee)
    save(args.out)
