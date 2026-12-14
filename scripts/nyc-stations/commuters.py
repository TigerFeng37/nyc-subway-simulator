"""Build the simulation's clothed commuters from MakeHuman CC0 data.

Run with numpy in a Python 3 environment. Then run commuters.mjs with
node to build LODs, compress the skeletons and pack the material atlas.
The source packs and intermediates stay out of the app and the repository.
"""
from collections import defaultdict
from functools import lru_cache
import gzip
import hashlib
import json
from pathlib import Path
import re
import urllib.request
import zipfile

import numpy as np

HOME = Path(__file__).resolve().parents[2] / 'artifacts/station-work/humans'
CORE = HOME / 'mpfb2-2.0.18/src/mpfb/data'
BASE = 'https://files.makehumancommunity.org/asset_packs/'
PACKS = dict(
    mpfb=('https://codeload.github.com/makehumancommunity/mpfb2/zip/refs/tags/v2.0.18',
          'ada7c4ff11e79cf6ed9b441bccabc52c9359f2848b988f66e89c14c30b21fed7'),
    system=('makehuman_system_assets/makehuman_system_assets_cc0.zip',
            'b542127a8e25547c7c29c19f2d1d2adb9a664c80396ecd694095dbc8028a0107'),
    shirts01=('shirts01/shirts01_cc0.zip',
              'a5a723b0e84a109bb190fcfeac7f1de4138d875da3e30fe5b3340eac9f38bcd3'),
    suits01=('suits01/suits01_cc0.zip',
             '2b1d8676f3863b188e9eea98c1d8f234543d54c440e791d92b819f8ee1861f19'),
    pants01=('pants01/pants01_cc0.zip',
             'e4e0ec60db34f279be291a83cfd7b342a7c5cf09bb7676682a5f39f4f6ac4ad9'),
)


def sources():
    HOME.mkdir(parents=True, exist_ok=True)
    for name, (url, checksum) in PACKS.items():
        path = HOME / (name + '.zip')
        if not path.exists():
            urllib.request.urlretrieve(url if url.startswith('https:') else BASE + url, path)
        assert hashlib.sha256(path.read_bytes()).hexdigest() == checksum, path
        if not (CORE if name == 'mpfb' else HOME / name).exists():
            zipfile.ZipFile(path).extractall(HOME if name == 'mpfb' else HOME / name)


# Standard rig in parent-first order. The commuter runtime only needs
# wrists and ankles, so fingers and toes travel with the hand and shoe.
BONES = ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head'] + [
    side + joint for side in ['Left', 'Right']
    for joint in ['Shoulder', 'Arm', 'ForeArm', 'Hand', 'UpLeg', 'Leg', 'Foot']]
# Height in shoes, blend toward the older or heavier morphs, clothing,
# shoes, hair, eyebrows, face shape and iris. All of the figures are adults.
WARDROBE = [
    ('young_asian_female', 1.63, .08, -.12, 'knit', 5, 'ponytail01', 3, 'oval', 'brown'),
    ('middleage_african_male', 1.82, .32, .33, 'male_casualsuit05', 2, 'short01', 1, 'rectangular', 'brown'),
    ('middleage_caucasian_female', 1.69, .48, .21, 'suit', 3, 'bob01', 4, 'invertedtriangular', 'green'),
    ('young_caucasian_male', 1.76, .05, -.28, 'male_casualsuit01', 1, 'short02', 2, 'diamond', 'grey'),
    ('young_african_female', 1.72, .17, .32, 'female_casualsuit01', 5, 'afro01', 3, 'round', 'brown'),
    ('middleage_asian_male', 1.71, .32, .1, 'male_elegantsuit01', 4, 'short04', 1, 'square', 'brown'),
    ('old_caucasian_male', 1.81, .85, .15, 'knit', 1, None, 2, 'rectangular', 'blue'),
    ('young_caucasian_female', 1.64, .04, -.22, 'knit', 6, 'long01', 4, 'round', 'blue'),
    ('old_african_female', 1.59, .72, .45, 'knit', 3, 'short01', 3, 'square', 'brown'),
    ('young_asian_male', 1.74, .04, -.21, 'male_casualsuit06', 6, 'short04', 2, 'oval', 'brown'),
    ('middleage_african_female', 1.74, .34, .19, 'suit', 3, 'braid01', 4, 'diamond', 'brown'),
    ('young_african_male', 1.86, .06, -.02, 'male_worksuit01', 2, 'short01', 1, 'oval', 'brown'),
    ('middleage_asian_female', 1.57, .43, .14, 'knit', 4, 'bob01', 3, 'oval', 'brown'),
    ('middleage_caucasian_male', 1.77, .4, .53, 'male_casualsuit03', 2, 'short03', 1, 'round', 'grey'),
    ('young_caucasian_female2', 1.72, .21, -.06, 'female_casualsuit01', 5, 'bob02', 3, 'diamond', 'green'),
    ('old_asian_male', 1.67, .78, -.13, 'male_casualsuit05', 4, 'short04', 2, 'invertedtriangular', 'brown'),
]


@lru_cache(maxsize=None)
def obj(path):
    xyz, uv, faces, tex = [], [], [], []
    joints = defaultdict(set)
    section = ''
    for row in path.read_text().splitlines():
        if row.startswith('v '):
            xyz.append([float(n) for n in row.split()[1:4]])
        elif row.startswith('vt '):
            uv.append([float(n) for n in row.split()[1:3]])
        elif row.startswith('g '):
            section = row.split()[1]
        elif row.startswith('f '):
            corners = [n.split('/') for n in row.split()[1:]]
            v = [int(n[0]) - 1 for n in corners]
            if section.startswith('joint-'):
                joints[section].update(v)
            if path.name == 'base.obj' and section != 'body':
                continue
            ids = [int(n[1]) - 1 for n in corners]
            for i in range(1, len(corners) - 1):
                faces.append([v[0], v[i], v[i+1]])
                tex.append([ids[0], ids[i], ids[i+1]])
    return np.array(xyz), np.array(uv), np.array(faces), np.array(tex), joints


def dress(name):
    key = 'system/clothes/'
    if name == 'knit':
        return ['shirts01/clothes/toigo_fisherman_sweater', 'pants01/clothes/toigo_wool_pants']
    if name == 'suit':
        return ['suits01/clothes/toigo_female_double-breasted_suit']
    return [key + name]


def textures(mat):
    paths = {}
    for line in mat.read_text().splitlines():
        if line.startswith(('diffuseTexture ', 'aomapTexture ')):
            key, file = line.split(None, 1)
            path = (mat.parent / file.strip()).resolve()
            if path.is_file():
                paths[key] = str(path.relative_to(HOME))
    return [paths['diffuseTexture'], paths.get('aomapTexture')]


def fit(path, body, weights):
    header, _, tail = next(path.glob('*.mhclo')).read_text().partition('\nverts ')
    meta = {row.split()[0]: row.split()[1:] for row in header.splitlines()
            if row.strip() and not row.startswith('#')}
    refs, _, hidden = tail.partition('delete_verts')
    scale = np.ones(3)
    for axis, name in enumerate('xyz'):
        if name + '_scale' in meta:
            a, b, length = meta[name + '_scale']
        elif 'shear_' + name in meta:
            a, b, low, high = meta['shear_' + name]
            length = float(high) - float(low)
        else:
            continue
        scale[axis] = abs((body[int(b), axis] - body[int(a), axis]) / float(length))

    rows = []
    for row in refs.splitlines()[1:]:
        data = row.split()
        if data and data[0] == 'material':
            meta['material'] = data[1:]
        elif len(data) == 9:
            rows.append([float(n) for n in data])
        elif len(data) == 1:
            rows.append([int(data[0]), 0, 0, 1, 0, 0, 0, 0, 0])
    rows = np.array(rows)
    index, factors = rows[:, :3].astype(int), rows[:, 3:6, None]
    vertices = np.sum(body[index] * factors, axis=1) + rows[:, 6:] * scale
    blend = np.maximum(0, np.sum(weights[index] * factors, axis=1))
    v, uv, faces, tex, _ = obj(path / meta['obj_file'][0])
    assert len(vertices) == len(v), path
    mask = np.zeros(len(body), bool)
    for a, b in re.findall(r'(\d+)(?:\s*-\s*(\d+))?', hidden):
        mask[int(a):int(b or a)+1] = True
    material = textures(path / meta['material'][0])
    return (vertices, uv, faces, tex, blend, material), mask


def normalized(w):
    return w / np.maximum(1e-8, w.sum(axis=1, keepdims=True))


def rig(n):
    directory = CORE / 'rigs/standard'
    raw = json.loads((directory / 'weights.mixamo.json').read_text())['weights']
    w = np.zeros((n, len(BONES)))
    for name, items in raw.items():
        name = re.sub(r'Hand.*', 'Hand', name.split(':')[1]).replace('ToeBase', 'Foot')
        j = BONES.index(name)
        for i, amount in items:
            w[i, j] += amount
    bones = json.loads((directory / 'rig.mixamo.json').read_text())['bones']
    heads = [bones['mixamorig:' + name]['head'] for name in BONES]
    return normalized(w), heads


@lru_cache(maxsize=None)
def offsets(path):
    with gzip.open(CORE / 'targets' / (path + '.target.gz')) as f:
        data = [row for row in f if row.strip() and not row.startswith(b'#')]
        return np.loadtxt(data, ndmin=2) if data else np.empty((0, 4))


def rest_hands(body, joints):
    """Fold the fingers gently before merging their weights into the wrists."""
    path = CORE / 'rigs/standard'
    bones = json.loads((path / 'rig.mixamo.json').read_text())['bones']
    weights = json.loads((path / 'weights.mixamo.json').read_text())['weights']
    delta = np.zeros_like(body)
    for side, sign in [('Left', 1), ('Right', -1)]:
        prefix = 'mixamorig:' + side + 'Hand'

        def joint(key):
            h = bones[prefix + key]['head']
            return body[list(joints[h['cube_name']])].mean(axis=0)

        axis = sign * (joint('Pinky1') - joint('Index1'))
        axis /= np.linalg.norm(axis)
        cross = np.cross(axis, np.eye(3))
        for name, bend in zip(['Index', 'Middle', 'Ring', 'Pinky'], [.78, .92, 1, 1.08]):
            prev = joint(name + '1')
            center = prev
            rot = np.eye(3)
            for n, angle in enumerate([.31, .52, .36], 1):
                key = name + str(n)
                start = joint(key)
                center = center + (start-prev) @ rot
                theta = angle * bend
                rot = rot @ (np.eye(3) + np.sin(theta)*cross + (1-np.cos(theta))*(cross@cross))
                for i, weight in weights[prefix + key]:
                    delta[i] += weight * (center + (body[i]-start) @ rot - body[i])
                prev = start
    body += delta


def geometry(desc, weights, heads):
    skin, height, age, build, suit, shoes, hair, brow, face, iris = desc
    _, ethnicity, sex = skin.rstrip('2').split('_')
    base, uv, faces, tex, joints = obj(CORE / '3dobjs/base.obj')
    body = base.copy()

    def morph(name, amount):
        delta = offsets(name)
        body[delta[:, 0].astype(int)] += amount * delta[:, 1:4]

    for stage, amount in [('young', 1-age), ('old', age)]:
        morph(f'macrodetails/{ethnicity}-{sex}-{stage}', amount)
        for tag, prop in [('average', 1-abs(build)), ('min' if build < 0 else 'max', abs(build))]:
            morph(f'macrodetails/universal-{sex}-{stage}-averagemuscle-{tag}weight', amount * prop)
    morph('head/head-' + face, .42)
    morph('head/head-age-incr', .17 * age)
    morph('mouth/mouth-angles-up', .18)
    morph('eyebrows/eyebrows-trans-up', .22)
    morph('eyebrows/eyebrows-angle-up', .23)
    for side in ['l', 'r']:
        morph('hands/' + side + '-hand-fingers-distance-decr', .81)
    rest_hands(body, joints)
    pivots = np.array([body[list(joints[h['cube_name']]) if 'cube_name' in h
                            else h['vertex_indices']].mean(axis=0) for h in heads])
    hidden = np.zeros(len(body), bool)
    parts = []
    for name in [*dress(suit), f'system/clothes/shoes{shoes:02}', 'system/eyes/low-poly',
                 f'system/eyebrows/eyebrow{brow:03}', *(['system/hair/' + hair] if hair else [])]:
        data, mask = fit(HOME / name, body, weights)
        pos, vt, fi, ti, w, mat = data
        hidden |= mask
        tag = 'coat'
        if name.startswith('system/eyes/'):
            mat = textures(HOME / f'system/eyes/materials/{iris}.mhmat')
            tag = 'eyes'
        if '/hair/' in name or '/eyebrows/' in name:
            tag = 'hair' if '/hair/' in name else 'brow'
        if tag in ('hair', 'eyes', 'brow'):
            w.fill(0)
            w[:, BONES.index('Head')] = 1
        if '/shoes' in name:
            tag = 'shoes'
        if name.startswith('pants'):
            tag = 'pants'
        parts.append((tag, pos, vt, fi, ti, w, mat))
    # Exclude hidden faces entirely. No uncostumed model is written out.
    # The knit set has no delete_verts metadata. Retain only the exposed
    # neck/face and cuffs for these full-length wool garments.
    if suit == 'knit':
        hidden |= ((body[:, 1] < pivots[4, 1] - .62) &
                   (abs(body[:, 0]) < pivots[9, 0] - .43))
    exposed = ~np.all(hidden[faces], axis=1)
    assert not np.any(np.all((body[faces[exposed], 1] > pivots[0, 1] - 2.0) &
                             (body[faces[exposed], 1] < pivots[0, 1] + .1) &
                             (abs(body[faces[exposed], 0]) < .8), axis=1)), skin
    skin_map = textures(next((HOME / 'system/skins' / skin).glob('*.mhmat')))
    parts.append(('skin', body, uv, faces[exposed], tex[exposed], weights, skin_map))
    origin = np.array([0, min(pos[:, 1].min() for t, pos, *_ in parts if t == 'shoes'),
                       pivots[10, 2]])
    scale = height / (max(pos[fi, 1].max() for t, pos, _, fi, *_ in parts) - origin[1])
    pivots = (pivots - origin) * scale
    pieces = []
    for tag, pos, vt, fi, ti, w, mat in parts:
        pos = (pos - origin) * scale
        if tag == 'shoes':
            # Shoes include separate socks. The upper cuffs belong inside
            # the trouser legs even with a bent ankle.
            ankle = pivots[12, 1]
            ring = np.clip((pos[:, 1] - ankle) / .045, 0, 1)
            pos[:, 0] += .34*ring*(np.sign(pos[:, 0])*pivots[12, 0]-pos[:, 0])
            pos[:, 2] += .34*ring*(pivots[12, 2]-pos[:, 2])
            keep = pos[fi, 1].min(axis=1) < ankle + .03
            fi, ti = fi[keep], ti[keep]
        if suit == 'knit' and tag in ('coat', 'pants'):
            # Allow the waist of the sweater to clear the belt.
            hem = np.clip((pivots[0, 1] + .177 - pos[:, 1]) / .115, 0, 1)
            hem *= np.clip((pos[:, 1] - pivots[0, 1] + .033) / .055, 0, 1)
            hem *= np.clip((.258 - abs(pos[:, 0]))/.046, 0, 1)
            pos[:, [0, 2]] *= 1 + hem[:, None] * (.12 if tag == 'coat' else -.2)
        if tag == 'hair':
            pos = pivots[5] + (pos-pivots[5]) * [1.036, 1.022, 1.033]
            if hair in ('bob01', 'bob02', 'short03'):
                front = np.clip((pos[:, 2] - pivots[5, 2] - .02) / .094, 0, 1)
                front *= np.clip((pivots[5, 1] + .217 - pos[:, 1])/.188, 0, 1)
                dx, dy = pos[:, 0].copy(), pos[:, 1] - pivots[5, 1] - .189
                angle = front * (-.77 if hair == 'bob01' else -.46)
                pos[:, 0] = dx*np.cos(angle) - dy*np.sin(angle)
                pos[:, 1] += dx*np.sin(angle) + dy*(np.cos(angle)-1)
                pos[:, 2] -= front*.021
        # Smooth normals across UV seams before splitting the corners.
        p = pos[fi]
        n = np.cross(p[:, 1] - p[:, 0], p[:, 2] - p[:, 0])
        normal = np.zeros_like(pos)
        for i in range(3):
            np.add.at(normal, fi[:, i], n)
        normal /= np.maximum(1e-12, np.linalg.norm(normal, axis=1, keepdims=True))
        unique, idx = np.unique(np.stack((fi.ravel(), ti.ravel()), axis=1), axis=0, return_inverse=True)
        vi, ui = unique.T
        bones = np.argsort(-w[vi], axis=1)[:, :4]
        influence = normalized(np.take_along_axis(w[vi], bones, axis=1))
        assert (influence.sum(axis=1) > .99).all()
        vertices = np.hstack((pos[vi], normal[vi], vt[ui], bones, influence)).astype('<f4')
        pieces.append((tag, vertices, idx.astype('<u4'), mat))
    return pivots, pieces


def export():
    sources()
    weights, heads = rig(len(obj(CORE / '3dobjs/base.obj')[0]))
    models = []
    with (HOME / 'wardrobe.bin').open('wb') as f:
        for index, desc in enumerate(WARDROBE):
            joints, meshes = geometry(desc, weights, heads)
            parts = []
            for tag, vertices, triangles, material in meshes:
                parts.append(dict(tag=tag, material=material, offset=f.tell(),
                                  vertices=len(vertices), count=triangles.size))
                f.write(vertices.tobytes())
                f.write(triangles.tobytes())
            print(index, desc[0], round(joints[0, 1], 3), 'hip',
                  sum(part['count'] for part in parts)//3, 'triangles')
            models.append(dict(joints=joints.round(5).tolist(), parts=parts))
    (HOME / 'wardrobe.json').write_text(json.dumps(models))


if __name__ == '__main__':
    export()
