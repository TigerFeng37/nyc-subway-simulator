"""Passenger seating and rails. All dimensions are in metres from the finished floor."""
import math

from mesh import add, cross, scale, sub, unit, rounded
from ceiling import LOW_SOFFIT, R211_DROP, liner_height

INOX = 0x91969a
BRUSHED = 0x798187
SHADOW = 0x363c40
GOLD = 0xf1b600
YELLOW = 0xe7ad00
BLUE = 0x111b58
GREY = 0x7b87a6
IRT = ('R142', 'R142A', 'R188')
SIDES = (-1, 1)
R211_CLOSED = ('R211A', 'R211S')
RAIL_HEIGHT = 1.96
JAMB_GAP = .096
TIP_PITCH = .468
TIP_WIDTH = 3*TIP_PITCH
TIP_DIVIDER = JAMB_GAP+TIP_WIDTH+.017


def handrail(f, steel=INOX):
    """The 4060 preview had coated grabs with bare stainless sockets."""
    return (YELLOW,'paint') if f.pilot else (steel,'chrome')


def _bench_color(f):
    if f.new:
        return BLUE
    return {
        'R142': 0x7989a9, 'R142A': 0x6e87a3, 'R188': 0x73809d,
        'R143': 0x7b86a7, 'R160': 0x687da2, 'R179': 0x6b809b
    }.get(f.code,GREY)


def _shade(c, amount):
    return sum(min(255, round(((c >> i) & 255)*amount)) << i for i in (0, 8, 16))


def _moulding(m, sections, color, occlusion, joint=None):
    """Smooth longitudinal run with one normal per point on the profile."""
    surface = m._prim('gel')
    previous = None
    for i, section in enumerate(sections):
        left = sections[max(i-1,0)]
        right = sections[min(i+1,len(sections)-1)]
        strip = []
        groove = {}
        for j, pt in enumerate(section):
            across = sub(right[j],left[j])
            # Average unit tangents so a long straight cannot flatten
            # the adjoining fillet's normal.
            a = unit(sub(pt,section[j-1]))
            b = unit(sub(section[(j+1)%len(section)],pt))
            along = tuple(u+v for u,v in zip(a,b))
            shade = _shade(color,occlusion[j]*(.85 if i in (0,3) else 1))
            normal = unit(cross(across,along))
            strip.append(surface.vertex(pt,normal,shade))
            if joint is not None and i == 2 and 2 <= j <= 16:
                # The fine joint between the two R211 pressings goes round
                # the lip, through the pan and up to the top of the back.
                axis = unit(across)
                middle = add(left[j],scale(axis,joint))
                groove[j] = (
                    surface.vertex(add(middle,scale(axis,-.003)),normal,shade),
                    surface.vertex(add(middle,scale(normal,-.002)),normal,_shade(shade,.35)),
                    surface.vertex(add(middle,scale(axis,.003)),normal,shade))
        if previous:
            for j in range(len(section)):
                # Fan back to the unsplit underside at each end of the joint.
                a = (previous[j-1],*groove.get(j-1,()),strip[j-1])
                b = (previous[j],*groove.get(j,()),strip[j])
                for k in range(len(a)-1):
                    surface.indices.extend((a[k],a[k+1],b[min(k+1,len(b)-1)]))
                for k in range(len(b)-1):
                    surface.indices.extend((a[min(k,len(a)-1)],b[k+1],b[k]))
                m.count += len(a)+len(b)-2
        previous = strip


def _shell(m, p, center, width, color, f, split=False):
    """The seat is a thin, continuous moulding with a downturned front roll.

    A transverse section describes the whole bench right up to its returns.
    Adding curvature here, instead of copying the straight span repeatedly,
    lets the specular highlight follow the roll and the cove into the back.
    """
    nose = .494 if f.new else (.472 if f.code in IRT else .484)
    rise = .011 if f.new else 0
    shoulder = .017 if f.new else (.008 if f.code in IRT else 0)
    profile = (
        (.373,nose-.035),(.379,nose-.013),(.396,nose),(.419+rise,nose),
        (.436+rise,nose-.014),(.442+rise,nose-.035),(.426+rise,.270),
        (.421+rise,.173),(.425+rise,.135),(.440+rise,.104+shoulder*.5),
        (.467+rise,.083+shoulder),(.509+rise,.072+shoulder),
        (.634,.066+shoulder*.5),(.703,.062),(.757,.047),(.787,.040),
        (.805,.023),(.803,.008),(.762,.003),(.551,.010),(.446,.043),
        (.397,.089),(.378,.135),(.370,nose-.092))
    occlusion = (.54,.75,.95,1,1.04,1,.94,.89,.85,.83,.84,.89,
                 .95,.99,1,1.03,1,.77,.52,.49,.47,.45,.43,.43)
    half = width/2
    sections = []
    for u, r in ((-half,.009),(-half+.012,0),(half-.012,0),(half,.009)):
        sections.append([p(center+u,y-(r if y>.78 else 0),d-(r if d>.35 else 0))
                         for y,d in profile])

    # The straight section starts 12 mm inside the end return.
    _moulding(m,sections,color,occlusion,2*width/5-.012 if split else None)

    # Separate fans around the pan, the inside radius and the upright
    # keep the visible end section open underneath the sloping seat.
    faces = [(22,23,0),(20,21,22),(20,22,8),(18,19,20),(18,20,11)]
    for pivot,start,end in ((22,0,8),(20,8,11),(18,11,17)):
        faces.extend((pivot,j,j+1) for j in range(start,end))
    left, right = sections[0], sections[-1]
    end = _shade(color,.75)
    for a,b,c in faces:
        m.tri(left[a],left[b],left[c],end,'gel')
        m.tri(right[a],right[c],right[b],end,'gel')


def _rail_x(f):
    # Above the front edge of the pans, under the inner edge of the light.
    if f.code.startswith('R160'):
        # The 31 mm return sockets fit between the HVAC bay and light cove.
        return f.inner-.481
    return f.inner-.471


def _access_symbol(m, point, size, deck=False):
    """Inlaid accessibility marking. The same die is used on floor and pan."""
    def p(u,v,h):
        return point(size*u,size*v,h)

    def fill(points,h,color):
        ring = [p(u,v,h) for u,v in points]
        for i in range(2,len(ring)):
            m.tri(ring[0],ring[i-1],ring[i],color,'paint')

    ink = 0x101c41 if deck else 0xf5f7f6
    fill(rounded(0,0,1,1,.105),.001,GOLD if deck else ink)
    if not deck:
        fill(rounded(0,0,.958,.958,.089),.0014,0x0753a4)
    fill([(-.102+.076*math.cos(i*math.pi/8),.324+.076*math.sin(i*math.pi/8))
          for i in range(16)],.0018,ink)
    # Open wheel, with a gap between the seat and the footrest.
    def wheel(i,r):
        a = math.radians(119+i*13)
        return p(-.113+r*math.cos(a),-.141+r*math.sin(a),.0018)
    for i in range(17):
        m.quad(wheel(i,.248),wheel(i+1,.248),wheel(i+1,.188),wheel(i,.188),ink,'paint')
    # Share the outline at the hip, knee and ankle. Overlapping coplanar
    # strokes produce black slivers under grazing light.
    for shape in [
        [(-.136,.229),(-.112,.009),(-.029,.009),(-.052,.229)],
        [(-.0362,.078),(.126,.078),(.126,.141),(-.0428,.141)],
        [(-.112,.009),(-.104,-.07),(.099,-.07),(.149,.009)],
        [(.099,-.07),(.210,-.282),(.278,-.248),(.149,.009)],
        [(.210,-.282),(.237,-.338),(.379,-.272),(.352,-.217)]]:
        fill(shape,.0019,ink)


def _screen(m, f, s, z):
    """End grille, full-height door post and bent neck into the grab rail."""
    def at(d, y, u=0):
        return (s*(f.inner-d), f.F+y, z+u)

    rail = f.inner-_rail_x(f)
    if f.new:
        # R211 seat tube wraps all the way round the cut end. There are
        # four slender intermediate grips under the arched upper return.
        nose = .544
        rim = [(nose,1.071),(nose,.461),(.535,.407),(.511,.375),
               (.468,.357),(.124,.343),(.084,.358),(.061,.401),
               (.039,.801),(.055,1.225),(.068,1.269),(.105,1.303),
               (.151,1.298),(nose,1.083)]
        m.tube([at(d,y) for d,y in rim],.0145,*handrail(f),n=8,caps=False)
        for j in range(4):
            y = .806+.126*j
            d = .039+.016*(y-.801)/.424
            m.rod(at(d,y),at(nose,y-.244),.0125,*handrail(f),n=7,caps=False)
        path = [(nose,1.071),(.548,1.261),(.542,1.392),(.521,1.518),
                (.484,1.644),(.427,1.775),(.383,1.882),(.379,1.914),
                (.391,1.940),(.418,1.955),(rail,RAIL_HEIGHT)]
        anchors = ((.061,.401),(.055,1.225))
    else:
        # Four slanted grips. The top and bottom bend into one continuous
        # casting along the wall. Its bottom edge tracks the back of the pan.
        nose = .489 if f.code in IRT else .506
        rim = [(nose,.407),(.104,.603),(.075,.624),(.058,.657),
               (.055,.694),(.055,1.143),(.065,1.185),(.094,1.214),
               (.129,1.220),(.162,1.209),(nose,1.024)]
        m.tube([at(d,y) for d,y in rim],.014,INOX,n=7,caps=False)
        for y in (.608,.809):
            m.rod(at(.055,y+.227),at(nose,y),.013,INOX,n=7,caps=False)
        path = [(nose-.018,.360),(nose,.380),(nose+.008,.411),
                (nose,1.024),(nose+.046,1.513),(nose+.051,1.728),
                (nose+.035,1.882),(nose+.024,1.923),(nose+.008,1.947),
                (rail,RAIL_HEIGHT)]
        anchors = ((.055,.697),(.055,1.139))
        m.box(at(nose-.051,.358),(.081,.026,.043),BRUSHED)
    for d,y in anchors:
        m.box(at(.008,y),(.016,.063,.042),BRUSHED)
        m.rod(at(.014,y),at(d,y),.015,*handrail(f),n=7,caps=False)
    m.tube([at(d,y) for d,y in path],.0165,*handrail(f),n=8,caps=False)
    m.rod(at(rail,RAIL_HEIGHT,-.023),at(rail,RAIL_HEIGHT,.023),.021,BRUSHED,n=7)


def _heater(m, f, at, span, count):
    """Folded heater casing and two-sided cantilever brackets below the pan."""
    end = span/2-.049
    wall = .326 if f.new else (.142 if f.code in IRT else .190)
    low = .055 if f.new else .125
    start = .194 if f.new else .189
    profile = ((.003,low),(wall-(.120 if f.new else .051),low),
               (wall,start),(wall,.333),(.433,.333),(.448,.342),(.448,.369),(.003,.379))
    colors = (SHADOW,BRUSHED,BRUSHED,SHADOW,BRUSHED,INOX,SHADOW)
    for (d,y),(e,h),c in zip(profile,profile[1:],colors):
        m.quad(at(-end,y,d),at(end,y,d),at(end,h,e),at(-end,h,e),c)
    for side in SIDES:
        u = side*end
        p = [at(u,y,d) for d,y in profile]
        for i in (0,1,4,5,6):
            m.tri(p[3],p[i],p[i+1],BRUSHED)
        m.tri(p[3],p[7],p[0],BRUSHED)
        # Leave the bright folded edge exposed around the inset grille.
        # Its lower corner follows the angled toe recess on the R211.
        if f.new:
            def depth(level):
                return min(.298,.177+.86*(level-.055))
            v = u+side*.001
            for j in range(11):
                y = .094+.020*j
                m.quad(at(v,y,.047),at(v,y,depth(y)),at(v,y+.016,depth(y+.016)),
                       at(v,y+.016,.047),SHADOW,'rubber')
    # Individual intake banks leave solid ribs at the cantilever attachments.
    n = max(1,count//2)
    pitch = (2*end-.039)/n
    for j in range(n):
        u = (j+.5-n*.5)*pitch
        a,b = u-pitch/2+.015,u+pitch/2-.015
        for i in range(8):
            y = .209+i*.014
            m.quad(at(a,y,wall+.001),at(b,y,wall+.001),at(b,y+.008,wall+.001),
                   at(a,y+.008,wall+.001),SHADOW,'rubber')
    if not f.new:
        for j in range(n+1):
            u = (j-n*.5)*pitch
            for side in SIDES:
                v = u+side*.013
                m.tri(at(v,.181,wall-.010),at(v,.335,.425),at(v,.335,wall-.010),BRUSHED)
            m.quad(at(u-.013,.181,wall-.010),at(u+.013,.181,wall-.010),
                   at(u+.013,.335,.425),at(u-.013,.335,.425),BRUSHED)
    m.rod(at(-end-.047,.365,.437),at(end+.047,.365,.437),.012,INOX,n=8)


def _base_locker(m, at, center, span):
    """Pressed metal equipment base at the door end of a seat bank."""
    h = span/2
    m.box(at(center,.177,.196),(.376,.352,span),0x737980)
    m.box(at(center,.179,.385),(.004,.302,span-.026),SHADOW,'rubber')
    m.box(at(center,.179,.388),(.005,.296,span-.032),BRUSHED)
    for side in SIDES:
        x = center+side*(h-.054)
        # Inset latch on the cover and four screw heads along the return.
        m.box(at(x,.172,.392),(.004,.063,.037),0x4b5158)
        m.box(at(x,.170,.396),(.006,.033,.015),INOX)
        u = center+side*(h+.001)
        for d in (.046,.136,.226,.316):
            m.quad(at(u,.021,d),at(u,.029,d),at(u,.029,d+.008),
                   at(u,.021,d+.008),0x464b50)


def _bench(m, f, s, mid, span, count, priority=0, screen_sides=SIDES, locker=0):
    def at(u, y, d):
        return (s*(f.inner-d), f.F+y, mid+s*u)

    # A recessed joint separates the moulded back from the window liner.
    m.box(at(0,.805,.012),(.024,.013,span-.012),SHADOW,'rubber')
    m.box(at(0,.814,.013),(.025,.007,span-.012),INOX)
    _heater(m,f,at,span,count)
    if locker:
        length = min(span-.06,.736 if f.new else .574)
        _base_locker(m,at,s*locker*((span-length)/2-.022),length)
    color = _bench_color(f)
    if priority:
        seat = span/count
        _shell(m,at,s*priority*(span-seat)/2,seat-.004,GOLD,f)
        _shell(m,at,-s*priority*seat/2,span-seat-.004,color,f)
        seam = s*priority*(span*.5-seat)
        m.box(at(seam,.369,.444),(.021,.016,.008),BRUSHED)
        m.box(at(seam,.780,.034),(.017,.042,.008),BRUSHED)
    elif count >= 6:
        for side in SIDES:
            _shell(m, at, side*span/4, span/2-.004, color, f)
    else:
        _shell(m, at, 0, span, color, f, split=f.new and count==5)
    if count >= 6 and not f.new:
        # An upright curls under the front lip where the two sections
        # meet. Its upper return joins the rail clear of the side sign.
        rail = f.inner-_rail_x(f)
        bow = .570 if f.code in IRT else .596
        path = [(.355,.346),(.480,.346),(.517,.355),(.544,.384),
                (.553,.427),(bow,1.076),(bow-.004,1.274),(bow-.032,1.459),
                (.465,1.766),(.426,1.901),(.434,1.934),(.453,1.953),(rail,RAIL_HEIGHT)]
        m.tube([at(0,y,d) for d,y in path],.017,INOX,n=8,caps=False)
        m.rod(at(-.024,RAIL_HEIGHT,rail),at(.024,RAIL_HEIGHT,rail),.022,BRUSHED,n=7)
    for side in screen_sides:
        _screen(m, f, s, mid+side*(span*.5+.012))


def _folded(m, f, s, z):
    """Two tip-up seats in the raised position, with hinges and inset pulls."""
    color = _bench_color(f)
    def at(d, y, u=0):
        return (s*(f.inner-d), f.F+y, z+u)

    m.box(at(.020, .61), (.04, .567, .981), BRUSHED)
    m.rod(at(.128, .427, -.497), at(.128, .427, .497), .026, INOX)
    for u in (-.46, 0, .46):
        m.box(at(.088, .395, u), (.172, .124, .039), INOX)
        m.rod(at(.171, .424, u), at(.182, .424, u), .014, SHADOW)
    for u in (-.23, .23):
        m.box(at(.059, .67, u), (.037, .408, .421), color, 'gel')
        # The pan has eased corners and a bevel around the exposed face.
        last = None
        for depth, width, height, r in ((.095, .41, .397, .035), (.155, .41, .397, .035),
                                        (.172, .381, .368, .023)):
            rim = [at(depth, .621+y, u+s*x) for x, y in rounded(0, 0, width, height, r)]
            if last is None:
                for i in range(2, len(rim)):
                    m.tri(rim[0], rim[i], rim[i-1], color, 'gel')
            else:
                for i in range(len(rim)):
                    m.quad(last[i-1], last[i], rim[i], rim[i-1], color, 'gel')
            last = rim
        for i in range(2, len(last)):
            m.tri(last[0], last[i-1], last[i], color, 'gel')
        m.box(at(.174, .721, u), (.006, .044, .155), SHADOW, 'rubber')
        m.rod(at(.18, .736, u-.077), at(.18, .736, u+.077), .009, INOX)
        _access_symbol(m,lambda a,b,h: at(.172+h,.592+b,u+s*a),.142)
        for du in (-.153,.153):
            m.rod(at(.172,.496,u+du),at(.175,.496,u+du),.008,BRUSHED,n=6)
            m.rod(at(.128,.427,u+du-.03),at(.128,.427,u+du+.03),.034,BRUSHED,n=10)
            m.box(at(.151,.46,u+du),(.038,.061,.055),INOX)
    # Low stainless protection bar under the exposed hinge.
    m.tube([at(.0,.302,-.434),at(.1,.302,-.434),at(.14,.302,-.392),
            at(.14,.302,.392),at(.1,.302,.434),at(.0,.302,.434)],.015,INOX)


def _r211_tipups(m, f, s, jamb):
    """Three raised pans on one yellow back, photographed in car 4199."""
    z = jamb+JAMB_GAP+TIP_WIDTH/2
    def at(d,y,u=0):
        return (s*(f.inner-d),f.F+y,z+u)

    # One continuous high-gloss back. The raised seat faces are steel.
    profile = ((.006,.322),(.069,.322),(.085,.340),(.087,.477),
               (.069,.635),(.054,.735),(.043,.778),(.033,.801),
               (.019,.805),(.004,.803))
    end = TIP_WIDTH/2
    sections = [[at(d-r,y,s*u) for d,y in profile]
                for u,r in ((-end,.004),(-end+.010,0),(end-.010,0),(end,.004))]
    _moulding(m,sections,GOLD,(.59,.61,.73,.79,.95,1,1.02,1,.94,.59))
    for side in SIDES:
        p = [at(d,y,side*end) for d,y in profile]
        for i in range(2,len(p)):
            m.tri(p[0],p[i-1],p[i],GOLD,'gel')
    m.box(at(.014,.812),(.028,.009,2*end),INOX)
    m.rod(at(.131,.347,-end),at(.131,.347,end),.027,INOX,n=10)
    for u0 in (-TIP_PITCH,0,TIP_PITCH):
        previous = None
        for d,w,h,r in ((.082,.450,.349,.030),(.142,.450,.349,.030),
                        (.188,.447,.308,.020)):
            rim = [at(d,.507+y,u0+u) for u,y in rounded(0,0,w,h,r,2)]
            if previous:
                for i in range(len(rim)):
                    m.quad(previous[i-1],previous[i],rim[i],rim[i-1],GOLD,'gel')
            previous = rim
        for i in range(2,len(previous)):
            m.tri(previous[0],previous[i-1],previous[i],BRUSHED)
        for side in SIDES:
            for h in (.382,.635):
                u = u0+side*.193
                m.rod(at(.188,h,u),at(.192,h,u),.007,INOX,n=6)

    # The plenum has a perforated intake both on the top and in front.
    m.box(at(.110,.166),(.219,.226,1.406),BRUSHED)
    for side in SIDES:
        a,b = side*.019,side*.658
        for i in range(10):
            y = .096+.014*i
            d = .040+.014*i
            m.quad(at(.221,y,a),at(.221,y,b),at(.221,y+.008,b),
                   at(.221,y+.008,a),SHADOW,'rubber')
            m.quad(at(d,.280,a),at(d,.280,b),at(d+.008,.280,b),
                   at(d+.008,.280,a),SHADOW,'rubber')
    m.box(at(.219,.279),(.014,.017,1.410),INOX)

    # Both banks have a two-rung divider between the folding seats and
    # the fixed bench. The full five-bar guard goes at the far end only.
    u = jamb+TIP_DIVIDER-z
    rail = f.inner-_rail_x(f)-.054
    neck = [(.340,.346),(.464,.346),(.493,.360),(.511,.394),
            (.519,.708),(.565,1.014),(.574,1.241),(.548,1.423),
            (.492,1.588),(.401,1.808),(.391,1.877),(.409,1.921),
            (.418,1.950),(rail,RAIL_HEIGHT)]
    m.tube([at(d,y,u) for d,y in neck],.0165,*handrail(f),n=8,caps=False)
    rim = [(.521,.619),(.141,.863),(.103,.869),(.074,.857),(.058,.832),
           (.055,.797),(.055,.741),(.516,.486)]
    m.tube([at(d,y,u) for d,y in rim],.014,*handrail(f),n=7,caps=False)
    m.rod(at(.0,.795,u),at(.055,.795,u),.015,BRUSHED,n=7,caps=False)
    # Large navy-on-yellow floor symbol and smaller blue wall sticker.
    _access_symbol(m,lambda a,b,h: at(.641-b,h,s*a),.613,deck=True)
    _access_symbol(m,lambda a,b,h: at(.003+h,1.116+b,-.533+s*a),.160)


def _pole(m, f, z, drop=0, x=0):
    """Aisle stanchion or straight pole beside a 4060 end ledge."""
    top = liner_height(f)-drop
    def at(y):
        return (x,f.F+y,z)
    yellow = f.code=='R160' or f.pilot
    if x:
        m.rod(at(.048),at(top),.017,*handrail(f),n=10,caps=False)
    elif f.new or (yellow and drop) or (f.code=='R179' and not drop):
        # The R179's split disappears in a straight view down the car.
        # Two grips separate along the length of the car, as on the R211.
        radius = .128 if f.new else .111
        if f.new:
            # The long 4043 gangway loop drops closer to the floor than
            # the short oval visible in front of cab 4199.
            low, high = (.49,1.848) if f.code=='R211T' else (.828,1.817)
        else:
            low, high = .691,1.779
        ring = rounded(z,(low+high)/2,2*radius,high-low,radius,4)
        m.tube([(0,f.F+y,u) for u,y in ring+[ring[0]]],.016,
               YELLOW if yellow else INOX,'paint' if yellow else 'chrome',
               n=9,caps=False)
        # The pilot's yellow grip stops at a bare lower stem.
        m.rod(at(.048),at(low),.017,INOX,n=9,caps=False)
        m.rod(at(high),at(top),.017,*handrail(f),n=9,caps=False)
    elif yellow:
        # Three-way yellow grips on the refurbished R160 centre posts.
        for i in range(3):
            angle = 2*math.pi*i/3+math.pi/6
            path = [(r*math.cos(angle),f.F+y,z+r*math.sin(angle)) for y,r in
                    ((.727,.014),(.776,.024),(.830,.077),(.871,.098),
                     (.912,.100),(1.605,.100),(1.649,.098),(1.686,.077),
                     (1.739,.024),(1.789,.014))]
            m.tube(path,.016,YELLOW,'paint',n=8,caps=False)
        for y in (.728,1.786):
            m.rod(at(y-.036),at(y+.036),.034,BRUSHED)
            m.rod(at(y-.004),at(y+.004),.035,SHADOW,'rubber',caps=False)
        m.rod(at(.048),at(.728),.018,INOX,caps=False)
        m.rod(at(1.786),at(top),.018,INOX,caps=False)
    else:
        m.rod(at(.048),at(top),.018,INOX,n=10,caps=False)

    # Shallow flared floor ferrule, rubber foot and ceiling sleeve. The
    # stainless flare is continuous all the way into the smaller tube.
    ring = [(math.cos(i*math.pi/5),math.sin(i*math.pi/5)) for i in range(10)]
    def rim(y,r):
        return [(x+r*u,f.F+y,z+r*v) for u,v in ring]
    a,b,c = rim(.004,.032),rim(.053,.025),rim(.055,.017)
    for i in range(len(ring)):
        m.quad(a[i-1],b[i-1],b[i],a[i],BRUSHED,'chrome')
        m.quad(b[i-1],c[i-1],c[i],b[i],INOX,'chrome')
    for a,b,r,c in ((0,.005,.033,SHADOW),(top-.061,top-.006,.024,INOX),
                    (top-.006,top,.042,BRUSHED)):
        m.rod(at(a),at(b),r,c,n=9)


def _rails(m, f, bays):
    rx = _rail_x(f)
    top = liner_height(f)
    for side in SIDES:
        x = side*rx
        doors = f.door_centres(side)
        def at(z, y=RAIL_HEIGHT, sweep=0):
            return (x+side*sweep, f.F+y, z)
        lo,hi = f.start+.16,f.end-.16
        if f.new:
            # The outermost R211 doors have a separate jamb pull. The
            # overhead run returns to the liner at the final seat guard.
            lo,hi = doors[0]+f.D/2-.012,doors[-1]-f.D/2+.012
        y = RAIL_HEIGHT
        # A short reverse bend shifts the rail over the R211's raised
        # yellow seats. Both end sockets still land on the steel light trim.
        turn = doors[0]+f.D/2+TIP_DIVIDER
        shift = .108 if f.new and f.cab else 0
        rail = [at(lo,top-.010),at(lo,y+.131,shift*.80),at(lo,y+.084,shift),
                at(lo+.015,y+.037,shift),at(lo+.052,y+.008,shift),
                at(lo+.096,y,shift)]
        if shift:
            rail.extend(at(turn+dz,y,shift*t) for dz,t in
                        ((-.156,1),(-.113,.975),(-.073,.858),(-.036,.701),
                         (.036,.299),(.073,.142),(.113,.025),(.156,0)))
        rail.extend((at(hi-.096),at(hi-.052,y+.008),at(hi-.015,y+.037),
                     at(hi,y+.084),at(hi,top-.01)))
        m.tube(rail,.0175,*handrail(f),n=9,caps=False)
        for z in (lo,hi):
            m.rod(at(z,top-.025),at(z,top),.031,BRUSHED,n=8)
        # Curved brackets over the jambs and along the wider seating
        # bays. The shoe sits just inside the edge of the lens.
        sweep = .020 if f.new else f.inner-rx-.436
        hangers = [z+d*(f.D/2+.084) for z in doors for d in SIDES]
        for a,b in zip(doors,doors[1:]):
            span = b-a-f.D-.168
            n = 3 if f.new else 4
            hangers.extend(a+(b-a-span)/2+span*j/n for j in range(1,n))
        for z in hangers:
            if min(z-lo,hi-z)<.15:
                continue
            m.rod(at(z,top-.037,sweep),at(z,top,sweep),.022,BRUSHED,n=7)
            start = shift if z<turn else 0
            m.tube([at(z,y,start),at(z,y+.042,start*.36+sweep*.64),
                    at(z,y+.089,sweep),at(z,top-.018,sweep)],
                   .015,*handrail(f),n=7,caps=False)

    # Each central upright is midway between opposing benches. On a
    # staggered coach the doorway posts follow the opposite jamb average.
    posts = [(left+right)/2 for left,right in zip(bays[-1],bays[1])]
    if f.new and f.cab:
        # The two accessible spaces opposite each other in 4199 form a
        # clear bay. The first oval is at the door, past the folding pans.
        posts = posts[1:]
    drop = R211_DROP+.002 if f.new else top-LOW_SOFFIT
    both = not f.cab or f.new or f.code.startswith('R160')
    for i in ((0,-1) if both else (-1,)):
        if f.pilot and f.cab and i==-1:
            # Two end grips flank the passage to the connecting door. Their
            # offsets follow the foot and sleeve visible on the 4060 photo.
            for side in SIDES:
                _pole(m,f,f.end-.600,drop,side*.710)
            continue
        end = (f.door_centres(-1)[i]+f.door_centres(1)[i])/2
        _pole(m,f,end,drop)
    if f.pilot:
        # Keep the approach to the solid end clear as in the 4060
        # delivery view. The centre of the rail has a single oval.
        posts=[(f.doors[1]+f.doors[2])/2]
    for z in posts:
        _pole(m,f,z)
    y = f.F+2.018
    if f.new:
        a = f.doors[1]-.25 if f.cab else posts[0]-.57
        b = posts[-1]+.57
        if f.pilot:
            a,b = f.doors[1]-.25,f.doors[-2]+.25
        m.tube([(0,f.F+top,a),(0,y+.086,a),(0,y+.042,a+.011),
                (0,y+.011,a+.042),(0,y,a+.086),(0,y,b-.086),
                (0,y+.011,b-.042),(0,y+.042,b-.011),(0,y+.086,b),
                (0,f.F+top,b)],.016,*handrail(f),n=9,caps=False)
        for z in (a,b):
            m.rod((0,f.F+top-.012,z),(0,f.F+top,z),.033,BRUSHED,n=9)
    elif f.code in IRT:
        m.rod((0,y,posts[0]),(0,y,posts[-1]),.017,INOX,n=9,caps=False)
    else:
        # Parallel handrails with rounded cross returns. The R160 has
        # extra suspension sleeves midway along the long spans.
        span = posts[-1]-posts[0]
        rim = rounded(0,(posts[-1]+posts[0])/2,.242,span+.242,.121,5)
        m.tube([(x,y,z) for x,z in rim+[rim[0]]],.017,INOX,n=9,caps=False)
        for z in posts:
            m.rod((-.121,y,z),(.121,y,z),.016,INOX,n=7,caps=False)
        mounts = [posts[0]+.148,posts[-1]-.148]
        if f.code.startswith('R160'):
            mounts.extend((a+b)/2 for a,b in zip(posts,posts[1:]))
        for z in mounts:
            for x in (-.121,.121):
                m.rod((x,y,z),(x,f.F+top,z),.014,INOX,n=7,caps=False)
                m.rod((x,f.F+top-.026,z),(x,f.F+top,z),.021,BRUSHED,n=7)
    for z in posts:
        m.rod((0,y-.026,z),(0,y+.026,z),.024,BRUSHED)


def _perch(m, f, s, direction, jamb):
    """R211A/S leaning ledge over the service locker beside the last door."""
    near = jamb+direction*.168
    far = direction*(f.end-.110)
    mid, span = (near+far)/2, abs(far-near)
    white = 0xe3e6ed

    def at(depth, y, u=0):
        # The front of the locker stays plumb while its back follows the
        # lower wall. Keep the rolled lip proud of the latches and panel.
        flare = f.lower_slope*max(0.,f.waist-y)*min(1.,depth/.24)
        return (s*(f.inner-depth+flare), f.F+y, mid+s*u)

    def shell(profile, color, finish):
        # Join rounded horizontal sections. The front corners roll around
        # the sides of the locker and ease back into the wall above the lip.
        last = None
        for y,depth,inset,radius in profile:
            rim = [at(d,y,u) for u,d in rounded(0,depth/2,span-2*inset,depth,radius)]
            if last is None:
                for i in range(2,len(rim)):
                    m.tri(rim[0],rim[i-1],rim[i],color,finish)
            else:
                for i in range(len(rim)):
                    m.quad(last[i],last[i-1],rim[i-1],rim[i],color,finish)
            last = rim
        for i in range(2,len(last)):
            m.tri(last[0],last[i],last[i-1],color,finish)

    # Recessed plinth, wraparound steel case and the inset access door.
    shell([(.001,.238,.029,.022),(.063,.238,.029,.022)],0x565c65,'steel')
    shell([(.061,.266,.012,.024),(.072,.281,.006,.031),
           (.678,.281,.006,.031)],0x888f99,'steel')
    for d,w,h,c,finish in ((.283,.086,.591,BRUSHED,'steel'),
                           (.286,.102,.574,0x232830,'rubber'),
                           (.288,.115,.559,0x656a76,'steel')):
        m.box(at(d,.372),(.004,h,span-w),c,finish)
    for side in SIDES:
        u = side*(span/2-.094)
        for y in (.157,.587):
            m.rod(at(.290,y,u),at(.295,y,u),.011,INOX,n=8)
            m.rod(at(.295,y,u),at(.296,y,u),.004,SHADOW,n=6)
        m.box(at(.292,.372,u),(.005,.078,.047),BRUSHED)
        m.box(at(.295,.372,u),(.003,.065,.039),0x262930,'rubber')
        m.box(at(.303,.373,u),(.017,.027,.022),INOX,'chrome')
        m.rod(at(.311,.366,u-.014),at(.311,.366,u+.014),.006,INOX)

    # Rolled white nose, shallow stainless wear plate and coved back.
    # The plate and its fasteners stay below the sidewall bend.
    shell([(.667,.279,.008,.032),(.677,.298,.002,.038),
           (.694,.309,0,.043),(.712,.310,0,.043),
           (.726,.304,0,.041),(.733,.290,.002,.032),
           (.733,.095,.002,.026),(.738,.067,.002,.024),
           (.751,.049,.002,.020),(.772,.039,.002,.017),
           (.801,.036,.002,.016),(1.854,.036,.002,.016)],white,'paint')
    m.box(at(.190,.734),(.158,.003,span-.102),0x8a919a)
    for side in SIDES:
        for depth in (.125,.255):
            u = side*(span/2-.067)
            m.rod(at(depth,.735,u),at(depth,.737,u),.006,INOX,n=7)

    # Facing a closed end, the network map is over the right-hand ledge.
    # The opposite moulding has a brake recess. The passenger intercom is
    # on the bench side of the doorway, beside the window artwork.
    from r211_interior import locker
    locker(m, f, s, mid, s*direction < 0)


def _end_bays(m, f, s, doors):
    """Allocate the actual space between each outer jamb and bulkhead."""
    if f.code=='R211T':
        return
    front = doors[0]-f.D/2
    if f.code in R211_CLOSED:
        _perch(m,f,s,1,doors[-1]+f.D/2)
        if not f.cab:
            _perch(m,f,s,-1,front)
        return
    if f.cab and s<0 and f.code in (*IRT,'R143','R160A','R160B'):
        # A raised folding pair needs a metre including the hinge. Centre
        # it in the short cab bay so neither end intrudes on the opening.
        assert front-f.start >= 1.10, (f.code, front-f.start)
        _folded(m,f,s,(front+f.start)/2)
    if f.cab and s>0 and f.code in IRT:
        # Two inward-facing buckets between the cab and first doorway.
        span = min(.89,front-f.start-.18)
        _bench(m,f,s,front-.105-span/2,span,2,screen_sides=(1,))

    # The corner returns now start at the side sheet seam. Leave one
    # narrow gap there and measure each staggered IRT bay independently.
    outer = f.end-.025
    ends = [(doors[-1]+f.D/2+.105, outer)]
    if not f.cab:
        ends.append((-outer,front-.105))
    for a,b in ends:
        mid = (a+b)/2
        if f.code=='R160':
            # Standing zone and lean pad on the refurbished cars.
            y = f.F+.804
            x = s*f.inner
            m.box((x-s*.032,y-.092,mid),(.064,.192,b-a),GREY,'paint')
            m.rod((x-s*.042,y-.18,a),(x-s*.042,y-.18,b),.029,INOX)
            m.tube([(x,y,a),(x-s*.047,y,a),(x-s*.077,y,a+.033),
                    (x-s*.077,y,b-.033),(x-s*.047,y,b),(x,y,b)],.017,INOX)
            for z in (a,b):
                m.rod((x,y,z),(x-s*.017,y,z),.037,INOX)
        else:
            toward_door = -1 if mid>0 else 1
            if f.code in IRT:
                count = round((b-a)/.43)
            else:
                count = 2
            # Keep the doorway-facing divider at its jamb.
            span = min(b-a, count*.51)
            mid += toward_door*(b-a-span)/2
            _bench(m,f,s,mid,span,count,screen_sides=(toward_door,))


def build(m, f):
    if f.old:
        from smee_seats import build as buckets
        return buckets(m,f)
    bays = {}
    for s in SIDES:
        doors = f.door_centres(s)
        bays[s] = [(a+b)/2 for a,b in zip(doors,doors[1:])]
    _rails(m, f, bays)
    for s in SIDES:
        mids = bays[s]
        doors = f.door_centres(s)
        for i,mid in enumerate(mids):
            span = doors[i+1]-doors[i]-f.D-2*JAMB_GAP
            if f.new and f.cab and i==0:
                # Two fixed places and three raised seats on each wall.
                # The low divider is part of the tip-up assembly.
                _r211_tipups(m,f,s,doors[0]+f.D/2)
                split = TIP_WIDTH+.042
                _bench(m,f,s,mid+split/2,span-split,2,screen_sides=(1,),locker=1)
                continue
            priority,locker = 0,0
            if f.new:
                # Opposite corners have a single gold fixed priority place.
                # The fixed yellow places are beside R2 and L7. The
                # signed window and intercom face them across the aisle.
                if i==0 and s>0:
                    priority = -1
                elif i==len(mids)-1 and s<0:
                    priority = 1
                locker = -priority
                if f.pilot:
                    # In the delivery view the end bank is blue throughout.
                    priority = 0
            elif f.code.startswith('R160') and i in (0,len(mids)-1):
                locker = -1 if i==0 else 1
            _bench(m,f,s,mid,span,5 if f.new else 6,priority=priority,locker=locker)
            if f.pilot and i==1:
                # The July 2021 R4/R5 broadside shows a centre grab over
                # the joint between the two- and three-place pressings.
                z = mid-s*span/10
                path = ((.360,.347),(.483,.347),(.523,.359),(.544,.393),
                        (.550,.433),(.552,1.209),(.542,1.440),(.496,1.798),
                        (f.inner-_rail_x(f),RAIL_HEIGHT))
                m.tube([(s*(f.inner-d),f.F+y,z) for d,y in path],.016,*handrail(f),n=8,caps=False)
        _end_bays(m,f,s,doors)
