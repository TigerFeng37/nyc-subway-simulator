"""Make self-contained, static SMEE or NTT GLBs with example lettering.

Run review_signs.py first. Use --ntt for all eleven New Technology series.
Each file carries the original meshes, hierarchy and pivots plus a local
example of the plates, notices, cab instruments, signs, displays and ads.
The two project ad sheets are for local review only (public/licenses/art.md).
"""
import argparse
from itertools import groupby
import json
from math import atan2, hypot, pi
from pathlib import Path
import struct


ROOT = Path(__file__).resolve().parents[3]
LIGHTING = json.loads((ROOT/'src/train/saloon-lighting.json').read_text())
MODELS = ROOT/'public/models/trains'
SIGNS = ROOT/'artifacts/nyc-review-signs'
OUT = ROOT/'artifacts/nyc-smee-lettered'
SERIES = ('R62','R62A','R46','R68','R68A')
NTT = ('R142','R142A','R188','R143','R160','R160A','R160B','R179','R211A','R211T','R211S')
NTT_OUT = ROOT/'artifacts/nyc-ntt-lettered'
ART = {'ad_cove':'car-ads.png','ad_poster':'posters.png'}
MEDIA = {'end_decals','ad_cove_wide','ad_screen','ad_screen_wide','ad_screen_poster','rider_art','rider_art_short','rider_map_screen'}
SHARED = {'door_notices','smee_placards','rider_map'} | MEDIA
ROUTES = {'sign_front_route','sign_end_route'}
# Keep some reflected light on the printed surfaces. The working cab
# instruments use a brighter self-lit sample than the paper line cards.
GLOW = {'cab_screen':.72, 'cab_velocity':.78, 'sign_front_route':.46,
        'sign_end_route':.46, 'sign_side_destination':.32,
        'sign_side_destination_in':.32, 'sign_front_destination':.24,
        'display_door':.18, 'strip_map':.15, 'rider_guide':.16,
        'rider_map':.14, 'rider_notices':.13, 'sign_car_number':.06}
NTT_GLOW = {**GLOW,'cab_speed':.78,'cab_systems':.72,'sign_front_route':.86,
            'sign_front_destination':.57,'sign_side_destination':.55,
            'display_aisle':.66,'display_door':.44,'display_ad':.42}


def read_glb(path):
    data = path.read_bytes()
    magic,version,size,n,kind = struct.unpack_from('<4sIII4s',data)
    if (magic,version,size,kind)!=(b'glTF',2,len(data),b'JSON'):
        raise ValueError(f'{path} is not a glTF 2.0 binary')
    doc = json.loads(data[20:20+n])
    length,kind = struct.unpack_from('<I4s',data,20+n)
    if (kind!=b'BIN\0' or 28+n+length!=size or len(doc['buffers'])!=1 or
            doc.get('extensionsRequired') or 'uri' in doc['buffers'][0] or
            any('uri' in image for image in doc['images'])):
        raise ValueError(f'{path} must be a self-contained simulator GLB')
    return doc, bytearray(data[28+n:])


def publish(path,*chunks):
    # A viewer may be reading the previous export. Replace it only after
    # the new file is complete, without following a destination symlink.
    temp = path.with_suffix(path.suffix+'.partial')
    with temp.open('wb') as f:
        for chunk in chunks:
            f.write(chunk)
    temp.replace(path)


def write_glb(path,doc,buf):
    doc['buffers'][0]['byteLength'] = len(buf)
    buf.extend(b'\0'*(-len(buf)%4))
    header = json.dumps(doc,separators=(',',':'),allow_nan=False).encode()
    header += b' '*(-len(header)%4)
    publish(path,struct.pack('<4sIII4s',b'glTF',2,28+len(header)+len(buf),len(header),b'JSON'),
            header,struct.pack('<I4s',len(buf),b'BIN\0'),buf)


def indices(doc,buf,index):
    acc = doc['accessors'][index]
    view = doc['bufferViews'][acc['bufferView']]
    fmt = {5121:'B',5123:'H',5125:'I'}[acc['componentType']]
    start = view.get('byteOffset',0)+acc.get('byteOffset',0)
    return struct.unpack_from(f"<{acc['count']}{fmt}",buf,start)


def vectors(doc,buf,index):
    acc = doc['accessors'][index]
    view = doc['bufferViews'][acc['bufferView']]
    if acc['componentType']!=5126:
        raise ValueError('Expected float position, normal and UV attributes')
    row = struct.Struct({'VEC2':'<2f','VEC3':'<3f'}[acc['type']])
    start = view.get('byteOffset',0)+acc.get('byteOffset',0)
    stride = view.get('byteStride',row.size)
    return [row.unpack_from(buf,start+i*stride) for i in range(acc['count'])]


def append_view(doc,buf,data,**layout):
    buf.extend(b'\0'*(-len(buf)%4))
    doc['bufferViews'].append(dict(buffer=0,byteOffset=len(buf),byteLength=len(data),**layout))
    buf.extend(data)
    return len(doc['bufferViews'])-1


def split_mirrors(doc,buf,attrs,order,copies):
    """Copy coincident corners where opposite handedness needs two tangent frames.

    The simulator packs position, normal and UV in interleaved rows, with
    separate normalized colors. Copy the complete original records verbatim.
    """
    views = {}
    for key,index in attrs.items():
        acc = doc['accessors'][index]
        old = acc['bufferView']
        if old not in views:
            view = doc['bufferViews'][old]
            start = view.get('byteOffset',0)
            stride = view.get('byteStride',view['byteLength']//acc['count'])
            if stride*acc['count']!=view['byteLength']:
                raise ValueError('Expected one vertex stream per buffer view')
            data = buf[start:start+view['byteLength']]
            for i in copies:
                data.extend(data[i*stride:(i+1)*stride])
            views[old] = append_view(doc,buf,data,target=34962,byteStride=stride)
        attrs[key] = len(doc['accessors'])
        doc['accessors'].append(dict(acc,bufferView=views[old],count=acc['count']+len(copies)))
    fmt,component = ('H',5123) if max(order)<65535 else ('I',5125)
    view = append_view(doc,buf,struct.pack(f'<{len(order)}{fmt}',*order),target=34963)
    doc['accessors'].append(dict(bufferView=view,byteOffset=0,componentType=component,
                                 type='SCALAR',count=len(order)))
    return len(doc['accessors'])-1


def dot(a,b):
    return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]


def cross(a,b):
    return (a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])


def tangents(doc,buf,part):
    """Angle-weighted dP/dU, with B = w * cross(N,T) in glTF UV space."""
    attrs = part['attributes'].copy()
    pos,norm,uv = (vectors(doc,buf,attrs[k]) for k in ('POSITION','NORMAL','TEXCOORD_0'))
    index = part['indices']
    order = list(indices(doc,buf,index))
    sums = [[0.,0.,0.] for _ in pos]
    handed = [0]*len(pos)
    copies = {}
    for offset in range(0,len(order),3):
        i,j,k = order[offset:offset+3]
        e = tuple(pos[j][d]-pos[i][d] for d in range(3))
        f = tuple(pos[k][d]-pos[i][d] for d in range(3))
        du,dv = uv[j][0]-uv[i][0],uv[j][1]-uv[i][1]
        fu,fv = uv[k][0]-uv[i][0],uv[k][1]-uv[i][1]
        det = du*fv-dv*fu
        g = cross(e,f)
        area = hypot(*g)
        d = dot(e,f)
        a,b = atan2(area,d),atan2(area,dot(e,e)-d)
        # The face UV determinant gives orientation relative to winding.
        # Measure it against the actual shading normal before storing w.
        facing = 1 if dot(g,norm[i])>=0 else -1
        t = tuple(e[h]*fv-f[h]*dv for h in range(3))
        if abs(det)>1e-14:
            sign = 1 if det>0 else -1
            w = sign*facing
        else:
            # R46 flooring wraps onto narrow edges where one UV axis
            # collapses. Keep the surviving U gradient, or derive T from V.
            w = 1
            if du or fu:
                t = cross(tuple(f[h]*du-e[h]*fu for h in range(3)),g)
                sign = 1
            else:
                sign = facing
        for corner,(v,weight) in enumerate(((i,a),(j,b),(k,pi-a-b))):
            n = norm[v]
            if handed[v] and handed[v]!=w:
                if v not in copies:
                    copies[v] = len(sums)
                    sums.append([0.,0.,0.])
                    handed.append(w)
                    norm.append(n)
                v = order[offset+corner] = copies[v]
            handed[v] = w
            # Project before averaging to avoid bias from steeply tilted
            # faces or different texture scales on adjacent triangles.
            proj = dot(n,t)/dot(n,n)
            x,y,z = t[0]-proj*n[0],t[1]-proj*n[1],t[2]-proj*n[2]
            length = hypot(x,y,z)
            if length:
                scale = sign*weight/length
                s = sums[v]
                s[0] += scale*x
                s[1] += scale*y
                s[2] += scale*z

    data = bytearray(16*len(sums))
    for i,(s,n,w) in enumerate(zip(sums,norm,handed)):
        proj = dot(s,n)/dot(n,n)
        x,y,z = s[0]-proj*n[0],s[1]-proj*n[1],s[2]-proj*n[2]
        length = hypot(x,y,z)
        if length<1e-12:
            # Fully collapsed UVs or cancelling directions.
            x,y,z = (-n[1],n[0],0.) if abs(n[2])<.95 else (0.,-n[2],n[1])
            length = hypot(x,y,z)
        struct.pack_into('<4f',data,16*i,x/length,y/length,z/length,w or 1)
    if copies:
        index = split_mirrors(doc,buf,attrs,order,copies)
    view = append_view(doc,buf,data,target=34962)
    attrs['TANGENT'] = len(doc['accessors'])
    doc['accessors'].append(dict(bufferView=view,byteOffset=0,componentType=5126,
                                 type='VEC4',count=len(sums)))
    return attrs,index


def door_ranges(doc,buf,part):
    """Partition a leaf's paint triangles without moving a single index.

    The prohibition symbol and the rest of the paint use the (0,0)
    sentinel. Only the two text quads have positive U on all three corners.
    The new accessors point into runs in the existing index buffer.
    """
    uv = doc['accessors'][part['attributes']['TEXCOORD_0']]
    view = doc['bufferViews'][uv['bufferView']]
    if uv['componentType']!=5126 or uv['type']!='VEC2':
        raise ValueError('Expected float UVs on a door leaf')
    start = view.get('byteOffset',0)+uv.get('byteOffset',0)
    stride = view.get('byteStride',8)
    printed = [struct.unpack_from('<f',buf,start+i*stride)[0]>0 for i in range(uv['count'])]
    source = doc['accessors'][part['indices']]
    offset = source.get('byteOffset',0)
    order = indices(doc,buf,part['indices'])
    labels = []
    for i in range(0,len(order),3):
        a,b,c = (printed[j] for j in order[i:i+3])
        if a!=b or b!=c:
            raise ValueError('Door triangle crosses a decal boundary')
        labels.append(a)
    if sum(labels)!=4 or len(labels)==4:
        raise ValueError('Expected four notice triangles and unprinted door paint')
    for marked,run in groupby(labels):
        count = 3*sum(1 for _ in run)
        doc['accessors'].append(dict(source,byteOffset=offset,count=count))
        yield marked,len(doc['accessors'])-1
        offset += count*{5121:1,5123:2,5125:4}[source['componentType']]


def letter(doc,buf,signs):
    spec = doc['scenes'][doc['scene']]['extras']
    code = spec['code']
    coach = spec['variant']=='coach'
    ntt = code in NTT
    glow = dict(NTT_GLOW if ntt else GLOW)
    for key in MEDIA:
        glow[key] = .62 if key.startswith('ad_screen') or key=='rider_map_screen' else .12
    sampler = len(doc.setdefault('samplers',[]))
    doc['samplers'].append(dict(wrapS=33071,wrapT=33071,magFilter=9729,minFilter=9987))
    materials = {}
    splits = {}
    frames = {}
    for mesh in doc['meshes']:
        for part in mesh['primitives']:
            normal = doc['materials'][part['material']].get('normalTexture')
            if normal is None:
                continue
            if normal.get('texCoord',0)!=0:
                raise ValueError('Expected normal map on TEXCOORD_0')
            shared = (part['indices'],tuple(sorted(part['attributes'].items())))
            if shared not in frames:
                frames[shared] = tangents(doc,buf,part)
            part['attributes'],part['indices'] = frames[shared]

    def material(key):
        if key in materials:
            return materials[key]
        if key in ART:
            path = ROOT/'public/art'/ART[key]
        elif key=='rider_map_screen':
            path = signs/'rider_map.png'
        elif key in SHARED:
            path = signs/f'{key}.png'
        else:
            # The saloon's identity tile and the four exterior plates
            # must carry the same second number on the matching coach.
            suffix = '-coach' if coach and key in ('sign_car_number','rider_notices') else ''
            path = signs/f'{code}{suffix}-{key}.png'
        if not path.is_file() and key not in ART:
            raise FileNotFoundError(f'Missing {path}. Run review_signs.py before lettered.py')
        png = path.read_bytes()
        require_alpha = (key in ROUTES and not ntt) or key=='mta_roundel'
        if (len(png)<33 or not png.startswith(b'\x89PNG\r\n\x1a\n') or
                png[25] not in (2,6) or (require_alpha and png[25]!=6)):
            raise ValueError(f'Invalid review sheet {path}. Regenerate with review_signs.py')
        view = append_view(doc,buf,png)
        image = len(doc['images'])
        sheet = dict(name=path.stem,bufferView=view,mimeType='image/png')
        if key in ART:
            sheet['extras'] = {'usage':'NYC Subway Sim project artwork for local review only. No redistribution.'}
        doc['images'].append(sheet)
        texture = len(doc['textures'])
        doc['textures'].append(dict(source=image,sampler=sampler))
        digital = key.startswith('cab_') or (ntt and glow.get(key,0)>.4)
        pbr = dict(baseColorTexture=dict(index=texture),metallicFactor=0,
                   roughnessFactor=.34 if digital else .62)
        mat = dict(name=path.stem,doubleSided=True,pbrMetallicRoughness=pbr)
        if key in glow:
            factor = [glow[key]]*3
            if key in MEDIA and not digital or key in ('rider_map','rider_guide','rider_notices'):
                profile = LIGHTING[code]
                factor = [glow[key]*v*profile['bounce'] for v in profile['tint']]
            mat.update(emissiveTexture=dict(index=texture),emissiveFactor=factor)
        # The NTT dot matrix has a dark backing. A transparent surround
        # on a printed route disc or an adhesive logo exposes the body.
        if (key in ROUTES or key=='mta_roundel') and png[25]==6:
            mat.update(alphaMode='MASK',alphaCutoff=.5)
        materials[key] = len(doc['materials'])
        doc['materials'].append(mat)
        return materials[key]

    def artwork(part,key):
        # A normal glTF material multiplies the texture by COLOR_0.
        # Blank simulator inserts have dark placeholder colors. Leave the
        # original color accessor on unprinted faces only.
        attrs = part['attributes'].copy()
        if 'TEXCOORD_0' not in attrs:
            raise ValueError(f'Missing UVs on {key}')
        attrs.pop('COLOR_0',None)
        return dict(part,attributes=attrs,material=material(key))

    for node in doc['nodes']:
        if 'mesh' not in node:
            continue
        key = node['name'].split('.')[0]
        mesh = doc['meshes'][node['mesh']]
        if key.startswith('door_'):
            parts = []
            for part in mesh['primitives']:
                if doc['materials'][part['material']]['name']!='paint':
                    parts.append(part)
                    continue
                # Several leaves share immutable index and UV accessors.
                pair = part['indices'],part['attributes']['TEXCOORD_0']
                if pair not in splits:
                    splits[pair] = list(door_ranges(doc,buf,part))
                for marked,index in splits[pair]:
                    run = dict(part,indices=index)
                    parts.append(artwork(run,'door_notices') if marked else run)
            mesh['primitives'] = parts
        else:
            if key=='storm_notices':
                key = 'door_notices'
            # SMEE keeps the native tessellated roundel. Newer cars also
            # have a dedicated print for this mark, with matching UVs.
            printed = ntt and key in ('ntt_placards','ntt_cab_labels','mta_roundel')
            if ntt and key.startswith('cab_') and (signs/f'{code}-{key}.png').is_file():
                glow.setdefault(key,.72)
            if printed or key in glow or key in SHARED or key in ART:
                mesh['primitives'] = [artwork(part,key) for part in mesh['primitives']]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--models',type=Path)
    parser.add_argument('--signs',type=Path,default=SIGNS)
    parser.add_argument('--out',type=Path)
    family = parser.add_mutually_exclusive_group()
    family.add_argument('--ntt',action='store_true',help='Export NTT cab and coach cars to nyc-ntt-lettered')
    family.add_argument('--pilot-4060',action='store_true',help='Export the early R211A comparison pair')
    args = parser.parse_args()
    if args.models is None:
        args.models = ROOT/'artifacts/nyc-4060-pilot' if args.pilot_4060 else MODELS
    if args.out is None:
        args.out = ROOT/'artifacts/nyc-4060-lettered' if args.pilot_4060 else NTT_OUT if args.ntt else OUT
    if args.out.resolve() in (args.models.resolve(),MODELS.resolve()):
        parser.error('Use a separate output directory to keep the simulator GLBs intact')
    args.out.mkdir(parents=True,exist_ok=True)
    manifest = {}
    classes = ('R211A',) if args.pilot_4060 else NTT if args.ntt else SERIES
    for code in classes:
        manifest[code] = {}
        for role in ('cab','coach'):
            name = f'{code}-pilot-{role}.glb' if args.pilot_4060 else f'{code}-{role}.glb'
            doc,buf = read_glb(args.models/name)
            letter(doc,buf,args.signs)
            write_glb(args.out/name,doc,buf)
            manifest[code][role] = name
            print(name,len(doc['images']),'packed images')
    publish(args.out/'manifest.json',(json.dumps(manifest,indent=2)+'\n').encode())


if __name__=='__main__':
    main()
