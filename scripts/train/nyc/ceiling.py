"""Roof sheet, vent channels, saloon coves, ad cards and door displays."""
import math
from mesh import circle, rounded
import smee_ceiling

SIDES = (-1, 1)
ALLOY = 0xBBC1C4
LIP = 0x858E95
SEAL = 0x343A41
BLACK = 0x171C20
IRT_ARC = ('R142', 'R142A', 'R188')
FIND = ('R160', 'R160A', 'R160B', 'R179')


def liner_height(f):
    """Height from finished floor to the upper liner."""
    if f.old:
        return smee_ceiling.high(f)
    if f.code=='R142' or f.code.startswith('R160'):
        return 84.5*.0254
    if f.code in ('R142A','R188','R143'):
        return 86.5*.0254
    return 2.25


def bezel(m, point, width, height, radius, rim, paint):
    """Folded return, brushed casing and inner gasket surrounding a screen."""
    def ring(d, depth):
        shape = rounded(0, height/2, width-2*d, height-2*d, radius-d, 2)
        return [point(u,v,depth) for u,v in shape]

    rim0 = ring(.001, .0008)
    for d, depth, shade, material in (
        (.006, .009, rim, 'steel'),
        (.014, .009, paint, 'paint'),
        (.019, .006, 0x24292B, 'rubber')
    ):
        rim1 = ring(d, depth)
        for i in range(len(rim1)):
            m.quad(rim0[i-1],rim0[i],rim1[i],rim1[i-1],shade,material)
        rim0 = rim1
    for i in range(2, len(rim0)):
        m.tri(rim0[0],rim0[i-1],rim0[i],BLACK,'paint')


# Drop from the high saloon liner to the underside of each end HVAC bay.
R211_DROP = .188
LOW_SOFFIT = 79.5*.0254
R160_PACK_LENGTH = 3.37


def _r211_aisle(m, f, z):
    """A single recessed LED strip in the inboard face of an HVAC plenum."""
    top = f.F+liner_height(f)
    side = 1 if z>0 else -1
    # The black fascia widens into the folded stainless soffit. A brushed
    # reveal traces the two upper corners back up to the high ceiling.
    def p(x,v,d=0):
        return (side*x,top-v,z+side*d)

    def strip(a,b,color,mat='steel'):
        for i in range(1,len(a)):
            m.quad(a[i-1],a[i],b[i],b[i-1],color,mat)

    profile = [(.578,.009),(.609,.011),(.634,.018),(.660,.032),
               (.785,.135),(.805,.147),(.823,.151),(.833,.152)]
    for s in SIDES:
        # Close the pale swept corners against the light coves.
        rim = [p(s*x,v) for x,v in profile]
        edge = [p(s*x,v-.009,.004) for x,v in profile]
        strip(rim,edge,0xCFD2D3)
        strip(edge,[p(s*x,0,.004) for x,v in profile],0xE2E5E6,'paint')
        strip(rim,[p(s*x,R211_DROP-.009) for x,v in profile],0x11141B,'paint')
        m.quad(p(s*.833,0,.004),p(s*.844,0),p(s*.844,.167),p(s*.833,.152),ALLOY)
        m.quad(p(s*.833,.152),p(s*.844,.167),p(s*.844,R211_DROP),p(s*.833,R211_DROP),LIP)
    for a,b,c in ((0,.009,ALLOY),(.009,R211_DROP-.009,0x11141B),
                  (R211_DROP-.009,R211_DROP,0xCDD1D2)):
        w = .833 if b==R211_DROP else .578
        m.quad(p(-w,a),p(w,a),p(w,b),p(-w,b),c,'paint' if a==.009 else 'steel')
    # Enamel, rubber gasket, dark lens, then the live six-to-one insert.
    # Everything is flush with the bulkhead, with no sign on its back.
    for w,h,d,color,mat in ((.569,.070,.001,0x34383B,'steel'),(.566,.067,.002,0x06090B,'rubber'),
                            (.561,.064,.003,0x121B20,'paint')):
        a,b = R211_DROP/2-h,R211_DROP/2+h
        m.quad(p(-w,a,-d),p(w,a,-d),p(w,b,-d),p(-w,b,-d),color,mat)
    m.sign('display_aisle',p(0,R211_DROP/2,-.004),.756,.126,(0,0,-side))


def _r211_disc(m,x,y,z,drop,r,shade,mat='chrome',n=12):
    """Flush-mounted cover. The panel above closes the hidden face."""
    m.rod((x,y,z),(x,y-drop,z),r,shade,mat,n,caps=False)
    rim=[(x+r*u,y-drop,z+r*v) for u,v in circle(n)]
    for i in range(2,n):
        m.tri(rim[0],rim[i-1],rim[i],shade,mat)


def _r211_sensors(m, f, z):
    """Ceiling camera and white sensor housings on solid cover plates."""
    side = 1 if z>0 else -1
    top = f.F+liner_height(f)
    # One pair straddles the high service hatch. A third dome sits
    # beyond the display on the low panel, clear of the return slats.
    for x,y,u,dark in ((side*.172,top,z-side*.369,True),
                       (-side*.172,top,z-side*.369,False),
                       (side*.423,top-R211_DROP,z+side*.253,False)):
        _r211_disc(m,x,y,u,.011,.065,ALLOY)
        _r211_disc(m,x,y-.011,u,.015,.058,0xe4e4e2,'paint')
        r = .042 if dark else .025
        def dome(i,j):
            angle = i*math.pi/8
            radius = r*math.cos(angle)
            return (x+radius*math.cos(j*math.pi/6),
                    y-.026-r*math.sin(angle),
                    u+radius*math.sin(j*math.pi/6))
        for i in range(4):
            for j in range(12):
                m.quad(dome(i,j),dome(i,j+1),dome(i+1,j+1),dome(i+1,j),
                       BLACK if dark else 0xa7aaac,'paint')


def _r211_fixing(m,x,y,z,r):
    """Countersunk quarter-turn with a bright tapered head and dark socket."""
    # Only the three larger fasteners on the leading edge of the sill have
    # exposed washers. The smaller screws sit directly in their covers.
    washer=r>.008
    count=8 if washer else 6
    def ring(radius,drop):
        return [(x+r*radius*u,y-r*drop,z+r*radius*v) for u,v in circle(count)]
    last=ring(1,0)
    if washer:
        edge=ring(.84,.15)
        for i in range(count):
            m.quad(last[i-1],last[i],edge[i],edge[i-1],0x313438)
        last=edge
    socket=ring(.51,.40)
    for i in range(count):
        m.quad(last[i-1],last[i],socket[i],socket[i-1],0xd2d6d7,'chrome')
    for i in range(2,count):
        m.tri(socket[0],socket[i-1],socket[i],0x515459)


def _r211_lining(m, f):
    """R211A 4070 ceiling, paired slot diffusers and long banks of LEDs.

    Coordinates are in the unfolded section before the side inclination.
    The high central panel terminates at the two HVAC bulkheads.
    """
    e, top = f.end, f.F+liner_height(f)
    coat, edge, slot = 0xEEEFF1, 0xB7BEC6, 0x44484D
    # Longitudinal slots terminate against the two black fascias.
    left, right = (_aisle_position(f,s) for s in SIDES)
    def panel(x0,x1,z0,z1,c,drop=0,mat='paint'):
        y = top-drop
        m.quad((x0,y,z0),(x1,y,z0),(x1,y,z1),(x0,y,z1),c,mat)

    def fold(s,a,b,c,z0=-e,z1=e,mat='steel'):
        xa,ya = s*a[0],top-a[1]
        xb,yb = s*b[0],top-b[1]
        if s<0:
            z0,z1 = z1,z0
        m.quad((xa,ya,z0),(xb,yb,z0),(xb,yb,z1),(xa,ya,z1),c,mat)

    panel(-.254,.254,left,right,coat)
    for s in SIDES:
        # Three narrow, deep channels. The backing and angled vanes sit
        # above the plane of the covers, in a gap in the central ceiling.
        for k in range(3):
            x = .254+k*.032
            fold(s,(x,0),(x+.005,-.014),LIP,left,right)
            fold(s,(x+.005,-.014),(x+.018,-.014),slot,left,right)
            fold(s,(x+.018,-.014),(x+.021,0),edge,left,right)
            fold(s,(x+.021,0),(x+.032,0),0xD9DADD,left,right)
        fold(s,(.350,0),(.844,0),coat,left,right,'paint')
        fold(s,(.356,.001),(.360,.001),0x92989F,left,right)

    # Transverse joints and flush latches in the access panels.
    for k in range(1,8):
        z = left+(right-left)*k/8
        panel(-.844,.844,z-.003,z+.003,0xA4A7AC,.0015)
        for s in SIDES:
            x = s*.798
            panel(x-.011,x+.011,z+.017,z+.041,LIP,.002)
            panel(x-.008,x+.008,z+.020,z+.038,edge,.003,'steel')

    # Each equipment bay runs continuously from its aisle display to the
    # partition, end wall or open-gangway header. Retain the high cab liner.
    if f.cab:
        panel(-.844,.844,-e,f.start,coat)
    reach = e-.555 if f.code=='R211T' else e+.025
    top -= R211_DROP
    for a,b,center in ((f.start if f.cab else -reach,left,f.doors[0]),
                       (right,reach,f.doors[-1])):
        for s in SIDES:
            fold(s,(.844,-R211_DROP),(.844,-.013),edge,a,b)
            fold(s,(.844,-.013),(.833,0),ALLOY,a,b)
            fold(s,(.833,0),(.805,0),0xC4CACD,a,b)
        # Recessed return, brushed service doors, seams and quarter turns.
        z0,z1 = center-.290,center+.290
        w = .563
        for lo,hi in ((a,z0),(z1,b)):
            panel(-.805,.805,lo,hi,0xD8DADB,mat='steel')
            mid=(lo+hi)/2
            panel(-.805,.805,mid-.002,mid+.002,0x656C73,.001)
            for x in (-.743,.743):
                for z in (mid-.041,mid+.041):
                    _r211_disc(m,x,top,z,.003,.008,LIP,n=8)
        panel(-w,w,z0,z1,SEAL,-.025)
        for s in SIDES:
            panel(*sorted((s*w,s*.805)),z0,z1,0xD8DADB,mat='steel')
            fold(s,(w,0),(w,-.025),LIP,z0,z1)
            fold(s,(w,.002),(w+.018,.002),edge,z0-.017,z1+.017)
        for z in (z0,z1):
            m.quad((-w,top,z),(w,top,z),(w,top+.025,z),(-w,top+.025,z),LIP)
            panel(-w,w,z-.009,z+.009,edge,.002,'steel')
        for k in range(23):
            z = z0+(k+.2)*(z1-z0)/23
            panel(-w,w,z,z+.008,0xC0C4C7,-.003,'steel')
            m.quad((-w,top+.003,z+.008),(w,top+.003,z+.008),
                   (w,top+.009,z+.012),(-w,top+.009,z+.012),0x858C92)
        for x in (-.524,0,.524):
            panel(x-.008,x+.008,z0,z1,edge,.001,'steel')
        # Mount the upper loop socket on a solid boss across the slats.
        m.rod((0,top+.003,center),(0,top-.002,center),.069,ALLOY,n=20)
        for x in (-.673,.673):
            for z in (z0-.063,z1+.063):
                panel(x-.018,x+.018,z-.025,z+.025,edge,.001,'steel')
                panel(x-.003,x+.003,z-.011,z+.011,slot,.002)
    top += R211_DROP

    for s in SIDES:
        # A polished return separates the ceiling from the light boxes.
        # The last strip abuts the upper edge of the sloping display cases.
        profile = [(.844,0),(.858,.006),(.866,.016),(.876,.017),
                   (.881,.006),(.958,.006),(.970,.014),(.975,.014)]
        for p,q,c in zip(profile,profile[1:],(edge,LIP,SEAL,LIP,ALLOY,edge,LIP)):
            fold(s,p,q,c)
        # Terminate the sloping outer return at every LCD. A continuous
        # extrusion would intersect the glass, especially where the cab
        # shell tapers. The outer lip steps inward over the deeper case.
        lens=[(.975,.014),(.990,.016),(1.152,.023)]
        doors=f.door_centres(s)
        half=(f.D+.11)/2
        for a,b in zip((-e,*doors),(*doors,e)):
            for p,q in zip(lens,lens[1:]):
                fold(s,p,q,0xF2F6FF,a,b,'light')
            lo=a+half if a>-e else a
            hi=b-half if b<e else b
            fold(s,lens[-1],(1.209,.026),0xF2F6FF,lo,hi,'light')
            for p,q,c in (((1.209,.026),(1.216,.029),edge),((1.216,.029),(1.221,.053),LIP),
                          ((1.221,.053),(1.244,.043),ALLOY),
                          ((1.244,.043),(f.inner,.130),coat)):
                fold(s,p,q,c,lo,hi)
        # A broad cover bridges the diffusers at the centre of every door.
        # The lens retainers over the seats divide the remaining spans.
        for z in doors:
            for p,q,c in ((lens[-1],(1.157,.031),edge),((1.157,.031),(1.171,.031),ALLOY),
                          ((1.171,.031),(1.177,.024),LIP)):
                fold(s,p,q,c,z-half,z+half)
            for p,q in zip(lens,lens[1:]):
                fold(s,(p[0],p[1]+.010),(q[0],q[1]+.010),0xc8cbcd,z-.083,z+.083)
            fold(s,(1.152,.033),(1.177,.034),0xc8cbcd,z-.083,z+.083)
            fold(s,(1.177,.034),(1.177,.024),LIP,z-.083,z+.083)
            for k in SIDES:
                u=z+k*.083
                for p,q in zip(lens,lens[1:]):
                    fold(s,(p[0],p[1]+.004),(q[0],q[1]+.004),SEAL,u-.007,u+.007)
                m.quad((s*.975,top-.024,u),(s*1.177,top-.034,u),
                       (s*1.177,top-.024,u),(s*.975,top-.014,u),LIP)
                _r211_fixing(m,s*1.011,top-.017,z+k*.218,.007)
                _r211_fixing(m,s*1.011,top-.017,z+k*.680,.007)
            fold(s,(.975,.014),(.975,.024),ALLOY,z-.083,z+.083)
            fold(s,(.881,.008),(.958,.008),LIP,z-.002,z+.002)
        for a,b in zip((-e,*doors),(*doors,e)):
            count=round((b-a)/1.09)
            for k in range(1,count):
                z=a+(b-a)*k/count
                for p,q in zip(lens,(*lens[1:],(1.209,.026))):
                    fold(s,(p[0],p[1]+.002),(q[0],q[1]+.002),edge,z-.012,z+.012)
                fold(s,(.881,.008),(.958,.008),LIP,z-.002,z+.002)
                x = s*.904
                panel(x-.005,x+.005,z+.017,z+.027,SEAL,.008)
    # Paired flush speaker grilles at two transverse seams. This keeps
    # the centreline clear for the overhead handrail and its hangers.
    for k in (2,6):
        z = left+(right-left)*k/8+.110
        for x in (-.152,.152):
            _r211_disc(m,x,top,z,.003,.069,edge)
            _r211_disc(m,x,top-.003,z,.002,.056,0x92979D)
            for i in range(-4,5):
                width = math.sqrt(.05**2-(.010*i)**2)
                panel(x-width,x+width,z+i*.01-.002,z+i*.01+.002,ALLOY,.006,'steel')


def _aisle_position(f,direction):
    """The sign is the inboard wall of the end air-conditioning bay."""
    if not f.new and f.code not in IRT_ARC:
        # Interior service covers stop independently of the rooftop plant.
        length = {'R143':3.57,'R179':3.52}.get(f.code,R160_PACK_LENGTH)
        return direction*(f.end-length)
    outer = min(max(direction*z for z in f.door_centres(s)) for s in SIDES)
    return direction*(outer-f.D/2-.22)


def _bay_half(f):
    return .688 if f.code in IRT_ARC else .800


def aisle_led(m, f, z):
    """Recessed aisle display at the transition to a low end soffit.

    The stainless sill runs out to the light coves. The black R160/179
    fascia sweeps up towards the central liner. On the earlier cars the
    same outline is light grey with a dark narrow opening for the LED.
    """
    if f.new:
        return _r211_aisle(m,f,z)
    side = 1 if z>0 else -1
    top = f.F+liner_height(f)
    drop,w = liner_height(f)-LOW_SOFFIT,_bay_half(f)
    trim,skin = 0xb9bdbb,0xd8dbda
    mask = 0x171618 if f.code in FIND else 0x737c81
    def p(x,v,d=0):
        return (side*x,top-v,z+side*d)
    def face(x0,x1,a,b,col,mat='paint',d=0):
        m.quad(p(x0,a,d),p(x1,a,d),p(x1,b,d),p(x0,b,d),col,mat)
    def panel(x0,x1,a,b,col,offset=0,mat='paint'):
        v = drop+offset
        m.quad(p(x0,v,a),p(x1,v,a),p(x1,v,b),p(x0,v,b),col,mat)

    # Single-sided panel. The display sits 4 mm behind the lip and the
    # opaque painted back sits a further 4 mm behind the live insert.
    if f.code.startswith('R160'):
        width,height,center = .768,.082,.063
    else:
        height = .092 if f.code=='R142' else .128 if f.code=='R179' else .118
        width,center = 6*height,drop/2
    aperture,lip = width/2+.006,drop-.008
    high,low = center-height/2-.006,center+height/2+.006
    face(-aperture,aperture,0,.005,trim,'steel')
    face(-aperture,aperture,.005,high,mask)
    face(-aperture,aperture,low,lip,mask)
    face(-aperture,aperture,high,low,0x101113,d=.008)
    outer = [(-aperture,high),(aperture,high),(aperture,low),(-aperture,low)]
    for i,(x,y) in enumerate(outer):
        u,v = outer[i-1]
        m.quad(p(u,v),p(x,y),p(x,y,.008),p(u,v,.008),0x302f31,'rubber')
    m.sign('display_aisle',p(0,center,.004),width,height,(0,0,-side))

    curve = ((.481,.005),(.522,.007),(.557,.013),(.596,.024),
             (.632,.039),(.670,.061),(.710,.088),(.746,.115))
    profile = [(aperture,.005)]+[(x*w/.800,.005+(h-.005)*(drop-.017)/.110)
                                 for x,h in curve]
    for s in SIDES:
        for (u,a),(x,b) in zip(profile,profile[1:]):
            m.quad(p(s*u,a),p(s*x,b),p(s*x,lip),p(s*u,lip),mask,'paint')
            m.quad(p(s*u,a),p(s*x,b),p(s*x,b-.005),p(s*u,a-.005),trim)
            if b>.005:
                m.quad(p(s*u,0),p(s*x,0),p(s*x,b-.005),p(s*u,a-.005),skin,'paint')
        face(s*profile[-1][0],s*w,0,lip,skin)
    # Polished return and narrow dark gasket along the bottom of the
    # swept fascia. The folded sill catches the band of light from above.
    face(-w,w,lip,drop-.005,LIP,'steel')
    face(-w,w,drop-.005,drop,ALLOY,'steel')
    panel(-w+.010,w-.010,0,.011,0x858e91,.001,'steel')
    panel(-w+.010,w-.010,.011,.018,0xcbd0d2,.001,'steel')

    # Stop at the operator partition or follow the rake above the B car
    # end door. The IRT end casting extends the liner past the sheet seam.
    cab = f.cab and side<0
    def reach(x):
        if cab:
            return -f.start-abs(z)+.009
        if f.code in IRT_ARC:
            return f.end-abs(z)
        return f.L/2-.260-.071+.025-.214*max(0,abs(x)-.381)-abs(z)
    inner = w-.046
    for s in SIDES:
        edge = [(w,0),(w,drop-.011),(w-.010,drop),(inner,drop)]
        for (x,a),(u,b) in zip(edge,edge[1:]):
            m.quad(p(s*x,a),p(s*u,b),p(s*u,b,reach(u)),p(s*x,a,reach(x)),trim)
        m.tri(p(s*w,drop-.011),p(s*w,drop),p(s*(w-.010),drop),ALLOY)

    # The short recessed return grille lies just inside the end door
    # centre. Staggered cars put the pole in the middle of the two openings.
    i = -1 if side>0 else 0
    door = sum(abs(f.door_centres(s)[i]) for s in SIDES)/2-abs(z)
    a,b = door-.67,door-.25
    grille = .505 if f.code in IRT_ARC else .575
    panel(-inner,inner,0,a,skin)
    panel(-inner,inner,b,min(f.end-abs(z),reach(0)),skin)
    if not cab and f.code not in IRT_ARC:
        seam = f.end-abs(z)
        for x,u in ((-inner,-.381),(-.381,.381),(.381,inner)):
            m.quad(p(x,drop,seam),p(u,drop,seam),p(u,drop,reach(u)),
                   p(x,drop,reach(x)),skin,'paint')
    for s in SIDES:
        panel(s*grille,s*inner,a,b,skin)
        x = s*grille
        m.quad(p(x,drop,a),p(x,drop,b),p(x,drop-.019,b),p(x,drop-.019,a),LIP)
        panel(x-.008,x+.008,a-.009,b+.009,ALLOY,.001,'steel')
    panel(-grille,grille,a,b,0x454b4d,-.019)
    for d in (a,b):
        face(-grille,grille,drop-.019,drop,LIP,'steel',d)
        panel(-grille,grille,d-.008,d+.008,ALLOY,.001,'steel')
    for i in range(18):
        d = a+(b-a)*(i+.12)/18
        panel(-grille,grille,d,d+.012,trim,-.004,'steel')
        m.quad(p(-grille,drop-.004,d+.012),p(grille,drop-.004,d+.012),
               p(grille,drop-.011,d+.016),p(-grille,drop-.011,d+.016),LIP)
    for x in (-.36,0,.36):
        panel(x-.005,x+.005,a,b,ALLOY,.001,'steel')
    for d in (.043,a-.051,b+.051,(b+reach(w))/2,reach(w)-.110):
        panel(-inner,inner,d-.002,d+.002,LIP,.001)
        for x in (-inner+.052,inner-.052):
            panel(x-.016,x+.016,d+.012,d+.036,trim,.0015,'steel')
            panel(x-.009,x+.009,d+.023,d+.026,SEAL,.002)


def _irt_arc(f, k):
    """Right-hand roof mould line and outward normal, from gutter to crown."""
    t = k / 20
    u = 1 - t
    # Bombardier's shoulder straightens a little earlier. Both arrive
    # horizontally at the narrow flat over the middle of the aisle.
    dx, c, d, drop = ((.237,.735,.335,.133) if f.code=='R142' else
                      (.239,.710,.310,.148))
    a, b = f.x, f.x-dx
    x = a*u**3 + 3*b*u*u*t + 3*c*u*t*t + d*t**3
    y = f.H - .465*u**3 - 3*drop*u*u*t
    dx = (b-a)*u*u + 2*(c-b)*u*t + (d-c)*t*t
    dy = (.465-drop)*u*u + 2*drop*u*t
    length = math.hypot(dx,dy)
    return x, y, dy/length, -dx/length


def irt_profile(f):
    """Cross section shared with both end castings, relative to top of rail."""
    half = [_irt_arc(f,k)[:2] for k in range(21)]
    return half + [(-x,y) for x,y in reversed(half)]


def irt_roof(m, f):
    """Two integral HVAC units separated by fluted stainless roof sheet.

    The Corona Yard overhead views in IRT.md show dark open rebates
    under the long edges, checkered end screens and a much narrower
    rectangular opening down the centre of each removable housing.
    """
    e,h = f.end,f.H
    face = m._prim('steel')
    flat = _irt_arc(f,20)[0]
    bomb = f.code=='R142'
    outer = e-(.195 if bomb else .160)
    join = outer-(.927 if bomb else .964)
    inner = e-(3.508 if bomb else 3.445)
    rows = 4 if bomb else 5

    for s in SIDES:
        def point(k,z,depth=0):
            x,y,nx,ny = _irt_arc(f,k)
            return s*(x+depth*nx),y+depth*ny,z

        def skin(k0,k1,z0,z1,color,depth=0):
            # The grain follows the arc without a lighting seam between
            # adjacent facets. Reuse edge vertices all along each strip.
            z0,z1 = sorted((z0,z1),reverse=s>0)
            previous = None
            for k in range(k0,k1+1):
                x,y,nx,ny = _irt_arc(f,k)
                line = [face.vertex((s*(x+nx*depth),y+ny*depth,z),
                                    (s*nx,ny,0),color) for z in (z0,z1)]
                if previous:
                    a,b = previous
                    c,d = line
                    face.indices.extend((a,b,d,a,d,c))
                    m.count += 2
                previous = line

        def fold(k0,k1,z0,z1,color,a=0,b=0):
            z0,z1 = sorted((z0,z1),reverse=s>0)
            m.quad(point(k0,z0,a),point(k0,z1,a),point(k1,z1,b),point(k1,z0,b),color)

        def return_edge(k0,k1,z,a,b):
            for k in range(k0,k1):
                m.quad(point(k,z,a),point(k+1,z,a),point(k+1,z,b),point(k,z,b),LIP)

        def flute(k,span):
            for a,b,u,v,c in ((-.163,-.087,0,.0032,0x838B8C),
                              (-.087,.095,.0032,.0036,0xC4C7C4),
                              (.095,.16,.0036,0,0xA6A9A7)):
                fold(k+a,k+b,-span,span,c,u,v)

        # The gutter remains straight right through both HVAC bays.
        skin(0,4,-e,e,0xB7BAB9)
        skin(4,20,-inner,inner,0xADAFAD)
        for k in (.21,2.11,3.89):
            flute(k,e-.015)
        for k in (5.3,7.3,9.3,11.3,13.3,15.3,17.3):
            flute(k,inner-.011)
        m.quad((s*f.inner,h-.465,-e),(s*f.inner,f.F+2.12,-e),
               (s*f.inner,f.F+2.12,e),(s*f.inner,h-.465,e),ALLOY)

        for end in SIDES:
            z0,z1,z2 = end*inner,end*join,end*outer
            skin(4,20,z2,end*e,0xAFB1B1)

            # Recessed ventilation slot just under the hem of the lid.
            skin(4,6,z0,z2,0x262627,-.024)
            fold(4,4.55,z0,z2,0xB7B9B7)
            fold(4.55,4.58,z0,z2,0x796960,0,-.024)
            fold(5.96,6,z0,z2,0x544C44,-.024,.003)
            fold(6,6.22,z0,z2,0xD9D7CE,.003,.003)
            fold(6.22,6.40,z0,z2,0x656463,.003,-.006)
            fold(6.4,7,z0,z2,0x898A85,-.006,0)
            for z in (z0,z2):
                return_edge(4,6,z,0,-.024)
            count = 11 if bomb else 12
            for j in range(count+1):
                z = z0+(z2-z0)*j/count
                a,b = max(z-.011,min(z0,z2)),min(z+.011,max(z0,z2))
                fold(4.52,6.04,a,b,0xA3A099,0,.002)
                for t in (a,b):
                    m.quad(point(4.57,t),point(6,t),point(6,t,-.024),
                           point(4.57,t,-.024),0x736D63)

            # Smooth inboard service door. Small pull plates and turn
            # catches sit just above the projecting edge.
            skin(7,20,z0,z1,0xBEC1C1)
            for j in range(4):
                z = z0+(z1-z0)*(j+.5)/4
                fold(6.9,7.6,z-.056,z+.056,0x565653,.001,.001)
                fold(7,7.48,z-.046,z+.046,0xC5C6C2,.003,.004)
                fold(7.1,7.38,z-.007,z+.007,0x807A6D,.005,.005)

            # The end grating sits over a shadow box. Each crossbar is
            # bent to the same radius as the skin. Narrow fore-and-aft
            # bars sit below the crossbars, above the rolled dark slots.
            skin(7,20,z1,z2,0x383733,-.021)
            for z in (z1,z2):
                return_edge(7,20,z,0,-.021)
            fold(7,7,z1,z2,0x5F5851,0,-.021)
            for i in range(13):
                k = 7+i
                fold(k,k+.10,z1,z2,0x67625B,-.019,-.004)
                fold(k+.1,k+.46,z1,z2,0x9E9B91,-.004,-.006)
            for i in range(rows+1):
                z = z1+(z2-z1)*i/rows
                a = z if i==0 else z-.017*end
                b = z if i==rows else z+.017*end
                skin(7,20,a,b,0xC0BEBA)
            for k in (7,10,13,16,19):
                fold(k,k+.39,z1,z2,0xB2B1AF,-.002,-.002)
            # The packing strips break the smooth reflection at each
            # end of the two lids. Keep all raised work below the crown.
            for z in (z0,z1,z2):
                skin(4,16,z-.008,z+.008,0x695F57,.0017)
                skin(4,16,z+.008,z+.025,0xB2B0AB,.002)

    # Carry the pressed ribs across the central deck. Lower the valleys
    # instead of raising the ridge beyond the car's maximum height.
    def crown(x0,x1,z0,z1,color,a=0,b=0):
        z0,z1 = sorted((z0,z1))
        m.quad((x0,h-a,z0),(x0,h-a,z1),(x1,h-b,z1),(x1,h-b,z0),color)
    pitch = flat/2.5
    for i in range(5):
        x = -flat+pitch*i
        crown(x,x+.004,-inner,inner,0x81817A,0,.003)
        crown(x+.004,x+pitch-.022,-inner,inner,0xADAFAD,.003,.003)
        crown(x+pitch-.022,x+pitch-.016,-inner,inner,0xC2C4C4,.003,0)
        crown(x+pitch-.016,x+pitch,-inner,inner,0xBEC0BF)
    for end in SIDES:
        z0,z1,z2 = end*inner,end*join,end*outer
        cut = .228 if bomb else .212
        crown(-flat,flat,z2,end*e,0xAFB1B1)
        for z,d in ((z1,.021),(z2,.021)):
            m.quad((-flat,h,z),(flat,h,z),(flat,h-d,z),(-flat,h-d,z),LIP)
        for side in SIDES:
            x = flat*side
            u = side*cut
            crown(*sorted((x,u)),z0,z1,0xBEC1C1)
            m.quad((u,h-.019,z0),(u,h-.019,z1),(u,h,z1),(u,h,z0),SEAL)
            m.quad((u,h,z0),(x,h,z0),(x,h-.003,z0),(u,h-.003,z0),LIP)
        crown(-cut,cut,z0,z1,0x282B2B,.019,.019)
        crown(-flat,flat,z1,z2,0x383733,.021,.021)
        m.quad((-cut,h,z0),(-cut,h-.019,z0),(cut,h-.019,z0),(cut,h,z0),LIP)
        for i in range(36):
            step = (z1-z0)/36
            z = z0+i*step
            m.quad((-cut,h-.014,z),(-cut,h,z+.57*step),
                   (cut,h,z+.57*step),(cut,h-.014,z),0x787B78)
        for i in range(11):
            x = flat*(2*i/11-1)
            crown(x,x+.023,z1,z2,0x9E9B91,.005,.006)
        for i in range(rows+1):
            z = z1+(z2-z1)*i/rows
            crown(-flat,flat,z if i==0 else z-.017*end,
                  z if i==rows else z+.017*end,0xC0BEBA)
        for z in (z0,z1,z2):
            crown(-flat,flat,z-.006,z+.006,0x5D5A54,.001,.001)


def roof(m, f):
    if f.old:
        from legacy import crown
        return crown(m,f)
    if f.code in IRT_ARC:
        return irt_roof(m, f)
    # Flush access covers. All ribs and hatches stay below the loading gauge.
    h, e, edge = f.H, f.end, f.x - .38

    def sheet(a, b, z0, z1, col):
        x, y = a
        u, v = b
        # Keep the sweep of the cab local to the bonnet. A single long
        # quad would carry the front corner offset down the entire body.
        if f.new and f.cab:
            from r211 import FADE
            for t in (.205,FADE,.42):
                if z0 < -e+t < z1:
                    m.quad((x,y,z0),(x,y,-e+t),(u,v,-e+t),(u,v,z0),col)
                    z0 = -e+t
        m.quad((x, y, z0), (x, y, z1), (u, v, z1), (u, v, z0), col)

    def flat(x0, x1, z0, z1, col, depth=0):
        sheet((x0, h-depth), (x1, h-depth), z0, z1, col)

    # Weathered longitudinal standing seams at the two shoulders.
    count = 4 if f.old else 3
    center = edge - .088 * count
    for s in SIDES:
        profile = [(center, h)]
        for i in range(count):
            x = center + .088 * i
            profile.extend([(x+.021, h), (x+.031, h-.009),
                            (x+.063, h-.009), (x+.073, h), (x+.088, h)])
        # Match the bonnet's fourteen segments around each quarter-ellipse.
        profile.extend((edge+.38*math.sin(i*math.pi/28),
                        h-.37+.37*math.cos(i*math.pi/28)) for i in range(1, 15))
        if s < 0:
            profile = [(-x, y) for x, y in reversed(profile)]
        for a, b in zip(profile, profile[1:]):
            color = 0x959B9F if a[1] == b[1] < h else 0xB2B8BC
            sheet(a, b, -e, e, color)
        # The rolled drip edge runs against the lower part of the ellipse.
        # Fold it into the skin on both sides of the small shadow reveal.
        for row in ((.243, .419, .592) if f.old else (.243,.329) if not f.new else (.243,)):
            crease = []
            for angle, height in ((-.046,-.002),(-.036,.004),(-.028,.004),
                                  (-.024,.002),(.009,.002),(.013,.006),
                                  (.027,.006),(.036,-.002)):
                t = row+angle
                crease.append((s*(edge+(.38+height)*math.cos(t)),
                               h-.37+(.37+height)*math.sin(t)))
            for i, (a,b) in enumerate(zip(crease,crease[1:])):
                shade = (LIP, 0xD5D8D8, LIP, 0x939A9F, 0x767C7E, ALLOY, 0xACB1B3)[i]
                sheet(a,b,-e+.014,e-.014,shade)
        # Return from sidewall to lining, including the height change on R68.
        y = f.F+2.12
        if h-.37 < y:
            sheet((s*f.inner, h-.37), (s*f.inner, y), -e, e, ALLOY)

    if f.new:
        from r211 import deck
        return deck(m,f,center)
    # A pair of service bays with inset louvre banks toward the ends.
    outer = e-(.78 if f.old else .59)
    inner = e-2.58
    for s in SIDES:
        z0, z1 = sorted((s*outer, s*inner))
        flat(-center, center, *sorted((s*e, s*outer)), 0xA9B0B3)
        flat(-center, center, z0, z0+.026, LIP)
        flat(-center, center, z1-.026, z1, LIP)
        z0 += .026
        z1 -= .026
        flat(-center, center, z0, z1, 0x9A9FA3, .01)
        for z in (z0, z1):
            m.quad((-center,h,z), (center,h,z), (center,h-.01,z), (-center,h-.01,z), LIP)
        for sign in SIDES:
            x0, x1 = sorted((sign*.052, sign*(center-.051)))
            sheet((sign*center, h), (sign*center, h-.01), z0, z1, LIP)
            flat(x0, x1, z0+.071, z1-.071, SEAL, .008)
            step = (z1-z0-.15)/30
            for i in range(30):
                z = z0+.075+i*step
                m.quad((x0,h-.007,z), (x0,h,z+step*.69),
                       (x1,h,z+step*.69), (x1,h-.007,z), 0xB7BDC0)
            for x in (x0, x1, (x0+x1)/2):
                flat(x-.012, x+.012, z0+.027, z1-.027, ALLOY)
            for x in (x0+.024,x1-.024):
                for z in (z0+.039,z1-.039):
                    flat(x-.018,x+.018,z-.012,z+.012,0x596165,.004)
                    flat(x-.014,x+.014,z-.008,z+.008,ALLOY,.002)
    sections = round(2*inner/1.85)
    dz = 2*inner/sections
    for i in range(sections):
        z = -inner + i*dz
        flat(-center, center, z, z+.018, LIP)
        # Folded roof sheets vary in finish with the weld seam spacing.
        ribs = 8 if f.old else 4
        for j in range(ribs):
            x = center*(2*j/ribs-1)
            stop = center*(2*(j+1)/ribs-1)
            flat(x, x+.015, z+.018,z+dz, 0x939A9C)
            flat(x+.015,x+.023,z+.018,z+dz, 0xC6CBCA)
            flat(x+.023,stop,z+.018,z+dz, 0xB7BDC0 if (i+j)%2 else 0xB4B9BB)


def lining(m, f):
    """Pressed ceiling panels, longitudinal air returns and diffuser strips."""
    if f.old:
        return smee_ceiling.lining(m,f)
    if f.new:
        return _r211_lining(m,f)
    e,top = f.end,f.F+liner_height(f)
    coat = 0xdfe1df
    led = f.code in ('R188','R160','R179')
    glow = 0xe8faff if led else 0xfcfff2
    # Central access width, diffuser width and lamp module spacing.
    trunk,width,pitch = (
        (.45,.111,1.46) if f.code=='R142' else
        (.44,.096,1.26) if f.code in IRT_ARC else
        (.60,.143,1.48) if f.code=='R143' else
        (.64,.123,1.46) if f.code=='R179' else
        (.61,.135,1.53))

    def panel(x0,x1,z0,z1,col,drop=0,mat='paint'):
        y = top-drop
        m.quad((x0,y,z0),(x1,y,z0),(x1,y,z1),(x0,y,z1),col,mat)

    # Form real channels in the high liner. The ledges outside the
    # soffits continue on both sides up to the end mouldings.
    limit = f.inner-.44
    bay = _bay_half(f)
    left,right = (_aisle_position(f,s) for s in SIDES)
    panel(-trunk/2,trunk/2,left,right,coat)
    for s in SIDES:
        panel(s*(trunk/2+width),s*limit,left,right,coat)
        panel(s*bay,s*limit,-e,left,coat)
        panel(s*bay,s*limit,right,e,coat)
    if f.cab:
        panel(-bay,bay,-e,f.start,coat)
    seams = round(2*e/pitch)
    joints = [-e+2*e*i/seams for i in range(1,seams)]
    for z in joints:
        if not left+.052<z<right-.052:
            continue
        panel(-trunk/2,trunk/2,z-.003,z+.003,ALLOY,.001,'steel')
        for s in SIDES:
            panel(s*(trunk/2+width),s*limit,z-.002,z+.002,0xa7aaab,.001)
            x = s*(trunk/2-.044)
            panel(x-.013,x+.013,z+.021,z+.052,0x858987,.0015,'steel')
            panel(x-.010,x+.010,z+.024,z+.049,0xd3d2c8,.0025,'steel')
            panel(x-.005,x+.005,z+.035,z+.038,SEAL,.0035)
    for s in SIDES:
        def blade(a,b,c,finish='steel'):
            x,u = s*a[0],s*b[0]
            y,v = top+a[1],top+b[1]
            m.quad((x,y,left),(u,v,left),(u,v,right),(x,y,right),c,finish)

        # Three dark longitudinal slots sit above the plane of the
        # covers. Each offset aluminium blade has a folded, lit edge.
        x = trunk/2
        blade((x,0),(x,.001),LIP)
        for i in range(3):
            a = x+i*width/3
            b = x+(i+1)*width/3
            blade((a,.001),(a+.003,.014),0x636a6f)
            blade((a+.003,.014),(a+.014,.014),0x1e2226,'rubber')
            blade((a+.014,.014),(a+.017,.001),0x727a80)
            blade((a+.017,.001),(a+.019,-.002),0xd0d1ce)
            blade((a+.019,-.002),(b,-.002),ALLOY)
            blade((b,-.002),(b,.001),0x8d9597)
        blade((x+width,.001),(x+width,0),LIP)
        for z in (left,right):
            m.quad((s*x,top,z),(s*(x+width),top,z),
                   (s*(x+width),top+.014,z),(s*x,top+.014,z),LIP)
            # Turn the ends of the blades under a pressed retaining
            # clip where the grille meets the sign, as on car 8713.
            dz = .028 if z==left else -.028
            panel(s*(x-.011),s*(x+width+.011),z,z+dz,ALLOY,.003,'steel')
            panel(s*x,s*(x+width),z+dz*.87,z+dz,LIP,.004,'steel')
            for v in (x-.004,x+width+.004):
                panel(s*(v-.003),s*(v+.003),z+dz*.4,z+dz*.6,SEAL,.004)
        for z in joints:
            if left+.012<z<right-.012:
                panel(s*x,s*(x+width),z-.009,z+.009,ALLOY,.003,'steel')

        # Cove profile runs from the center panel to the side wall.
        def cove(a, b, col, mat='steel', z0=-e, z1=e):
            x0, y0 = s*(f.inner-a[0]), top-a[1]
            x1, y1 = s*(f.inner-b[0]), top-b[1]
            if s < 0:
                z0, z1 = z1, z0
            m.quad((x0,y0,z0), (x1,y1,z0), (x1,y1,z1), (x0,y0,z1), col, mat)

        if f.code=='R179':
            lens = [(.402,.01),(.394,.02),(.251,.044),(.226,.043)]
        elif led:
            lens = [(.398,.016),(.374,.024),(.248,.04),(.229,.043)]
        else:
            lens = [(.407,.022),(.393,.035),(.272,.048),(.226,.044)]
        housing = ALLOY
        cove((.44,0), (.431,.007), LIP)
        cove((.431,.007), (.423,.007), 0xB2BABA)
        cove((.423,.007), lens[0], housing)
        for a,b in zip(lens,lens[1:]):
            cove(a,b,glow,'light')
        cove(lens[-1], (.213,.058), housing)
        cove((.213,.058), (.201,.053), LIP)
        cove((.201,.053), (.18,.043), ALLOY)
        # The newer NYCT sheets show a lower ceiling above the side
        # equipment. Return the sloped liner to the wall at that datum.
        low = LOW_SOFFIT if liner_height(f)<2.25 else 2.12
        cove((.18,.043), (0,liner_height(f)-low), coat, 'paint')
        if f.code.startswith('R160'):
            # The earlier and refitted cars share the thin ridge beside the lens.
            cove((.460,.001),(.454,.004),ALLOY)
            cove((.454,.004),(.446,.004),SEAL)
            cove((.446,.004),(.440,0),LIP)
        if f.code in ('R188','R160'):
            cove((.317,.033),(.311,.035),ALLOY)
        for z in joints:
            clip = .006 if led else .013
            for p,q in zip(lens,lens[1:]):
                cove((p[0],p[1]+.002), (q[0],q[1]+.002), housing, 'steel', z-clip, z+clip)

    # Flush speaker grilles in the panels beside the centre handrail.
    # The R179 has a single, wide plate over each inner doorway.
    for a,b in zip(f.door_centres(-1)[1:-1],f.door_centres(1)[1:-1]):
        z = (a+b)/2
        for x in ((0,) if f.code=='R179' else (-limit*.7,limit*.7)):
            m.rod((x,top,z),(x,top-.004,z),.095,ALLOY,n=16)
            m.rod((x,top-.004,z),(x,top-.006,z),.069,0x666c70,'rubber',n=16)
            for i in range(-6,7):
                r = math.sqrt(.065**2-(i*.010)**2)
                panel(x-r,x+r,z+i*.010-.003,z+i*.010+.003,0xaaadae,.007,'steel')
            for u,v in ((-.082,0),(.082,0),(0,-.082),(0,.082)):
                panel(x+u-.003,x+u+.003,z+v-.003,z+v+.003,SEAL,.005)


def _r211_door_display(m,f,s,z,width):
    """One continuous, recessed FCSD screen above the full clear opening.

    The lower lip meets the door return. The upper edge follows the
    longitudinal diffuser. Keep the whole LCD outboard of the blend in
    section.projector so the side-wall rake rotates its face as a plane.
    """
    from walls import door_height
    sill=f.F+door_height(f)+.006
    base=f.inner-.037
    top=f.F+liner_height(f)-.024
    run,rise=base-1.177,top-sill
    height=math.hypot(run,rise)
    normal=(-s*rise/height,-run/height,0)
    half=width/2

    def p(u,v,depth=0):
        t=v/height+.5
        return (s*(base-run*t)+normal[0]*depth,sill+rise*t+normal[1]*depth,z+s*u)

    # The metal frame has a square outline, a rolled inner edge and a
    # thin, dark seal over the radiused corners of the glass.
    last=[p(u,v) for u,v in rounded(0,0,width,height,0,3)]
    for w,h,r,d,c,mat in (
        (1.519,.269,.017,0,0xe1e1df,'paint'),
        (1.513,.263,.014,.002,0xf0f1ef,'steel'),
        (1.507,.257,.011,-.003,0x7d8286,'steel'),
        (1.497,.247,.009,-.005,0x111619,'rubber')):
        rim=[p(u,v,d) for u,v in rounded(0,0,w,h,r,3)]
        for i in range(len(rim)):
            m.quad(last[i-1],last[i],rim[i],rim[i-1],c,mat)
        last=rim
    m.quad(p(-.752,-.127,-.011),p(.752,-.127,-.011),
           p(.752,.127,-.011),p(-.752,.127,-.011),BLACK,'paint')
    m.sign('display_door',p(0,0,-.006),1.50,.250,normal)

    # End cheeks against the adjacent cove covers. The narrow flat
    # below the screen has three forward and two rear quarter-turns.
    for k in SIDES:
        u=k*half
        m.quad(p(u,-height/2),(s*f.inner,sill,z+s*u),
               (s*f.inner,f.F+2.12,z+s*u),p(u,height/2),LIP)
    for a,b,c,mat in (
        (base,base+.022,0xd3d4d2,'paint'),
        (base+.022,base+.024,0x7b7e81,'steel'),
        (base+.024,f.inner,0xbfc2c3,'steel')):
        m.quad((s*a,sill,z-s*half),(s*b,sill,z-s*half),
               (s*b,sill,z+s*half),(s*a,sill,z+s*half),c,mat)
    for u in (-.707,0,.707):
        _r211_fixing(m,s*(base+.011),sill,z+u,.0105)
    for u in (-.345,.345):
        _r211_fixing(m,s*(base+.030),sill,z+u,.0075)


def fascia(m, f, s, z, width, *, case):
    """An NTT strip or FIND housing. Local +u is the passenger's right."""
    y0 = f.F + 1.87
    rise = f.F + liner_height(f) - .053 - y0
    run = .187
    height = math.hypot(run, rise)
    normal = (-s*rise/height, -run/height, 0)
    half = width/2

    def p(u, v, depth=0):
        return (s*(f.inner-.014-run*v/height) + depth*normal[0],
                y0+rise*v/height + depth*normal[1], z+s*u)

    def plate(u, v, w, h, depth, color, mat='steel'):
        m.quad(p(u-w/2,v-h/2,depth), p(u+w/2,v-h/2,depth),
               p(u+w/2,v+h/2,depth), p(u-w/2,v+h/2,depth), color, mat)

    # Cap both outside edges and return the bottom sill to the wall.
    for side in SIDES:
        u = side*half
        low = (s*f.inner,y0,z+s*u)
        top = 79.5*.0254 if liner_height(f)<2.25 else 2.12
        high = (s*f.inner,f.F+top,z+s*u)
        m.quad(p(u,0), low, high, p(u,height), LIP)
    m.quad(p(-half,0), (s*f.inner,y0,z-s*half),
           (s*f.inner,y0,z+s*half), p(half,0), LIP)
    plate(0, height/2, width, height, 0, ALLOY)
    # Keep the adjoining panes of FIND distinct. A combined fixed overlay
    # has the same physical envelope but only one piece of printed film.
    y = height/2
    gap = .002
    if case == 'find':
        # Three FIND units per car. A smaller screen has its own surround
        # to the passenger's left of the dot matrix station list.
        bezel(m,p,width,height,.031,ALLOY,0xB7BABC)
        h = .213
        lcd = .235 if f.code == 'R179' else .202
        gap = .037
        plate(0,y,width-.045,height-.046,.007,0x252B2B,'paint')
        for edge in SIDES:
            trim = min(.14, y-.017)
            plate(0,y+edge*trim,width-.064,.012,.008,0x767D7C)
            plate(0,y+edge*trim,width-.069,.005,.009,BLACK)
    else:
        # Long printed strip with embedded station lamps under a clear lid.
        bezel(m,p,width,height,.031,ALLOY,0xBCC0C2)
        h = lcd = min((width-.103)/8,height-.071)
        for edge in SIDES:
            plate(0,y+edge*(h/2+.009),width-.068,.012,.008,LIP)
            plate(0,y+edge*(h/2+.009),width-.07,.006,.009,ALLOY)
    if f.code in ('R142', 'R143'):
        # Combined 2/5 and L + J/Z cards have a continuous row of lamps.
        # A split at the service pane would cut through the first route.
        m.sign('display_door', p(0,y,.011),8*h,h,normal)
    else:
        for name, u, w, v in (('strip_map', -3*h-gap/2, 2*lcd, lcd),
                              ('display_door', lcd+gap/2, 6*h, h)):
            if case == 'find':
                plate(u,y,w+.027,v+.027,.008,ALLOY)
                plate(u,y,w+.019,v+.019,.009,BLACK,'rubber')
            m.sign(name,p(u,y,.011),w,v,normal)
    for corner in SIDES:
        for edge in SIDES:
            plate(corner*(half-.026),y+edge*(y-.026),.008,.008,.01,ALLOY,'chrome')


def displays(m, f):
    # Each fleet owns the pitch and contents of its advertising racks.
    # In particular, a door header is only a route screen on an R211.
    if f.old:
        return smee_ceiling.displays(m, f)
    if f.new:
        from r211_interior import displays as saloon
    else:
        from ntt_interior import displays as saloon
    return saloon(m, f)


def build(m, f):
    roof(m, f)
    lining(m, f)
    displays(m, f)
