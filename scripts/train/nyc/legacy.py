"""R62/R62A, R46 and R68/R68A carlines, end castings and exterior hardware.

Transverse curves estimated from the NYCT sheet-r62, sheet-r62a and
sheet-r68 elevations at https://images.cf.nycsubway.org/images/cars/ .
Photographic checks: nycsubway.org images 114455 and 106896. Rail datum
and the full body envelope come from generate.spec.
"""
from math import cos, sin, pi, hypot
from walls import gutter

SIDES = (-1,1)
SKIN, LIP, SHADOW, DARK = 0xb2b6b7, 0xd4d7d7, 0x71777a, 0x343b3f


def sheet_limits(f):
    """The formed end extends back to a transverse joint in the roof.

    Preserve the deck, truck, door and cab-window stations. On the R62
    every end retains its casting, including the coupled intermediate cars.
    """
    if f.code.startswith('R62'):
        return -f.end+.300, f.end-.300
    return -f.end+(.360 if f.cab else 0), f.end


def _section(f, inset=0):
    # Use the same bowed carline for the body and its cast ends. The
    # IRT cars have a deeper roll, starting just above the door headers.
    short = f.code.startswith('R62')
    centre = .317 if f.code in ('R68','R68A') else .365 if f.code=='R46' else .352
    radius = f.x-centre-inset
    base = gutter(f) if short else f.H-.37
    rise = f.H-base-inset*.115
    blend = .54 if short else .65 if f.code=='R46' else .68
    for k in range(33):
        angle = k*pi/64
        x = centre+radius*cos(angle)
        y = base+rise*sin(angle)
        nx,ny = rise*cos(angle),radius*sin(angle)
        # Ease out of the ventilator land on a parabola and finish
        # on an ellipse tangent to the vertical side sheet.
        span = (centre+radius)**2
        sag = x*x/span
        # The IRT curve turns down more sharply at the rain strip. Its
        # changing weight also contributes to the slope of the normal.
        bow = blend+.26*sag**6 if short else blend
        dy = 1-sin(angle)-sag
        y += rise*bow*dy
        nx += rise*bow*(2*x*ny/span-cos(angle))
        if short:
            nx -= rise*dy*.26*6*sag**5*2*x*ny/span
        if not short:
            # Tighter roll into the eave. Do not lower the central
            # portion above the diffuser or change the roof envelope.
            drop = f.H-.37-gutter(f)
            y -= drop*sag**4
            nx += 8*drop*sag**3*x*ny/span
        length = hypot(nx,ny)
        yield x,y,nx/length,ny/length


def _grille(m,f,side,section):
    """End ventilation screens on the ribbed shoulder in the NYCT elevations."""
    if f.code=='R46':
        offset,span,last=1.22,.628,10
    elif f.code in ('R68','R68A'):
        offset,span,last=1.61,.76,12
    else:
        offset,span,last=1.28,.79,14
    width=span/2
    for end in SIDES:
        z=end*(f.end-offset)
        # Follow the existing roof normals. Stand just proud of the beads.
        def point(k,d,u):
            x,y,nx,ny=section[k]
            return side*(x+nx*d),y+ny*d,z+side*u
        def strip(k,a,b,depth,colour):
            m.quad(point(k,depth,a),point(k+1,depth,a),
                   point(k+1,depth,b),point(k,depth,b),colour)
        for k in range(4,last):
            if k in (4,last-1):
                strip(k,-width,width,.012,LIP)
            else:
                strip(k,-width,width,.008,DARK)
                for start in (-width,width-.042):
                    strip(k,start,start+.042,.012,LIP)
                for start in (-.15,.14):
                    strip(k,start,start+.01,.011,SKIN)
                m.quad(point(k,.009,-width+.042),point(k,.012,-width+.042),
                       point(k,.012,width-.042),point(k,.009,width-.042),SHADOW)
                def slat(u):
                    a,b=point(k,.012,u),point(k+1,.008,u)
                    return tuple(x+.48*(y-x) for x,y in zip(a,b))
                m.quad(point(k,.012,-width+.042),slat(-width+.042),
                       slat(width-.042),point(k,.012,width-.042),SKIN)


def crown(m,f):
    e,h = f.end,f.H
    z0,z1 = sheet_limits(f)
    section = list(_section(f))
    centre = section[-1][0]
    shell = m._prim('steel')
    for side in SIDES:
        previous = None
        for x,y,nx,ny in section:
            # Shared vertices along the roll produce an unbroken highlight.
            row = [shell.vertex((side*x,y,z),(side*nx,ny,0),SKIN)
                   for z in ((z0,z1) if side>0 else (z1,z0))]
            if previous:
                a,b = previous
                c,d = row
                shell.indices.extend((a,d,b,a,c,d))
                m.count+=2
            previous=row
        # Longitudinal beads crimped into each shoulder. Offset along the
        # local normal, below the highest point of the vent trays.
        ribs = ((4,6,8,11,13,15,18,20,22,24,26) if f.code in ('R68','R68A') else
                () if f.code=='R46' else (4,6,9,12,15,18,21,24,26))
        for k in ribs:
            x,y,nx,ny=section[k]
            def strip(t,d):
                return [(side*(x-ny*t+nx*d),y+nx*t+ny*d,z) for z in (z0+.018,z1-.018)]
            last=strip(-.016,-.001)
            for t,d,color in ((-.009,.006,SHADOW),(.009,.006,LIP),(.016,-.001,SKIN)):
                pair=strip(t,d)
                m.quad(last[0],last[1],pair[1],pair[0],color)
                last=pair
        _grille(m,f,side,section)
        # Narrow rolled gutter at the shoulder joint.
        if f.code!='R68A':
            for dy,col in ((-.008,SHADOW),(.004,LIP)):
                m.box((side*(f.x-.005),gutter(f)+dy,(z0+z1)/2),(.01,.011,z1-z0),col)

    def arc(x):
        return h+(section[-1][1]-h)*(x/centre)**2
    def face(x0,x1,a,b,color,lower=0):
        y0,y1=arc(x0),arc(x1)
        m.quad((x0,y0-lower,a),(x0,y0,b),(x1,y1,b),(x1,y1-lower,a),color)
    def centre_strip(a,b,color):
        for i in range(-6,6):
            face(centre*i/6,centre*(i+1)/6,a,b,color)
    # Two recessed louvre wells. Hardware stays under the roof envelope.
    start = e-(2.89 if f.code in ('R68','R68A') else 3.14 if f.code=='R46' else 2.46)
    stop = e-.65
    for s in SIDES:
        a,b = sorted((s*start,s*stop))
        centre_strip(s*stop,z0 if s<0 else z1,SKIN)
        # The rims follow the barrel. A full-height straight frame
        # stands above the silhouette when seen from track level.
        well = arc(centre)-.016
        m.quad((-centre,well,a),(-centre,well,b),(centre,well,b),(centre,well,a),DARK)
        for x in (-centre,centre):
            m.quad((x,arc(x),a),(x,arc(x),b),(x,well,b),(x,well,a),SHADOW)
        for z in (a,b):
            for i in range(-6,6):
                u,v = centre*i/6,centre*(i+1)/6
                m.quad((u,well,z),(u,arc(u),z),(v,arc(v),z),(v,well,z),SHADOW)
        for x in (-centre+.016,0,centre-.016):
            face(x-.016,x+.016,a,b,SKIN)
        n=round((b-a)/.052)
        for j in range(n):
            z=a+j*(b-a)/n
            for u in SIDES:
                middle = u*centre/2
                face(u*.018,middle,z,z+.039,SKIN,.014)
                face(middle,u*(centre-.033),z,z+.039,SKIN,.014)
        for z in (a+.012,(a+b)/2,b-.012):
            centre_strip(z-.012,z+.012,LIP)
    bays=round(2*start/1.43)
    for i in range(bays):
        z=-start+2*start*i/bays
        centre_strip(z,z+.009,SHADOW)
        centre_strip(z+.009,z+2*start/bays,0xb3b7b8 if i%2 else 0xb0b5b8)


def bonnet(end):
    """Roll the carline round the corner and form a continuous front wall."""
    m,f,d=end.m,end.f,end.d
    shoulder=gutter(f)
    previous=None
    for k in range(9):
        angle=k*pi/16
        depth=d*sin(angle)
        row=[]
        section=list(_section(f,d*(1-cos(angle))))
        for x,y,_,_ in section:
            row.append(end.p(x,y-f.F,depth))
        other = [(-x,y,z) for x,y,z in reversed(row)]
        if not f.code.startswith('R62'):
            x,y = section[-1][:2]
            row += [end.p(x*i/6,f.H-f.F+(y-f.H)*(i/6)**2,depth) for i in range(5,-6,-1)]
        row += other
        if previous:
            end.band(previous,row,end.base,end.finish,close=False)
            for j in (0,-1):
                a,b=previous[j],row[j]
                p,q=(a[0],f.F-.18,a[2]),(b[0],f.F-.18,b[2])
                m.quad(a,b,q,p,end.base,end.finish)
                m.quad(p,q,(0,q[1],q[2]),(0,p[1],p[2]),SHADOW)
        previous=row
    for a,b in zip(row,row[1:]):
        m.quad(a,b,(b[0],shoulder,b[2]),(a[0],shoulder,a[2]),end.base,end.finish)
    end.panel(-end.w,end.w,end.h,end.h+.15,.025,end.lining,reverse=True)
    for s in SIDES:
        x=s*f.inner
        m.quad(end.p(x,0,0),end.p(x,2.12,0),end.p(x,2.12,.025),end.p(x,0,.025),end.lining)
    end.box(0,2.243,.012,2*f.inner,.014,.024,end.lining)
    end.box(0,-.09,.012,2*end.w,.18,.024,SHADOW)


def refine(m,f):
    """Waist moulding, lower edge trim and end-face pressings."""
    if f.code in ('R46','R68','R68A'):
        from smees import refine
        return refine(m,f)
    z0,z1=sheet_limits(f)
    for s in SIDES:
        doors=f.door_centres(s)
        for a,b in zip((z0,*(z+f.D/2 for z in doors)),(*(z-f.D/2 for z in doors),z1)):
            # Two widely spaced pressed ribs on the R62 and R62A. The
            # rounded returns stop short of each door casing.
            for level in (.35,.77):
                def bead(z,direction):
                    return [(s*(f.x-.014+depth),f.F+level+h,z+direction*inset)
                            for h,depth,inset in ((-.033,0,0),(-.019,.010,.017),
                                                  (.019,.010,.017),(.033,0,0))]
                near,far=bead(a+.12,1),bead(b-.12,-1)
                if s<0:
                    near,far=far,near
                for k,col in enumerate((SHADOW,SKIN,LIP)):
                    m.quad(near[k],near[k+1],far[k+1],far[k],col)
                m.quad(*reversed(near),SKIN)
                m.quad(*far,SKIN)

            # Narrow vertical lap at the door pocket, flush at the corner.
            for z in (a+.067,b-.067):
                m.quad(*[(s*(f.x-.012),f.F+h,z+d) for h,d in
                         ((.006,-.002),(1.923,-.002),(1.923,.002),(.006,.002))],SHADOW)


def guard_pins(end,side):
    """Cable eyes at each coupled passenger corner of the 75-foot cars.

    The three lengths of sleeved chain are hung by the simulator after both
    cars have been placed. Keep the outer projection within the shell pitch.
    """
    d = end.d
    for y in (.182,.638,1.220):
        x=side*1.350
        end.box(x,y,d+.041,.084,.076,.034,0x56534d)
        end.box(x,y,d+.059,.067,.046,.008,0x8e8982)
        end.tube([(x+side*.021,y,d+.065),(x+side*.021,y,d+.09),
                  (x-side*.021,y,d+.09),(x-side*.021,y,d+.065)],.009,LIP,'steel',6)
