"""Compare the exported R211 cab envelopes at a shared orthographic scale.

python3 -B scripts/train/nyc/reference/r211_profile.py --before /path/to/prior/models
The two directories must each contain R211A-cab.glb. Uses only Python and Pillow.
"""
from argparse import ArgumentParser
from array import array
from hashlib import sha256
from math import atan, ceil, degrees, dist, hypot
from pathlib import Path
from struct import Struct, unpack_from
import json

from PIL import Image, ImageDraw, ImageFilter, PngImagePlugin

from catalog import ART, FLEET
from profile_review import font

INK, GRAY, PAPER, RULE = '#101820', '#445363', '#ffffff', '#c2ccd4'
OLD, NEW = '#c25106', '#004db5'
SCALE = 280                       # pixels per metre in both elevations
WIDTH, HEIGHT = 2600, 1976
MARGIN, CENTRE, SIDE = 78, 677, 1410
FLOOR = 1100
LEVELS = (.050, .750, 2.020)
# Estimated from the two supplied illustrations. Front x=599..1393 at the
# waist spans 3.048 m. Front y=1050..372 and side y=1154..115 span 2.512 m.
# Sidewall fit uses 40 and 94 mm of inset per metre from the waist. Glass
# bounds are approximate, measured at the visible aperture inside the seal.
WIDTH_FIT = (2992, 3048, 2809)
PANE_FIT = (750, 1400, 770, 170)


def model(folder):
    """Read the indexed, interleaved triangles emitted by nyc/mesh.py."""
    raw = (folder/'R211A-cab.glb').read_bytes()
    n = unpack_from('<I', raw, 12)[0]
    doc = json.loads(raw[20:20+n])
    spec = doc['scenes'][0]['extras']
    assert spec['code'] == 'R211A' and spec['variant'] == 'cab'

    def view(i):
        a = doc['accessors'][i]
        b = doc['bufferViews'][a['bufferView']]
        start = 28+n+b.get('byteOffset', 0)+a.get('byteOffset', 0)
        return a, start, b.get('byteStride')

    data = []
    for node in doc['nodes']:
        name = node['name']
        if name not in ('body','mta_roundel') and not name.startswith('door_L1_'):
            continue
        ox, oy, oz = node['translation']
        for part in doc['meshes'][node['mesh']]['primitives']:
            material = doc['materials'][part['material']]['name']
            a, start, stride = view(part['attributes']['POSITION'])
            c, tint, _ = view(part['attributes']['COLOR_0'])
            assert a['componentType'] == 5126 and c['componentType'] == 5123
            point, rgb = Struct('<3f'), Struct('<3H')
            verts = []
            for i in range(a['count']):
                x, y, z = point.unpack_from(raw, start+i*stride)
                r, g, b = rgb.unpack_from(raw, tint+i*8)
                shade = ((.2126*r+.7152*g+.0722*b)/65535)**.4545
                verts.append((x+ox, y+oy-spec['floor'], z+oz+spec['length']/2, shade))
            a, start, _ = view(part['indices'])
            idx = unpack_from('<'+str(a['count'])+{5123:'H', 5125:'I'}[a['componentType']], raw, start)
            for i in range(0, len(idx), 3):
                p, q, r = (verts[j] for j in idx[i:i+3])
                data.append((material, p, q, r))
    return spec, data, sha256(raw).hexdigest()


def edges(triangles):
    for mat, a, b, c in triangles:
        if max(a[1], b[1], c[1]) >= 0:
            yield a, b
            yield b, c
            yield c, a


def width_at(lines, h):
    """Find both extremes at an exact horizontal plane, independent of image DPI."""
    xs = [p[0]+(h-p[1])/(q[1]-p[1])*(q[0]-p[0]) for p, q in lines
          if p[1] <= h < q[1] or q[1] <= h < p[1]]
    return max(xs)-min(xs)


def envelope(lines, axis, coord, start, stop, sign=1):
    """Outermost triangle edge along each half-pixel scan line, in metres."""
    step = 2*SCALE
    levels = [-1e9]*(round((stop-start)*step)+1)
    for p, q in lines:
        if p[axis] > q[axis]:
            p, q = q, p
        a, b = (p[axis]-start)*step, (q[axis]-start)*step
        i, j = max(0, ceil(a)), min(len(levels), ceil(b))
        if i >= j:
            continue
        slope = (q[coord]-p[coord])/(b-a)
        for k in range(i, j):
            levels[k] = max(levels[k], sign*(p[coord]+(k-a)*slope))
    return [(start+i/step, sign*v) for i, v in enumerate(levels) if v > -1e9]


def windscreen(data):
    # The screen and driver glazing are two separate triangulated panes.
    # Use the driver side. The cab door glass and side sash are outside this box.
    glass = {p[:3] for mat, *tri in data if mat == 'glass' for p in tri if p[0] > .4}
    # Locate the pane relative to its leading edge. Both the body setback
    # and the sweep of the screen change between the two exports.
    lead = min(z for _,_,z in glass)
    pts = {p for p in glass if p[2]-lead < .25}
    x, y, z = zip(*pts)
    return pts, (max(x)-min(x), max(y)-min(y), min(y), max(z)-min(z))


def hull(points):
    """Convex outline of a projected, rounded windscreen."""
    def half(seq):
        line = []
        for p in seq:
            while len(line) >= 2:
                a, b = line[-2:]
                if (b[0]-a[0])*(p[1]-a[1]) > (b[1]-a[1])*(p[0]-a[0]):
                    break
                line.pop()
            line.append(p)
        return line
    pts = sorted(set(points))
    return half(pts)[:-1]+half(reversed(pts))


def elevation(data, lateral, width, height, x0, y0):
    """Parallel projection with flat lighting and depth-tested hidden surfaces."""
    factor = 2
    w, h = width*factor, height*factor
    zbuf = array('f', [100.0])*(w*h)
    pixels = bytearray([255])*(w*h)
    scale = factor*SCALE

    def screen(p):
        x, y, z, _ = p
        return x0*factor+(z if lateral else -x)*scale, y0*factor-y*scale, x if lateral else z

    for mat, a, b, c in data:
        if lateral and min(a[2], b[2], c[2]) > width/SCALE:
            continue
        (x0a, ya, za), (xb, yb, zb), (xc, yc, zc) = sorted(map(screen, (a,b,c)), key=lambda v:v[1])
        ylo, yhi = max(0, ceil(ya)), min(h, ceil(yc))
        if ylo >= yhi:
            continue
        u, v, r = xb-x0a, yb-ya, zb-za
        p, q, s = xc-x0a, yc-ya, zc-za
        det = u*q-p*v
        if abs(det) < 1e-7:
            continue
        dzdx, dzdy = (r*q-s*v)/det, (u*s-r*p)/det
        light = (.84+scale*(.39*dzdy-.25*dzdx))/hypot(1, scale*dzdy, scale*dzdx)
        tone = {'glass':.34, 'light':.95}.get(mat, a[3])
        gray = round(max(42, min(242, 56+tone*136+light*46)))
        for y in range(ylo, yhi):
            left = x0a+p*(y-ya)/q
            right = x0a+u*(y-ya)/v if y < yb else xb+(xc-xb)*(y-yb)/(yc-yb)
            if left > right:
                left, right = right, left
            lo, hi = max(0, ceil(left)), min(w, ceil(right))
            depth = za+dzdy*(y-ya)+dzdx*(lo-x0a)
            for k in range(w*y+lo, w*y+hi):
                if depth < zbuf[k]:
                    pixels[k], zbuf[k] = gray, depth
                depth += dzdx
    plane = Image.frombytes('L', (w,h), bytes(pixels))
    plane = plane.resize((width,height), Image.Resampling.LANCZOS)
    plane = plane.filter(ImageFilter.UnsharpMask(radius=1.5, percent=112, threshold=4))
    return plane.convert('RGB')


def dash(draw, points, color=OLD, width=4, length=16):
    """Fixed dash pitch even over densely sampled curved contours."""
    ink, remaining = True, length
    for a,b in zip(points, points[1:]):
        d = dist(a,b)
        pos = 0
        while pos < d:
            nxt = min(d, pos+remaining)
            if ink:
                segment = [tuple(p+(q-p)*t/d for p,q in zip(a,b)) for t in (pos, nxt)]
                draw.line(segment, color, width)
            remaining -= nxt-pos
            if remaining < 1e-7:
                ink = not ink
                remaining = length if ink else length*.65
            pos = nxt


def build(before, after, out):
    old, new = model(before), model(after)
    assert old[0]['length'] == new[0]['length'] and old[0]['floor'] == new[0]['floor']
    sheet = Image.new('RGB', (WIDTH, HEIGHT), PAPER)
    pen = ImageDraw.Draw(sheet)
    def label(x,y,text,size=29,color=INK,bold=False,align='l'):
        pen.text((x,y), text, color, font(size,bold), anchor=align+'s')
    def line(x,y,r,b,color=RULE,w=2):
        pen.line((x,y,r,b),color,w)
    end = WIDTH-MARGIN
    pen.rectangle((0,0,WIDTH,204),INK)
    line(MARGIN,25,end,25,PAPER,6)
    label(MARGIN,76,'NYC Subway Sim     /     B Division',33,PAPER,True)
    label(MARGIN,165,'R211 body profile',80,PAPER,True)
    label(end,77,'R211A     /     Cab car',33,PAPER,True,'r')
    label(end,161,'Orthographic elevations     /     Dimensions in mm',32,PAPER,False,'r')
    label(MARGIN,285,'Front',47,INK,True)
    label(1340,285,'Cab side',47,INK,True)
    dash(pen,[(1890,274),(1977,274)],width=5)
    label(1995,285,'Before',34,OLD,True)
    line(2200,274,2290,274,NEW,5)
    label(2308,285,'Revised',34,NEW,True)
    line(MARGIN,314,end,314)
    top, bottom = 325, 1472
    for side, start, center, right in ((False, MARGIN, CENTRE, 1280),(True, 1330, SIDE, end)):
        sheet.paste(elevation(new[1],side,right-start,bottom-top,center-start,FLOOR-top),(start,top))
    line(1300,337,1300,bottom-8,'#d7dfe4',2)
    line(MARGIN, FLOOR+new[0]['floor']*SCALE,end, FLOOR+new[0]['floor']*SCALE, INK,3)
    for h in LEVELS+(new[0]['height']-new[0]['floor'],):
        y = FLOOR-h*SCALE
        label(MARGIN,y-13,f'+{round(h*1000):,}',26,GRAY,True)
        line(MARGIN,y,CENTRE-1.54*SCALE,y,GRAY)
        line(CENTRE+1.54*SCALE,y,1278,y,GRAY)
    label(MARGIN,1401,'Rail',27,GRAY,True)
    rows = []
    for index, (_, data, _) in enumerate((old,new)):
        lines = list(edges(data))
        fg = NEW if index else OLD
        def stroke(pts):
            if index:
                pen.line(pts,fg,5,joint='curve')
            else:
                dash(pen,pts,fg)
        def front(x,y):
            return CENTRE-x*SCALE, FLOOR-y*SCALE
        def side(z,y):
            return SIDE+z*SCALE, FLOOR-y*SCALE
        # Join the side and roof traces in their overlap, without imposing
        # symmetry. At the roof, trace the highest point at each lateral offset.
        for sign in (-1,1):
            outer = ((a,b) for a,b in lines if max(sign*a[0],sign*b[0]) > 1.16)
            flank = envelope(outer,1,0,.05,2.512,sign)
            stroke([front(x,y) for y,x in flank if abs(x)>1.16])
        upper = [(a,b) for a,b in lines if max(a[1],b[1]) > 2.04]
        roof = envelope(upper,0,1,-1.18,1.18)
        stroke([front(x,y) for x,y in roof])
        crown = envelope(upper,2,1,0,(end-SIDE)/SCALE)
        stroke([side(z,y) for z,y in crown if y>2.04])
        pane, dimensions = windscreen(data)
        for project, axis in ((front,0),(side,2)):
            edge = hull([project(p[axis],p[1]) for p in pane])
            stroke(edge+[edge[0]])
        peak = max(max(a[1],b[1]) for a,b in upper)
        rows.append(([width_at(lines,h) for h in LEVELS]+[peak],dimensions))

    def table(x, w, title, names, values, targets):
        cols = (x+w-430,x+w-226,x+w)
        label(x,1556,title,35,INK,True)
        for xx, head, col in zip(cols, ('Before','Revised','Drawing*'), (OLD,NEW,GRAY)):
            label(xx,1556,head,30,col,True,'r')
        line(x,1576,x+w,1576,INK,4)
        for i,name in enumerate(names):
            y = 1624+60*i
            label(x,y,name,32)
            for xx, number, col in zip(cols, (round(values[0][i]*1000),round(values[1][i]*1000),targets[i]),(OLD,NEW,GRAY)):
                label(xx,y,f'{number:,}',33,col,col==NEW,'r')
            line(x,y+16,x+w,y+16)
    table(MARGIN,1180,'Body envelope',
          ('Width at sill  /  +50','Width at waist  /  +750','Width at shoulder  /  +2,020','Height above floor'),
          [r[0] for r in rows], WIDTH_FIT+(2512,))
    table(1340,end-1340,'Driver windshield',
          ('Front width','Height','Base above floor','Outer edge setback'),
          [r[1] for r in rows], PANE_FIT)
    sill, waist, shoulder, _ = rows[1][0]
    lower = degrees(atan((waist-sill)/(2*(LEVELS[1]-LEVELS[0]))))
    upper = degrees(atan((waist-shoulder)/(2*(LEVELS[2]-LEVELS[1]))))
    label(1258,283,f'Revised tilt from vertical     /     Lower {lower:.2f}°     /     Upper {upper:.2f}°',30,GRAY,False,'r')
    label(MARGIN,1893,'* Drawing values are estimates scaled to the model’s waist width and roof height. Heights start at the passenger floor.',29,GRAY)
    label(MARGIN,1940,'The gray elevations show the revised mesh. The outlines trace the body, roof and driver’s glass at the same scale.',29,GRAY)
    meta = PngImagePlugin.PngInfo()
    meta.add_itxt('Title','NYC Subway Sim — R211A body profile')
    for role, (spec, _, digest), values in zip(('before','revised'),(old,new),rows):
        meta.add_itxt(role, json.dumps(dict(file='R211A-cab.glb',sha256=digest,measurements_m=values)))
        print(role,[[round(v*1000,1) for v in row] for row in values])
    out.mkdir(parents=True,exist_ok=True)
    path=out/'NYC-R211-Profile.png'
    sheet.save(path,pnginfo=meta)
    print(path)


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--before',type=Path,required=True)
    parser.add_argument('--after',type=Path,default=FLEET)
    parser.add_argument('--out',type=Path,default=ART)
    args = parser.parse_args()
    build(args.before,args.after,args.out)
