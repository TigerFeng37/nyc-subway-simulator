"""Soft contact tones for the SMEE cars, carried in their existing vertex colours.

Static occlusion follows the fixed furniture. No sunlight or cast shadow of a
moving door is baked into the asset. Both the inspector and the simulator can
change their lighting without adding a lightmap, a material or a draw call.
"""
from math import hypot
from mesh import Primitive


def shade(c,gain):
    if gain>=.999:
        return c
    return (round((c>>16)*gain)<<16) | (round((c>>8&255)*gain)<<8) | round((c&255)*gain)


def ramp(x):
    """Cubic falloff on a unit interval."""
    return 0 if x<=0 else 1 if x>=1 else x*x*(3-2*x)


def saloon_posts(f):
    irt = f.code.startswith('R62')
    pullman = f.code=='R46'
    for a,b in zip(f.doors,f.doors[1:]):
        for s in (-1,1):
            yield s*.27 if pullman else 0,(a+b)/2+s*(1.17 if irt else 1.62)
    if pullman:
        for end in (-1,1):
            yield -end*.27,(f.doors[0] if end<0 else f.doors[-1])+end*1.10


def deck(m,f,color):
    """Flat vinyl with a diffuse footprint under each bank and stanchion.

    The cab end is shortened by the bulkhead. The R62's last aisle bank
    ends at the folded corner cab. The wide cars have pairs projecting
    across the aisle under the main windows.
    """
    w,y,e = f.inner,f.F,f.end
    from smees import cab_setback
    front = -e+cab_setback(f)
    top = [(-w,y,front),(-w,y,e),(w,y,e),(w,y,front)]
    base = [(x,y-.18,z) for x,_,z in top]
    m.quad(*reversed(base),shade(color,.72),'floor')
    for i in range(4):
        m.quad(top[i-1],base[i-1],base[i],top[i],color,'floor')

    irt = f.code.startswith('R62')
    mids = [(a+b)/2 for a,b in zip(f.doors,f.doors[1:])]
    posts = list(saloon_posts(f))
    # Put a vertex on each post axis, both edges of every doorway and
    # either side of the cantilevered projecting pairs. Keep the rest sparse.
    across = {0,.10,.38,w-.68,w-.51,w-.25,w-.05,w}
    if f.code=='R46':
        across.add(.27)
    grid = sorted({s*x for x in across for s in (-1,1)})
    stations = {front,e,-e+.22,e-.22,e-.73}
    if f.cab:
        stations.update((f.start,f.start+.23,-e+.84))
    for _,z in posts:
        stations.update((z-.105,z,z+.105))
    for z in f.doors:
        for d in (.36,.668,.989):
            stations.update((z-d,z+d))
    if not irt:
        for z in mids:
            stations.update(z+d for d in (-.83,-.48,0,.48,.83))

    def occlusion(x,z):
        side = w-abs(x)
        door = min(abs(z-v) for v in f.doors)
        wall = ramp(1-side/.19)
        end = min(e-abs(z),abs(f.start-z))
        shade = .15*wall + .19*ramp(1-end/.36)
        if z>=f.start:
            seat = ramp((door-.40)/.63)
            if irt:
                if f.cab and z<f.doors[0]:
                    seat = 0
                if (x<0 and z>0) or (x>0 and z<0 and not f.cab):
                    seat *= ramp((e-abs(z)-.54)/.50)
            depth = .505
            if not irt:
                pair = min(abs(z-v) for v in mids)
                if f.code.startswith('R68') and x>0:
                    pair = min(pair,e-z)
                depth += .439*ramp((.83-pair)/.57)
            shade += seat*.47*ramp((depth+.22-side)/.52)
            for px,pz in posts:
                if abs(z-pz)<.14:
                    shade += .45*ramp(1-hypot(px-x,pz-z)/.127)
        else:
            # Fixed pedestal under the driver's chair and both cabinets.
            shade += .36*ramp(1-hypot((w+.368)/2-x,z+e-.823)/.47)
            shade += .34*ramp((.63-z-e)/.44)*ramp((abs(x)-.28)/.34)
        return 1-min(.67,shade)

    p = m._prim('floor')
    previous = None
    for z in sorted(stations):
        ids = [p.vertex((x,y,z),(0,1,0),shade(color,occlusion(x,z))) for x in grid]
        if previous:
            for i in range(1,len(ids)):
                a,b,c,d = previous[i-1],ids[i-1],ids[i],previous[i]
                p.indices.extend((a,b,c,a,c,d))
                m.count += 2
        previous = ids


def finish(m,f):
    """Shade the lower wall, truck recesses, ceiling returns and cab corners."""
    def gain(x,y,z,mat):
        y -= f.F
        d = f.inner-abs(x)
        if y<-.182:
            # The rim of a wheel and the outboard edges of the frame catch
            # more light than the inner draft gear or the back of a beam.
            return 1-.20*ramp((.37-d)*-2.4)-.16*ramp((y+.54)/.33)
        if y<0:
            return 1-.15*ramp(-y/.18)
        if y>2.19:
            return 1
        if f.slope:
            d -= max(0,y-f.waist)*f.slope
        if d<-.052:
            # Tonal roll-off below the step and at the upper drip rail.
            return 1-.105*ramp((.31-y)/.31)-.050*ramp((y-1.79)/.32)
        if z<f.start and f.cab:
            # The worn desk has deeper tone at the two wall junctions.
            front = z+f.end
            if front<.038 or x<.38:
                return 1
            return 1-.18*ramp((.235-front)/.18)-.17*ramp((.21-d)/.19)-.24*ramp((.33-y)/.33)
        if abs(z)>f.end-.19:
            return 1
        a = .285*ramp((.384-y)/.32)
        if mat=='gel':
            a += .096*ramp((.25-d)/.18)
        if mat in ('paint','steel','laminate'):
            a += .16*ramp((d+.060)/.06)*ramp((.56-d)/.31)*ramp((.95-y)/.61)
            a += .12*ramp((y-1.79)/.21)*ramp((.28-d)/.19)
            a += .095*ramp(1-min(abs(z-f.start),f.end-abs(z))/.28)
        return 1-min(.53,a)

    for name,parts in m.nodes.items():
        if name!='body' and not name.startswith('truck_'):
            continue
        for mat,src in parts.items():
            if mat not in ('steel','paint','laminate','gel','chrome'):
                continue
            dest = Primitive()
            lookup = [dest.vertex(p,n,shade(color,gain(*p,mat)),uv) for p,n,color,uv in src.vertices]
            dest.indices = [lookup[i] for i in src.indices]
            parts[mat] = dest
