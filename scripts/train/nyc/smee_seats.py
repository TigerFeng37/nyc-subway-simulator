"""Fibreglass seating, vestibule guards and handrails on the three SMEE families.

The colour is an inset in an ivory moulding, including the upper part of
the back. One carrier spans a whole group, with a hard edge at each end.
Profiles here are in metres above the floor, in the finished car section.
"""
import math
from mesh import add, circle, cross, rounded, sub, unit
from smee_ceiling import height, limits, locker

SIDES = (-1,1)
STEEL, CHROME, DARK = 0x8c8e8e, 0xc3c3bf, 0x414447
AMBER, ORANGE, RED = 0xf9a42b, 0xea5c21, 0xda4229
SEAT_TOP = .836
NOSE = .493
RAIL = .526


def _shade(color, gain):
    return sum(min(255,round(((color>>k)&255)*gain))<<k for k in (0,8,16))


def _wall_inset(f,y):
    """Inward run at a wall fitting, measured from the unformed lining."""
    if not f.slope or y<=f.waist:
        return 0
    # The outer panel pivots about the waist. Its lining stays parallel
    # to it, one wall thickness inwards, measured along the normal.
    return f.slope*(y-f.waist)+(f.x-f.inner)*(math.hypot(1,f.slope)-1)


def _bucket_profile():
    """Section through the leading lip, seat pan, cove and back.

    Each row gives the height and depth of the ivory rim, the depth of
    the two hollows, the horizontal corner inset and a diffuse gain. Only
    the outline of the colour turns the corner. The carrier stays square.
    """
    # Quarter circles in the plane of the pan and the plane of the back.
    # The latter follows the slope of the shoulder, 1 in 5.7.
    for k in range(4):
        a = k*math.pi/6
        d = .017*(1-math.cos(a))
        yield (.444,.478-d,.045*d,0,.017*(1-math.sin(a)),1)
    yield from (
        (.439,.315,.015,0,0,.98), (.438,.199,.021,0,0,.93),
        (.441,.156,.018,.004,0,.89), (.452,.133,.013,.012,0,.86),
        (.474,.117,.006,.019,0,.88), (.509,.107,0,.023,0,.93),
        (.686,.076,0,.019,0,.98), (.754,.064,0,.013,0,1.00))
    for k in range(4):
        a = k*math.pi/6
        dy = .022*(1-math.sin(a))
        yield (.823-dy,.052+.176*dy,0,.18*dy,.022*(1-math.cos(a)),1)


PROFILE = tuple(_bucket_profile())


def _bank(m,f,p,span,colors):
    """One closed carrier. Coordinates are across, up and forward."""
    cream = 0xede2c8 if f.code=='R46' else 0xefe9d9
    pitch,half = span/len(colors),span/2
    # Keep the ivory divider full width through the bend. Both the
    # transverse pairs and the eight-place side banks use the same tooling.
    radius = pitch/2-(.0115 if f.code=='R46' else .010)
    face = m._prim('gel')
    origin = p(0,0,0)

    def column(center,t=0,plain=False):
        # Give the dish a horizontal tangent at either edge, so gel and
        # trim have the same normal there even in a travelling highlight.
        dish = 0 if plain else (1-t*t)**2
        slope = 0 if plain else 4*t*(1-t*t)
        section = [(y-a*dish,d-b*dish) for y,d,a,b,_,_ in PROFILE]
        path = [p(0,y,d) for y,d in section]
        tangent = [unit(sub(b,a)) for a,b in zip(path,path[1:])]
        for k,((y,d),(_,_,a,b,inset,_)) in enumerate(zip(section,PROFILE)):
            across = sub(p(radius-inset,a*slope,b*slope),origin)
            along = add(tangent[max(0,k-1)],tangent[min(k,len(tangent)-1)])
            yield p(center+t*(radius-inset),y,d),unit(cross(across,along))

    # Share the actual boundary positions, including every sample on the
    # quarter circles. There is no second coloured surface above the gel.
    rims = []
    previous = list(column(-half,plain=True))
    def bridge(current,finish):
        nonlocal previous
        rims.append((previous[0][0],previous[-1][0]))
        for k,((a,n),(b,v)) in enumerate(zip(previous,current)):
            c = _shade(finish,PROFILE[k][-1])
            u,w = face.vertex(a,n,c),face.vertex(b,v,c)
            if k:
                face.indices.extend((left,right,w,left,w,u))
            left,right = u,w
        m.count += 2*(len(PROFILE)-1)
        previous = current

    for j,color in enumerate(colors):
        center = (j+.5)*pitch-half
        bridge(list(column(center,-1)),cream)
        for t in (-.69,0,.69,1):
            bridge(list(column(center,t)),color)
    bridge(list(column(half,plain=True)),cream)
    rims.append((previous[0][0],previous[-1][0]))

    # The final strip at each end joins every edge along the cut-outs to
    # a single straight lip. This avoids T-junctions along the two longest
    # edges of the moulding, even at very shallow angles from the aisle.
    shell = [(.832,.046),(SEAT_TOP,.036),(SEAT_TOP,.012),(.831,.005),
             (.366,.005),(.366,.483),(.370,.490),(.378,NOSE),(.437,NOSE),(.443,.490)]
    for k,cap in ((1,shell[0]),(0,shell[-1])):
        rim = [pair[k] for pair in rims[::1 if k else -1]]
        a,b = p(half if k else -half,*cap),p(-half if k else half,*cap)
        for u,v in zip(rim,rim[1:]):
            m.tri(u,v,a,cream,'gel')
        m.tri(rim[0],a,b,cream,'gel')
    for i,(a,b) in enumerate(zip(shell,shell[1:])):
        c = _shade(cream,.65 if i in (3,4) else .88 if i==5 else 1)
        m.quad(p(-half,*a),p(half,*a),p(half,*b),p(-half,*b),c,'gel')
    outline = [(y,d) for y,d,*_ in PROFILE]+shell
    for side in SIDES:
        rim = [p(side*half,*q) for q in outline[::-side]]
        inner = p(side*half,.393,.019)
        for a,b in zip(rim,rim[1:]+rim[:1]):
            m.tri(inner,a,b,_shade(cream,.93),'gel')


def _socket(m,at,y,r1,r2,h,square=False):
    """Tapered brushed ferrule with its exposed annular face."""
    rim = ((1,1),(-1,1),(-1,-1),(1,-1)) if square else circle(8)
    pairs = [(at(y,r1*u,r1*v),at(y+h,r2*u,r2*v)) for u,v in rim]
    for (a,b),(c,d) in zip(pairs,pairs[1:]+pairs[:1]):
        m.quad(a,b,d,c,0xb5b6b2,'chrome')
    ring = [p[0 if r1<r2 else 1] for p in pairs]
    if r1>r2:
        ring.reverse()
    for k in range(2,len(ring)):
        m.tri(ring[0],ring[k-1],ring[k],STEEL,'chrome')


def _post(m,f,x,z,base=0):
    """Aisle stanchion, short hanger or the post over a transverse seat."""
    top = height(f,z)
    def at(y,u=0,v=0):
        return x+u,f.F+y,z+v
    short = base>1
    r = .014 if short else .018
    m.rod(at(base),at(top-.027),r,CHROME,n=8,caps=False)
    if not short:
        _socket(m,at,base,.030,.023,.023 if base else .034)
    _socket(m,at,top-.068,.021,.029,.068,square=f.code=='R68A')


def _divider(m,f,s,z):
    """Pullman's laminate partition has a rolled toe and a bright edging."""
    def p(u,y,d):
        return s*(f.inner-d),f.F+y,z+u
    def shape(inset):
        # Clockwise in the panel plane. Round just the low outside corner.
        r = .146-inset
        return [(_wall_inset(f,.855)+inset,.855-inset),(.523-inset,.855-inset)]+[
            (.377+r*math.cos(k*math.pi/12),.421-r*math.sin(k*math.pi/12))
            for k in range(7)]+[(inset,.275+inset),(inset,f.waist)]

    full,inner = shape(0),shape(.018)
    for sign in SIDES:
        u = sign*.013
        points = [p(u,y,d) for d,y in full]
        trim = [p(u*.92,y,d) for d,y in inner]
        for i,a in enumerate(points):
            m.quad(a,points[i-1],trim[i-1],trim[i],CHROME,'chrome')
        for i in range(2,len(trim)):
            m.tri(trim[0],trim[i-1],trim[i],0xffffff,'laminate')
        for y,d in ((.801,.066),(.394,.437)):
            m.rod(p(u*.9,y,d),p(sign*.015,y,d),.006,STEEL,n=6)
            m.quad(p(sign*.016,y-.001,d-.004),p(sign*.016,y+.001,d-.004),
                   p(sign*.016,y+.001,d+.004),p(sign*.016,y-.001,d+.004),DARK)
    for i,(d,y) in enumerate(full):
        d0,y0 = full[i-1]
        m.quad(p(-.013,y0,d0),p(.013,y0,d0),p(.013,y,d),p(-.013,y,d),CHROME,'chrome')
    # The flat divider upright has a cross tie secured to the door head.
    top = height(f,z)
    bar = rounded(0,.505,.026,.028,.004,n=1)
    for (u,d),(v,h) in zip(bar,bar[1:]+bar[:1]):
        m.quad(p(u,.855,d),p(v,.855,h),p(v,top,h),p(u,top,d),CHROME,'chrome')
    m.box(p(0,top-.034,.505),(.044,.068,.044),STEEL,'chrome')
    wall = _wall_inset(f,1.826)
    m.box(p(0,1.826,(wall+.505)/2),(.505-wall,.024,.020),STEEL,'chrome')
    m.rod(p(-.016,1.826,.505),p(.016,1.826,.505),.006,STEEL,n=6)


def _guard(m,f,s,z):
    """The R62/R68 tubular armrest drops diagonally to the aisle upright.
    The upright bends underneath the shell, returning towards the heater.
    """
    def p(d,y):
        return s*(f.inner-d),f.F+y,z
    def at(y,u=0,v=0):
        x,yy,zz = p(RAIL,y)
        return x+u,yy,zz+v
    top = height(f,z)
    path = [(.012,.361),(.447,.361),(.477,.365),(.503,.377),
            (.520,.396),(RAIL,.427),(RAIL,top-.030)]
    m.tube([p(d,y) for d,y in path],.015,CHROME,n=8,caps=False)
    m.rod(p(0,.361),p(.020,.361),.023,STEEL,n=7)
    wall = _wall_inset(f,.827)
    arm = [(wall+.004,.827),(.146,.827),(.184,.819),(.219,.796),
           (.395,.619),(.430,.596),(.461,.591),(RAIL,.591)]
    m.tube([p(d,y) for d,y in arm],.015,CHROME,n=8,caps=False)
    m.rod(p(wall-.002,.827),p(wall+.018,.827),.024,STEEL,n=7)
    _socket(m,at,top-.070,.020,.029,.070,square=f.code=='R68A')
    if f.code=='R68A':
        m.rod(p(RAIL,.564),p(RAIL,.618),.021,STEEL,n=7,caps=False)
        m.box(p(RAIL,1.881),(.034,.127,.035),CHROME,'chrome')


def _supports(m,at,span):
    """Two folded cantilevers bolted into the heater casing."""
    for sign in SIDES:
        u = sign*span*.343
        for y0,d0,y1,d1,c in ((.175,.097,.350,.399,STEEL),(.350,.399,.366,.399,DARK)):
            m.quad(at(u-.022,y0,d0),at(u+.022,y0,d0),at(u+.022,y1,d1),
                   at(u-.022,y1,d1),c)
        for v in (u-.022,u+.022):
            m.quad(at(v,.175,.097),at(v,.350,.399),at(v,.366,.399),at(v,.366,.097),DARK)


def _bench(m,f,s,mid,span,colors,guards):
    def at(u,y,d):
        return s*(f.inner-d),f.F+y,mid+s*u
    _bank(m,f,at,span,colors)
    m.box(at(0,.191,.049),(.096,.337,span-.042),0x4d4d49)
    # A pair of punched grilles for each section of the heater.
    groups = 4 if len(colors)>=5 else 2
    for i in range(groups):
        center = span*((i+.5)/groups-.5)
        for j in range(-7,8):
            u = center+.019*j
            m.quad(at(u-.006,.134,.099),at(u+.006,.134,.099),
                   at(u+.006,.274,.099),at(u-.006,.274,.099),0x202324,'rubber')
    _supports(m,at,span)
    for side in guards:
        z = mid+side*(span/2+.014)
        if f.code=='R46':
            _divider(m,f,s,z)
        else:
            _guard(m,f,s,z)
            # Square access latch on the end cheek above the returned rail.
            u = side*s*(span/2+.0015)
            m.quad(at(u,.411,.025),at(u,.411,.075),at(u,.496,.075),
                   at(u,.496,.025),STEEL)
            m.quad(at(u*1.001,.451,.043),at(u*1.001,.451,.057),
                   at(u*1.001,.458,.057),at(u*1.001,.458,.043),DARK)
    if len(colors)==8:
        # Two four-place mouldings. The join cuts through the front return.
        m.quad(at(-.001,.369,.494),at(.001,.369,.494),at(.001,.442,.494),
               at(-.001,.442,.494),0x938f83,'paint')


def _transverse(m,f,s,z,index):
    """Pairs face both ways below the window. The aisle post lands on the
    shared back, leaving an uninterrupted sight line through the glass.
    """
    # The moulded armrests are part of the inner skin in smee_sides.py.
    def side(u,y,d):
        return s*(f.inner-d),f.F+y,z+s*u

    width = .882
    x = s*(f.inner-.064-width/2)
    # Rolled lower pan and two tapered brackets under the back-to-back pairs.
    m.box(side(0,.183,.041),(.080,.334,.956),0x494a47)
    for facing in SIDES:
        def at(u,y,d):
            return x+facing*u,f.F+y,z+facing*d
        colors = [AMBER,AMBER]
        if f.code=='R68':
            colors[0 if facing==s else 1] = ORANGE
        elif index==1:
            colors = [ORANGE,ORANGE]
        _bank(m,f,at,width,colors)
        # Small fasteners on the exposed aisle cheek.
        v = -s*facing*(width*.5+.001)
        for y,d in ((.393,.034),(.396,.443),(.518,.062),(.749,.038)):
            m.quad(at(v,y-.005,d-.003),at(v,y-.003,d+.005),
                   at(v,y+.005,d+.003),at(v,y+.003,d-.005),STEEL)
        # A shallow saddle runs across the car under the seat.
        a,b = facing*s*.429,-facing*s*.406
        for d in (.16,.22):
            m.quad(at(a,.135,d),at(a,.346,d),at(b,.346,d),at(b,.314,d),DARK)
        m.quad(at(a,.135,.16),at(b,.314,.16),at(b,.314,.22),at(a,.135,.22),STEEL)
        underside = ((0,.323),(.145,.327),(.270,.336),(.398,.353),(.475,.366))
        for (d0,y0),(d1,y1) in zip(underside,underside[1:]):
            u = width/2-.006
            m.quad(at(-u,y0,d0),at(u,y0,d0),at(u,y1,d1),at(-u,y1,d1),0x928a78,'paint')
            for edge in (-u,u):
                m.quad(at(edge,y0,d0),at(edge,y1,d1),at(edge,.366,d1),
                       at(edge,.366,d0),0xb5a991,'paint')
    # Join the two mouldings without duplicating their shared back planes.
    def join(u,y,d):
        return x+u,f.F+y,z+d
    for v in (-width/2,width/2):
        m.quad(join(v,.366,-.005),join(v,.366,.005),join(v,.831,.005),
               join(v,.831,-.005),0x9b9081,'paint')
    for y in (.366,.831):
        m.quad(join(-width/2,y,-.005),join(width/2,y,-.005),join(width/2,y,.005),
               join(-width/2,y,.005),0x9b9081,'paint')
    _post(m,f,s*(f.inner-.842),z,SEAT_TOP)


def _priority_pair(m,f):
    """The 13th transverse pair on R68/A, below the end-wall poster.

    The window position is 41F in Berkovich et al., Figure 2(d). Its
    right-angle neighbour stops below the narrow sash. The short back
    has no stanchion and clears the storm-door handhold.
    """
    width = .878
    x = f.inner-width/2-.018
    def at(u,y,d):
        return x-u,f.F+y,f.end-.024-d
    _bank(m,f,at,width,(AMBER,AMBER))
    m.box(at(0,.210,.038),(width-.038,.305,.118),0x565754)
    _supports(m,at,width)


def _handrails(m,f,s,mids):
    a,b = limits(f,s)
    # On the R46 the inside edge of the laminate continues to the ceiling.
    x = s*(f.inner-(.505 if f.code=='R46' else RAIL))
    y = 1.885 if f.code.startswith('R62') else 1.915
    def at(z,h=y):
        return x,f.F+h,z
    if f.code.startswith('R62'):
        spans = [(a+.074,b-.074)]
        # Supports above the middle of each moulding, clear of the sash.
        for mid in mids:
            for q in SIDES:
                _post(m,f,x,mid+q*.835,y)
    else:
        spans = zip([a+.085]+[z+.835 for z in mids],[z-.835 for z in mids]+[b-.085])
    for lo,hi in spans:
        path = [(lo,height(f,lo)-.03),(lo,y+.074),(lo+.010,y+.037),
                (lo+.037,y+.010),(lo+.074,y),(hi-.074,y),
                (hi-.037,y+.010),(hi-.010,y+.037),(hi,y+.074),
                (hi,height(f,hi)-.03)]
        m.tube([at(z,h) for z,h in path],.016,CHROME,n=8,caps=False)
        for z in (lo,hi):
            _socket(m,lambda h,u,v:(x+u,f.F+h,z+v),height(f,z)-.066,
                    .022,.029,.066,square=f.code=='R68A')


def build(m,f):
    irt = f.code.startswith('R62')
    pullman = f.code=='R46'
    doors = f.doors
    mids = [(a+b)/2 for a,b in zip(doors,doors[1:])]
    for s in SIDES:
        _handrails(m,f,s,mids)
        for i,mid in enumerate(mids):
            half = (doors[i+1]-doors[i]-f.D)/2-.082
            if irt:
                # Surviving cars have individual replacements. Keep the
                # common adjacent orange-red and amber groups of the 3/6.
                colors = ((ORANGE,RED,AMBER,AMBER,AMBER,AMBER,RED,ORANGE)
                          if f.code=='R62' else
                          (ORANGE,RED,RED,RED,AMBER,AMBER,ORANGE,RED))
                _bench(m,f,s,mid,2*half,colors,SIDES)
            else:
                _transverse(m,f,s,mid,i)
                for sign in SIDES:
                    reach = .765
                    if f.code=='R68A':
                        colors = (ORANGE,)*3 if i!=1 else (AMBER,ORANGE,AMBER)
                    elif f.code=='R68':
                        colors = (AMBER,ORANGE,AMBER) if i!=1 else (ORANGE,)*3
                    else:
                        colors = (ORANGE,AMBER,ORANGE) if i!=1 else (ORANGE,)*3
                    _bench(m,f,s,mid+sign*(reach+half)/2,half-reach,colors,(sign,))
        for end in SIDES:
            cab = end<0 and f.cab
            if cab and irt:
                continue
            edge = (doors[0] if end<0 else doors[-1])+end*(f.D/2+.085)
            limit = f.start+.075 if cab else end*(f.end-(.78 if locker(f,s,end) else .25))
            end_pair = f.code.startswith('R68') and end>0
            count = 2 if cab or end_pair else 5 if pullman and end<0 else 3
            span = min(abs(limit-edge),count*(.431 if irt else .445))
            colors = (ORANGE,ORANGE) if end_pair else (AMBER,ORANGE,AMBER,ORANGE,AMBER)[:count]
            _bench(m,f,s,edge+end*span/2,span,colors,(-end,))

    if f.code.startswith('R68'):
        _priority_pair(m,f)
    # The R46's eight stanchions alternate alongside the central light.
    from smee_finish import saloon_posts
    for x,z in saloon_posts(f):
        _post(m,f,x,z)
