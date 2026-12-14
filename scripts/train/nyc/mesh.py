"""Indexed glTF mesh builder. Coordinates are world metres until node export."""
import math
import json
import struct
from contextlib import contextmanager
from functools import lru_cache
from pathlib import Path

from textures import TILES, maps, project, pullman_uv, smee_uv, end_uv


LIGHTING = json.loads((Path(__file__).resolve().parents[3] / 'src/train/saloon-lighting.json').read_text())


def sub(a, b):
    return a[0]-b[0], a[1]-b[1], a[2]-b[2]


def add(a, b):
    return a[0]+b[0], a[1]+b[1], a[2]+b[2]


def scale(a, f):
    return a[0]*f, a[1]*f, a[2]*f


def cross(a, b):
    return (a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0])


def unit(a):
    return scale(a, 1 / math.hypot(*a))


def _round_points(u, v, w, h, r, n=3):
    r = min(w/2, h/2, r)
    for k in range(4):
        x = u + (w/2-r)*(1 if k in (0, 3) else -1)
        y = v + (h/2-r)*(1 if k < 2 else -1)
        for j in range(n+1):
            a = math.pi/2 * (k + j/n)
            yield x + r*math.cos(a), y + r*math.sin(a)


def rounded(u, v, w, h, r, n=3):
    return list(_round_points(u, v, w, h, r, n))


@lru_cache(None)
def roundel_bands(compact=False):
    """Tessellate the MTA mark into flat blue and white paint, with no
    overlapping faces or extra textures. Coordinates match src/nyc-brand.ts
    (Simple Icons' MTA outline). The left edge of M follows the blue disk.
    """
    def rim(y):
        return 10.991-11.932*math.sqrt(max(0,1-(y/12-1)**2))
    m = [(rim(5.323),5.323),(4.384,5.906),(5.294,12.871),(5.36,12.867),
         (6.358,6.252),(9.667,6.832),(9.667,17.567),(7.578,17.934),
         (7.578,13.32),(7.61,10.993),(7.518,10.988),(6.272,18.168),
         (4.197,18.534),(2.672,10.8),(2.58,10.793),(2.692,13.5),
         (2.692,18.798),(rim(19.038),19.038)]
    t = [(15.171,10.07),(13.878,9.961),(13.878,16.822),(11.952,17.162),
         (11.948,9.791),(10.311,9.646),(10.311,6.944),(15.171,7.794)]
    a = [(18.839,15.954),(17.697,16.152),(17.563,15.152),(16.45,15.297),
         (16.31,16.397),(14.837,16.657),(16.295,8.006),(17.68,8.246)]
    hole = [(17.359,13.462),(17.054,10.82),(16.986,10.82),(16.676,13.502)]
    paths = (m,t+t[:1],a+a[:1],hole+hole[:1])
    rows = sorted({y for path in paths for x,y in path} |
                  {12-12*math.cos(i*math.pi/32) for i in range(33)})
    segments = [(a,b) for path in paths for a,b in zip(path,path[1:])]
    bands, active = [], {}
    for top,bottom in zip(rows,rows[1:]):
        previous, active = active, {}
        mid = (top+bottom)/2
        edges = [(rim(top),rim(bottom),None),(21.982-rim(top),21.982-rim(bottom),None)]
        for i,((x,y),(u,v)) in enumerate(segments):
            if min(y,v)<mid<max(y,v):
                edges.append((x+(u-x)*(top-y)/(v-y),x+(u-x)*(bottom-y)/(v-y),i))
        edges.sort(key=lambda edge: edge[0]+edge[1])
        white = m[0][1]<mid<m[-1][1]
        for (l0,l1,l),(r0,r1,r) in zip(edges,edges[1:]):
            # Between two unchanged glyph edges the strip is convex. Merge
            # consecutive rows there, retaining every sample on the round rim.
            key = l,r,white
            if compact and key in previous:
                left,right = previous[key]
                if l is not None:
                    left.pop()
                if r is not None:
                    right.pop()
            else:
                left,right = [(l0,top)],[(r0,top)]
                bands.append((left,right,0xffffff if white else 0x08179c))
            left.append((l1,bottom))
            right.append((r1,bottom))
            active[key] = left,right
            white = not white
    result = []
    for left,right,paint in bands:
        if compact:  # At the two poles and glyph tips both edges meet.
            if abs(left[-1][0]-right[-1][0]) < 1e-8:
                right.pop()
            if abs(left[0][0]-right[0][0]) < 1e-8:
                right.pop(0)
        points = left[1:] + right[::-1] + left[:1]
        uv = tuple((.5+(x-10.991)/23.864,y/24) for x,y in points)
        result.append((uv,paint))
    return result


class Primitive:
    def __init__(self):
        self.vertices = {}
        self.indices = []

    def vertex(self, point, norm, color, uv=None):
        return self.vertices.setdefault((tuple(point), tuple(norm), color, uv), len(self.vertices))


class Mesh:
    def __init__(self):
        self.nodes = {}
        self.compact_roundels = False
        self.name = 'body'
        self.pivots = {}
        self.parents = {}
        self.node_extras = {}
        self.count = 0

    @contextmanager
    def node(self, name, pivot=(0, 0, 0), parent=None):
        old = self.name
        self.name = name
        assert self.pivots.setdefault(name, tuple(pivot)) == tuple(pivot)
        if parent is not None:
            assert parent in self.nodes
            self.parents[name] = parent
        try:
            yield
        finally:
            self.name = old

    def _prim(self, mat):
        parts = self.nodes.setdefault(self.name, {})
        if mat not in parts:
            parts[mat] = Primitive()
        return parts[mat]

    def tri(self, a, b, c, color, mat='steel'):
        n = cross(sub(b, a), sub(c, a))
        if math.hypot(*n) < 1e-11:
            return
        n = unit(n)
        p = self._prim(mat)
        p.indices.extend((p.vertex(a, n, color), p.vertex(b, n, color), p.vertex(c, n, color)))
        self.count += 1

    def quad(self, a, b, c, d, color, mat='steel'):
        n = cross(sub(b, a), sub(c, a))
        t = cross(sub(c, a), sub(d, a))
        if min(math.hypot(*n), math.hypot(*t)) < 1e-11:
            self.tri(a, b, c, color, mat)
            self.tri(a, c, d, color, mat)
            return
        n = unit(add(n, t))
        p = self._prim(mat)
        i, j, k, l = (p.vertex(v, n, color) for v in (a, b, c, d))
        p.indices.extend((i, j, k, i, k, l))
        self.count += 2

    def box(self, center, size, color, mat='steel'):
        lo, hi = sub(center, scale(size, .5)), add(center, scale(size, .5))
        points = [(x, y, z) for x in (lo[0], hi[0]) for y in (lo[1], hi[1]) for z in (lo[2], hi[2])]
        for a, b, c, d in ((0,1,3,2), (4,6,7,5), (0,4,5,1), (2,3,7,6), (0,2,6,4), (1,5,7,3)):
            self.quad(points[a], points[b], points[c], points[d], color, mat)

    def rod(self, a, b, r, color, mat='chrome', n=8, caps=True):
        self.tube((a,b), r, color, mat, n, caps)

    def tube(self, points, r, color, mat='chrome', n=8, caps=True):
        """Parallel transport of the circular section, with smooth radial normals."""
        pts = [tuple(v) for v in points]
        pts = [v for i, v in enumerate(pts) if not i or math.dist(v, pts[i-1]) > 1e-9]
        if len(pts) < 2:
            return
        dirs = [unit(sub(b,a)) for a,b in zip(pts,pts[1:])]
        axes = [dirs[0]]+[unit(add(a,b)) for a,b in zip(dirs,dirs[1:])]+[dirs[-1]]
        u = (1,0,0) if abs(axes[0][0]) < .8 else (0,0,1)
        p = self._prim(mat)
        prev = None
        for i, (center, axis) in enumerate(zip(pts, axes)):
            if i:
                # Rotate the old radial vector into the next cross section.
                # Simply projecting it can collapse a right-angle bend when
                # the new tangent is parallel to the previous radial vector.
                bisector = add(axes[i-1],axis)
                denom = sum(x*y for x,y in zip(bisector,axis))
                if denom > 1e-10:
                    u = sub(u,scale(bisector,sum(x*y for x,y in zip(u,axis))/denom))
            v = unit(cross(axis, u))
            u = unit(cross(v, axis))
            norms = [add(scale(u, a), scale(v, b)) for a,b in circle(n)]
            ring = [add(center,scale(t,r)) for t in norms]
            ids = [p.vertex(x,t,color) for x,t in zip(ring,norms)]
            if prev:
                for j in range(n):
                    p.indices.extend((prev[j-1],prev[j],ids[j],prev[j-1],ids[j],ids[j-1]))
                self.count += n*2
            prev = ids
            if caps and i in (0,len(pts)-1):
                if i == 0:
                    ring.reverse()
                    axis = scale(axis, -1)
                cap = [p.vertex(x,axis,color) for x in ring]
                for j in range(2,n):
                    p.indices.extend((cap[0],cap[j-1],cap[j]))
                self.count += n-2

    def sign(self, name, center, w, h, normal):
        base = name
        i = 0
        while name in self.nodes:
            i += 1
            name = f'{base}.{i:03d}'
        normal = unit(normal)
        right = unit(cross((0,1,0), normal))
        up = cross(normal, right)
        with self.node(name, center):
            p = self._prim('paint')
            # glTF texture origin is the top left.
            for u,v in ((0,1),(1,1),(1,0),(0,0)):
                pos = add(center,add(scale(right,(u-.5)*w),scale(up,(.5-v)*h)))
                p.vertex(pos,normal,0x172028,(u,v))
            p.indices.extend((0,1,2,0,2,3))
            self.count += 2

    def card(self, name, corners, cell=0, grid=(1,1), bottom=1, top=0, color=0xe2e3e0, *, left=0, right=1):
        """Batch unprinted inserts by atlas. Corners run CCW from lower left.

        UVs are top-down. A bowed card uses successive slices of the same
        atlas cell. Keep a small gutter inside each tile for filtering.
        """
        cols, rows = grid
        row, col = divmod(cell, cols)
        assert 0 <= row < rows and 0 <= top < bottom <= 1 and 0 <= left < right <= 1
        a,b,c,d = corners
        normal = unit(cross(sub(b,a),sub(d,a)))
        with self.node(name,self.pivots.get(name,(0,0,0))):
            p = self._prim('paint')
            if name == 'mta_roundel':
                # Retain full UVs for the runtime high-resolution decal.
                right, down = sub(c,d),sub(a,d)
                for points, paint in roundel_bands(self.compact_roundels):
                    indices = []
                    for u,v in points:
                        pos = add(d,add(scale(right,u),scale(down,v)))
                        indices.append(p.vertex(pos,normal,paint,(u,v)))
                    if self.compact_roundels:
                        for j in range(2,len(indices)):
                            p.indices.extend((indices[0],indices[j-1],indices[j]))
                        self.count += len(indices)-2
                        continue
                    i,j,k,l = indices
                    if points[1][0]-points[0][0] > 1e-8:
                        p.indices.extend((i,j,k))
                        self.count += 1
                    if points[2][0]-points[3][0] > 1e-8:
                        p.indices.extend((i,k,l))
                        self.count += 1
                return
            uvs = ((left,bottom),(right,bottom),(right,top),(left,top))
            indices = []
            for point, (u,v) in zip(corners, uvs):
                uv = ((col+.004+.992*u)/cols, (row+.004+.992*v)/rows)
                indices.append(p.vertex(point,normal,color,uv))
            i,j,k,l = indices
            p.indices.extend((i,j,k,i,k,l))
            self.count += 2


@lru_cache(None)
def circle(n):
    return [(math.cos(math.tau*i/n),math.sin(math.tau*i/n)) for i in range(n)]


@lru_cache(None)
def linear(color, mat):
    def channel(x):
        c = (x & 255)/255
        # Reserve headroom for reflective chips and metal highlights. Maps
        # multiply vertex colors in linear light in Three and Blender.
        gain = 3.52 if mat=='floor' else 1.12 if mat=='steel' else 1
        value = c/12.92 if c <= .04045 else ((c+.055)/1.055)**2.4
        return round(65535*min(1, gain*value))
    return channel(color>>16), channel(color>>8), channel(color), 65535


def projected(primitive, mat, offset, atlas=None, mapper=project):
    # Split indices only at UV seams. Project per face, even on round tubes
    # with interpolated normals, so no triangles fold across a box corner.
    mesh = atlas if atlas is not None else Primitive()
    vertices = list(primitive.vertices)
    for i in range(0, len(primitive.indices), 3):
        face = [vertices[j] for j in primitive.indices[i:i+3]]
        a,b,c = (v[0] for v in face)
        n = cross(sub(b,a),sub(c,a))
        for point,normal,color,_ in face:
            uv = mapper(sub(point,offset),n,mat)
            mesh.indices.append(mesh.vertex(point,normal,color,uv))
    return mesh


def material(name):
    metal, rough = {'steel':(.60,.50), 'chrome':(.83,.21), 'paint':(.055,.35),
                    'rubber':(.02,.73), 'light':(.0,.26), 'glass':(.08,.12),
                    'gel':(.035,.17), 'floor':(.03,.66)}[name]
    pbr = dict(metallicFactor=metal,roughnessFactor=rough)
    result = dict(name=name,doubleSided=True,pbrMetallicRoughness=pbr)
    if name == 'glass':
        result['alphaMode'] = 'BLEND'
        pbr['baseColorFactor'] = [.081,.13,.147,.235]
    return result


def binary(mesh, metadata):
    """Write GLB with interleaved float positions/normals and 16-bit linear RGBA."""
    buf = bytearray()
    doc = dict(asset=dict(version='2.0', generator='NYC Subway Sim / train workshop'),
               scene=0, scenes=[dict(nodes=[], extras=metadata)], nodes=[], meshes=[],
               materials=[], accessors=[], bufferViews=[])
    mats = {}
    shared = {}
    code = metadata['code']
    old = code=='R46' or code.startswith('R6')

    def view(data, target=None, **kw):
        buf.extend(b'\0'*(-len(buf)%4))
        if target is not None:
            kw['target'] = target
        doc['bufferViews'].append(dict(buffer=0, byteOffset=len(buf), byteLength=len(data), **kw))
        buf.extend(data)
        return len(doc['bufferViews'])-1

    def attr(v, ofs, typ, count, comp=5126, **kw):
        doc['accessors'].append(dict(bufferView=v, byteOffset=ofs, componentType=comp,
                                     count=count, type=typ, **kw))
        return len(doc['accessors'])-1

    def finish(mat):
        result = material(mat)
        pbr = result['pbrMetallicRoughness']
        if old and mat=='steel':
            # Stainless surfaces have brighter grazing highlights than
            # the enamel caps. The rolled-in grain softens the reflection.
            pbr['metallicFactor'] = .69
            pbr['roughnessFactor'] = .45
        if old and mat=='floor':
            pbr['roughnessFactor'] = .48
        if old and mat=='glass':
            pbr['baseColorFactor'] = [.078,.106,.103,.255]
        if mat=='light':
            # Preserve the warm fluorescent/bright white LED distinction in
            # a model viewer even when the simulator is not supplying fill.
            profile = LIGHTING[code]
            result['emissiveFactor'] = profile['tint']
            key = 'KHR_materials_emissive_strength'
            result['extensions'] = {key:dict(emissiveStrength=profile['lens'])}
            doc['extensionsUsed'] = [key]
        if mat in TILES:
            images = doc.setdefault('images', [])
            textures = doc.setdefault('textures', [])
            first = len(textures)
            style = 'pullman' if mat=='floor' and code=='R46' else 'smee' if mat=='steel' and old else ''
            if not old:
                if mat=='steel':
                    style='ntt'
                    pbr['metallicFactor']=.71
                    pbr['roughnessFactor']=.43
                else:
                    style='navy' if code.startswith('R211') else 'charcoal'
                    pbr['roughnessFactor']=.49
            for label, data in zip(('color','roughness-metallic','normal'), maps(mat,style)):
                textures.append(dict(source=len(images)))
                images.append(dict(name=mat+'-'+label, bufferView=view(data), mimeType='image/png'))
            if mat == 'floor' and metadata['code'].startswith('R211'):
                # Polished blue vinyl picks up the overhead light strips.
                pbr['roughnessFactor'] = .48
            pbr['baseColorTexture'] = dict(index=first)
            pbr['metallicRoughnessTexture'] = dict(index=first+1)
            result['normalTexture'] = dict(index=first+2)
        return result

    node_ids = {name:i for i,name in enumerate(mesh.nodes)}
    for name, parts in mesh.nodes.items():
        pivot = mesh.pivots.get(name, (0,0,0))
        # Geometry and pivots are authored in car space. A wheelset has
        # both a spin axis of its own and a parent truck that can steer.
        parent = mesh.parents.get(name)
        if parent is None:
            doc['scenes'][0]['nodes'].append(node_ids[name])
            origin = pivot
        else:
            doc['nodes'][node_ids[parent]].setdefault('children',[]).append(node_ids[name])
            origin = sub(pivot,mesh.pivots[parent])
        doc['nodes'].append(dict(name=name, translation=origin, mesh=len(doc['meshes'])))
        if name in mesh.node_extras:
            doc['nodes'][-1]['extras'] = mesh.node_extras[name]
        prims = []
        doc['meshes'].append(dict(name=name, primitives=prims))
        for mat, p in parts.items():
            if mat=='enamel':
                assert old and 'steel' in parts
                continue  # The painted end occupies the bottom band of the steel atlas.
            if mat=='laminate':
                assert code=='R46' and 'floor' in parts
                continue  # Material and index buffer shared with the deck.
            if mat not in mats:
                mats[mat] = len(mats)
                doc['materials'].append(finish(mat))
            if mat=='floor' and code=='R46':
                p = projected(p,mat,pivot,mapper=pullman_uv)
                if 'laminate' in parts:
                    projected(parts['laminate'],'laminate',pivot,p,pullman_uv)
            elif mat=='steel' and old:
                p = projected(p,mat,(0,0,pivot[2]),mapper=smee_uv)
                if 'enamel' in parts:
                    projected(parts['enamel'],'enamel',pivot,p,end_uv(metadata['length']))
            elif mat in TILES:
                # Reuse the same brushed sheet on each moving leaf, retaining
                # the vertical grain registration of the surrounding body.
                p = projected(p,mat,(0,0,pivot[2]))
            n = len(p.vertices)
            # Door notices travel as part of the leaf's paint primitive.
            # Unprinted paint on the same leaf samples only the sentinel UV.
            uv = any(vertex[3] is not None for vertex in p.vertices)
            # Keep normalized colors separate. Mixing component types in one
            # interleaved view makes Three upload the entire buffer twice.
            row = struct.Struct('<8f' if uv else '<6f')
            colors = bytearray()
            packed = bytearray()
            xyz = []
            for point, norm, color, tex in p.vertices:
                pos = sub(point,pivot)
                packed.extend(row.pack(*pos,*norm,*(tex or ((0,0) if uv else ()))))
                colors.extend(struct.pack('<4H', *linear(color,mat)))
                xyz.append(pos)
            # Repeated sliding leaves keep independent nodes and meshes,
            # while sharing equivalent immutable geometry on the GPU.
            if name.startswith('door_'):
                key = (mat, bytes(packed), bytes(colors), tuple(p.indices))
                if key in shared:
                    prims.append(shared[key])
                    continue
            v = view(packed,34962,byteStride=row.size)
            c = view(colors,34962)
            axes = list(zip(*xyz))
            attrs = dict(POSITION=attr(v,0,'VEC3',n,min=list(map(min,axes)),max=list(map(max,axes))),
                         NORMAL=attr(v,12,'VEC3',n), COLOR_0=attr(c,0,'VEC4',n,5123,normalized=True))
            if uv:
                attrs['TEXCOORD_0'] = attr(v,24,'VEC2',n)
            index_type, comp = ('H',5123) if n < 65536 else ('I',5125)
            size = len(p.indices)
            ib = view(struct.pack(f'<{size}{index_type}', *p.indices),34963)
            prims.append(dict(attributes=attrs,indices=attr(ib,0,'SCALAR',size,comp),material=mats[mat]))
            if name.startswith('door_'):
                shared[key] = prims[-1]
    doc['buffers'] = [dict(byteLength=len(buf))]
    buf.extend(b'\0'*(-len(buf)%4))
    header = json.dumps(doc, separators=(',',':'), allow_nan=False).encode()
    header += b' '*(-len(header)%4)
    return (struct.pack('<4sIII4s', b'glTF', 2, 28+len(header)+len(buf), len(header), b'JSON')
            + header + struct.pack('<I4s', len(buf), b'BIN\0') + buf)
