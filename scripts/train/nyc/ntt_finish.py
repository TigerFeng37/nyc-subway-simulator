"""Soft contact tones for the NTT passenger space and running gear.

The door rows are independent on the two walls of a staggered B car. Use
each side's own layout to shade its floor and the average for centre posts.
No colour or shadow of a moving part is stamped on the fixed deck.
"""
from math import hypot
from mesh import Primitive, rounded
from smee_finish import ramp, shade


def deck(m,f,color):
    w,y,e=f.inner,f.F,f.end
    top=[(-w,y,-e),(-w,y,e),(w,y,e),(w,y,-e)]
    base=[(x,y-.18,z) for x,_,z in top]
    m.quad(*reversed(base),0x555555,'floor')
    for i in range(4):
        m.quad(top[i-1],base[i-1],base[i],top[i],0x676767,'floor')
    rows={s:f.door_centres(s) for s in (-1,1)}
    mid=[(l+r)/2 for l,r in zip(rows[-1],rows[1])]
    posts=[(a+b)/2 for a,b in zip(mid,mid[1:])]+[mid[-1]]
    if f.new or not f.cab:
        posts.append(mid[0])
    if f.pilot:
        posts=[mid[0],(mid[1]+mid[2])/2]
        if not f.cab:
            posts.append(mid[-1])
    columns={0,.09,.34,w-.721,w-.530,w-.358,w-.058,w}
    grid=sorted({s*x for s in (-1,1) for x in columns})
    stations={-e,-e+.24,e-.24,e}
    if f.cab:
        stations.update((f.start-.32,f.start,f.start+.27))
    for z in posts:
        stations.update((z-.092,z,z+.092))
    if f.pilot and f.cab:
        stations.update((e-.692,e-.600,e-.508))
    for z in (*rows[-1],*rows[1]):
        stations.update(z+s*(f.D/2+offset) for offset in (-.22,.038,.312) for s in (-1,1))
    if f.code=='R211T':
        end=e-.536
        stations.update((end-.34,end))
        if not f.cab:
            stations.update((-end+.34,-end))

    def tone(x,z):
        side=w-abs(x)
        end=min(e-abs(z),abs(f.start-z))
        occ=.14*ramp(1-side/.24)+.20*ramp(1-end/.37)
        if z>=f.start:
            door=min(abs(z-v) for v in rows[-1 if x<0 else 1])
            seat=ramp((door-f.D/2+.17)/.48)
            if f.cab and z<f.doors[0]:
                seat=0
            if f.code=='R211T' and (z>0 or not f.cab):
                occ+=.23*ramp((abs(z)-e+.84)/.35)*ramp((abs(x)-.44)/.25)
            occ+=seat*.36*ramp((.75-side)/.36)
            if abs(x)<.18:
                dist=min(hypot(x,z-post) for post in posts)
                occ+=.27*ramp(1-dist/.142)
            if f.pilot and f.cab:
                occ+=.27*ramp(1-hypot(abs(x)-.710,z-e+.600)/.142)
        else:
            occ+=.24*ramp((.96-z-e)/.75)
        return shade(color,1-min(.62,occ))

    p=m._prim('floor')
    prev=None
    for z in sorted(stations):
        row=[p.vertex((x,y,z),(0,1,0),tone(x,z)) for x in grid]
        if prev:
            for a,b,c,d in zip(prev,row,row[1:],prev[1:]):
                p.indices.extend((a,b,c,a,c,d))
                m.count+=2
        prev=row
    if f.code=='R160':
        for side in (-1,1):
            for z in rows[side]:
                arrow_patch(m,f,side,z)


def arrow_patch(m,f,side,z):
    """Refurbishment only. Two gold arrows point in, centre points out."""
    def p(x,u,h):
        return side*(f.inner-.29+x),f.F+h,z+u
    panel=[p(x,u,.0016) for x,u in rounded(0,0,.347,f.D-.04,.064,4)]
    if side>0:
        panel.reverse()
    for i in range(2,len(panel)):
        m.tri(panel[0],panel[i-1],panel[i],0x969696,'floor')
    for i in (-1,0,1):
        a,b=(-.8,-i*.60) if i else (1,0)
        def mark(x,u):
            return p(x*a-u*b,i*.422+x*b+u*a,.0028)
        for pts in (((-.102,-.022),(.051,-.022),(.051,.022),(-.102,.022)),
                    ((.108,0),(.006,.097),(-.022,.070),(.045,0)),
                    ((.108,0),(.006,-.097),(-.022,-.070),(.045,0))):
            m.quad(*(mark(*point) for point in pts),0xF7A638,'paint')


def finish(m,f):
    def gain(pos):
        x,y,z=pos
        y-=f.F
        if y<-.182:
            depth=f.inner-abs(x)
            return 1-.27*ramp((depth-.25)/.67)-.18*ramp((y+.53)/.36)
        if y>2.215:
            return 1
        if y<0:
            return 1-.10*ramp(-y/.18)
        inset=(y-f.waist)*f.slope if f.slope and y>f.waist else 0.
        if f.new and y<f.waist:
            inset=(f.waist-y)*f.lower_slope
        d=f.inner-abs(x)-inset
        if abs(z)>f.end-.06 and (f.code!='R211T' or f.cab and z<0):
            return 1
        if d<-.053:
            return 1-.065*ramp((.28-y)/.32)-.048*ramp((y-1.87)/.32)
        occ=.27*ramp((.406-y)/.35)
        occ+=.096*ramp((y-1.85)/.23)*ramp((.31-d)/.30)
        occ+=.084*ramp(1-min(abs(z-f.start),f.end-abs(z))/.34)
        if z<f.start and f.cab:
            occ+=.11*ramp(1-d/.18)
        if f.code=='R211T' and (z>0 or not f.cab):
            occ+=.16*ramp((abs(z)-f.end+.54)/.40)*ramp((abs(x)-.48)/.26)
        return 1-min(.56,occ)

    for node,parts in m.nodes.items():
        if node!='body' and not node.startswith(('truck_','drawgear_','wheelset_')):
            continue
        for mat,src in parts.items():
            if mat not in ('steel','paint','chrome','rubber'):
                continue
            dest=Primitive()
            lookup=[dest.vertex(p,n,shade(c,gain(p)),uv) for p,n,c,uv in src.vertices]
            dest.indices=[lookup[i] for i in src.indices]
            parts[mat]=dest
