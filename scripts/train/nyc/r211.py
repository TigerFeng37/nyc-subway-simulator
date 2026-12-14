"""R211A, R211T and R211S cab mouldings and roof panelling.

Photo references for the estimated shoulder and bonnet curves:
https://files.mta.info/s3fs-public/2023-02/8-020323r211008.jpg
https://commons.wikimedia.org/wiki/File:R211T_Inaugural_run.jpg
https://media.timeout.com/images/106055400/image.webp

The cabin floor, thresholds, gangway, coupler pitch and roof datum are fixed.
All dimensions in this module are metres.
"""
from math import cos, pi, sin
from r211_section import crown_drop, roof_point
from mesh import Primitive, rounded, unit

# The two cab wings pivot about the jambs. The glazing and route display
# stay planar within the crowned moulding.
JAMB = .434
# Side elevation gives a 170 mm setback across the .77 m pane.
RAKE = .222
FADE = .334
SIDES = (-1, 1)


def closed_crown(end,arc):
    """Carry the bow of the end wall into the rounded header."""
    a,w,h,d=.381,end.w,end.h,end.d
    xs=[w,1.18,1.04,.91,.76,.62,a]
    # Group the arc samples at the exact shoulder stations of the sheet.
    xs=[u for u,n in zip(xs,(3,3,2,2,2,1,2)) for _ in range(n)]
    base=[end.p(u,h,d+.064*(1-(max(0,abs(u)-a)/(w-a))**2)) for u in xs+[-u for u in reversed(xs)]]
    end.band(arc,base,0xB6BBBE,'paint',close=False)


def closed_wing(end,s,a,top):
    """Bowed end pressing with a flat quarter light beside the sliding door."""
    from r160 import loft
    from walls import FIXED_DEPTH

    w,h,d=end.w,end.h,end.d
    x=.883
    sheet=.025
    glass=sheet+FIXED_DEPTH
    def depth(u):
        return d+.064*(1-((u-a)/(w-a))**2)
    def pt(u,y):
        return end.p(s*u,y,depth(u))
    def ring(m,z):
        return [end.p(s*u,y,depth(u)+z if z<=0 else z)
                for u,y in rounded(x,1.34,.406+2*m,.806+2*m,.107+m,4)]
    # The outer pressing bows toward the end door. Leave the seal shallow
    # at the outer jamb, where the glass is closest to the curved skin.
    contour=[(w,1.63),(w,h),(1.18,h),(1.04,h),(.91,h),(.76,h),(.62,h),
             (a,h),(a,top),(a,1.56),(a,1.08),(a,0),(.636,0),(.754,0),
             (.877,0),(1.014,0),(1.192,0),(1.31,0),(w,0),(w,1.08)]
    last=[pt(u,y) for u,y in contour]
    front=s<0
    for margin,z,col,mat in ((.087,0,0xB6BBBE,'paint'),(.083,-.003,0x60656A,'steel'),
                             (.078,0,0x91989D,'steel'),(.020,-.001,0xBFC3C6,'steel'),
                             (.012,-.002,0x888D91,'steel'),(.004,-.003,0x313536,'rubber'),
                             (0,glass,0x484E52,'rubber')):
        rim=ring(margin,z)
        end.band(last,rim,col,mat,front)
        last=rim

    # Car 4060 has a bright flat fixing strip rolled into a flared metal
    # return, a thin inner bead and a separate black glazing seal. Keep
    # the top of the strip 10 mm clear of the car number above it.
    inside=[end.p(s*u,y,sheet) for u,y in [(w,h),(a,h),(a,-.18),(w,-.18)] for _ in range(5)]
    last=ring(.055,sheet)
    end.band(inside,last,0xB6BBBE,'steel',not front)
    for margin,z,col,mat in ((.051,.022,0x7D8588,'steel'),(.029,.022,0xD4D9D9,'steel'),
                             (.024,.025,0xE4E5E0,'chrome'),(.013,.079,0xAFB4B1,'steel'),
                             (.010,.084,0x808682,'steel'),(.006,.084,0xD9DEDB,'steel'),
                             (0,glass,0x19252B,'rubber')):
        rim=ring(margin,z)
        rows=[last+last[:1],rim+rim[:1]]
        if s==end.s:
            rows.reverse()
        loft(end.m,rows,col,mat)
        last=rim
    end.band([end.p(s*x,1.34,glass)]*len(last),last,0xFFFFFF,'glass',not front)
    for side in SIDES:
        for level in SIDES:
            u,y=s*(x+side*.243),1.34+level*.241
            head=[end.p(u+.006*cos(k*pi/3),y+end.s*.006*sin(k*pi/3),.021) for k in range(6)]
            for i in range(2,len(head)):
                end.m.tri(head[0],head[i],head[i-1],0x71797D)
    end.band([pt(a,0),pt(a,top)],[end.p(s*a,y,d) for y in (0,top)],
             0x737C81,close=False)
    end.box(s*(a+.002),top/2,d+.010,.012,top,.022,0x33383E,'rubber')

    # Three cable ferrules per corner, with dark beds and steel clevises.
    # The tips project past the rolled corner without exceeding the gauge.
    for y in (.159,.706,1.253):
        end.box(s*1.505,y,.026,.036,.045,.049,0x404347,'rubber')
        for dy in (-.021,.021):
            end.box(s*1.504,y+dy,.025,.037,.004,.052,0xA9B1B5)
        end.m.rod(end.p(s*1.511,y,.035),end.p(s*1.511,y,.055),
                  .012,0xB7BABC,'chrome',8)
    # Paired returns on the jambs. The curved grips stand off the sheet
    # and are held by a separate mounting plate at either end.
    for y in (.571,1.615):
        u=s*.456
        for k in SIDES:
            t=y+k*.190
            end.box(u,t,d+.068,.035,.067,.012,0x4B525A)
            end.m.rod(end.p(u,t+k*.021,d+.074),end.p(u,t+k*.021,d+.077),.006,0xBFC5CB,'chrome',6)
        end.tube([(u,y-.19,d+.073),(u,y-.19,d+.100),(u,y-.184,d+.118),
                  (u,y-.168,d+.125),(u,y+.168,d+.125),(u,y+.184,d+.118),
                  (u,y+.19,d+.100),(u,y+.19,d+.073)],.010,0xB7BDC3,'chrome',7)


def connection(end,a,top):
    """Recessed closed-end doorway above a bowed tread and twin rub rails."""
    d,w=end.d,end.w
    end.panel(-a,a,top,end.h,d+.064,0xB6BBBE,'paint')
    end.box(0,top,d+.031,2*a,.012,.064,0x41474D)
    end.box(0,top-.010,d+.012,2*a,.010,.024,0x1A2026,'rubber')
    # Broadly arched in plan, with a short straight across the doorway.
    # The tread sits just inside the coupling plane even at its centre.
    def bow(x):
        return .213-.112*(max(0.,abs(x)-a)/(w-a))**2
    def sweep(points,profile,color):
        def row(x):
            z=bow(x)
            return [end.p(x,y,0 if t is None else z-t) for y,t in profile]
        last=row(points[0])
        for x in points[1:]:
            current=row(x)
            end.band(last,current,color,close=True)
            last=current
        for x in points[0],points[-1]:
            pts=row(x)
            for i in range(2,len(pts)):
                end.m.tri(pts[0],pts[i-1],pts[i],color)
    knots=[a,.546,.725,.889,1.042,1.174,1.288,1.387,w]
    cross=[-u for u in reversed(knots)]+knots
    sweep(cross,[(-.178,None),(-.178,.018),(-.016,.018),(-.016,None)],0x656C70)
    sweep(cross,[(-.016,None),(-.016,.003),(-.013,0),(-.002,0),(.001,.003),(.001,None)],0xC2C8CB)
    for s in SIDES:
        xs=[s*u for u in [.034]+knots]
        for y in (-.074,-.152):
            sweep(xs,[(y-.009,.021),(y-.009,.004),(y-.005,0),(y+.005,0),
                      (y+.009,.004),(y+.009,.021)],0xACB4B8)
    # The contrasting steel inset follows the door pocket to the sill.
    end.box(0,.003,.122,.756,.004,.100,0x959B9D)
    for k in range(4):
        end.box(0,.005,.087+k*.021,.747,.002,.004,0x424B51)


def doorway(end,a,top):
    """Return the cast jamb and lintel into the recessed storm-door leaf."""
    j,d=end.jamb,end.d
    def reveal(x,y,r,z):
        curve=rounded(0,y/2,2*x,y,r,5)[:12]
        return [end.p(x,0,z),*[end.p(u,v,z) for u,v in curve],end.p(-x,0,z)]
    end.panel(-j,j,top+.028,2.265,d,end.mask,'paint')
    last=reveal(j,top+.028,0,d)
    for x,y,r,z,c in ((.421,.026,.032,.098,end.mask),(.404,.020,.03,.104,end.mask),
                      (.387,.008,.024,.101,end.mask),(.379,0,.020,.088,0x122959),
                      (.373,-.010,.017,.046,0x091B36),(a,-.015,.016,.036,0x101822)):
        row=reveal(x,top+y,r,z)
        end.band(last,row,c,'paint',close=False)
        last=row
    end.panel(-a,a,top-.063,top-.015,.036,end.mask,'paint')
    for side in SIDES:
        end.panel(*sorted((side*a,side*j)),0,top,.025,end.lining,'paint',True)


def cheek(end,s,loop):
    """Build one continuous wing between the glazing, lamp well and sill."""
    d,w,j=end.d,end.w,end.jamb
    blue,silver=end.mask,end.base
    def points(row):
        return [end.p(s*x,y,d+z) for x,y,z in row]

    # The waist rolls forward below the screen, then tapers back into the
    # lamp. Use the same ridge for both skins so no patch covers the joint.
    ridge=[(j,.649,0),(.568,.649,.022),(.734,.649,.038),(.973,.649,.044),
           (1.067,.671,.041),(1.132,.711,.032),(1.342,.915,.017),(w-.036,.950,0)]
    rim=[ridge[-1],(w-.036,1.133,.005),(w-.078,1.884,.007),
         (w-.078,1.963,.006),(w-.076,2.005,0)]
    border=ridge[:-1]+rim+[(1.105,2.108,0),(.935,2.176,0),(.735,2.222,0),(.616,2.249,0),
                            (j,2.265,0),(j,2.136,0),(j,2.082,0),(j,.849,0),(j,.755,0)]
    outer=[(w,y,0) for _,y,_ in rim]
    end.band(points(outer),points(rim),silver,'paint',s<0,False)
    last=points(border)
    for offset,z,c,mat in ((.043,.020,blue,'paint'),(.035,.023,0x858C93,'steel'),
                           (.019,.018,0x3F424A,'steel'),(.008,.007,0x111820,'rubber'),
                           (0,.005,0x151D24,'rubber'),(0,.055-d,0x242932,'rubber')):
        row=loop(offset,d+z)
        end.band(last,row,c,mat,s<0)
        last=row

    # Silver undercut on the outside, blue up to the diagonal on the inside.
    # The lamp aperture has a clipped foot and a softer radius at the crown.
    edge=[(.649,.138,0),(.756,.138,0),(.849,.138,0),(1.113,.138,0),
          (w,.138,0),(w,.665,0),(w,.779,0),(w,.950,0),*reversed(ridge),(j,.138,0)]
    hole=[(.714,.175),(.799,.175),(.851,.186),(.893,.216),
          (1.347,.670),(1.387,.728),(1.404,.782),(1.408,.836),
          (1.400,.868),(1.382,.886),(1.354,.876),(1.203,.725),
          (1.099,.621),(.947,.469),(.796,.318),(.721,.243),(.705,.206)]
    def aperture(scale,dz):
        # The moulded roll flattens where the lamp meets the step. Keep
        # the reflector tray planar and recess its upper end more deeply.
        return points([(1.086+(x-1.086)*scale,.532+(y-.532)*scale,
                        dz-max(0,dz-.004)*max(0,1-(y-.175)/.18)**2) for x,y in hole])
    last=points(edge)
    for scale,dz in ((1,.027),(.988,.031),(.970,.033)):
        row=aperture(scale,dz)
        end.band(last[:9],row[:9],silver,'paint',s<0,False)
        end.band(last[8:]+last[:1],row[8:]+row[:1],blue,'paint',s<0,False)
        last=row
    for scale,dz,c in ((.954,.030,0x383B42),(.945,.019,0x242932),(.938,-.011,0x181A1F)):
        row=aperture(scale,dz)
        end.band(last,row,c,'paint',s<0)
        last=row
    end.band(points([(1.086,.532,-.011)])*len(hole),last,0x101519,'paint',s>0)


def _lip(w):
    """Bottom edge of the bright surround, shared with the blue mask."""
    return [(0,2.367),(.174,2.363),(.347,2.351),(JAMB,2.341),(.616,2.319),
            (.735,2.294),(.935,2.241),(1.105,2.169),(1.210,2.109),
            (1.307,2.052),(w-.076,2.005)]


def bonnet(end):
    """The front lip and the silver returns beside the raked glass."""
    f,m,h,d,w=end.f,end.m,end.h,end.d,end.w
    for s in SIDES:
        def point(x,y,z):
            return end.p(s*x,y,z)

        # One arch, split on the two door jambs and again at the cheek
        # stations. The outer edge descends into the corner post.
        edge = [point(x,y,d) for x,y in _lip(w)]
        base = [point(x,y,d) for x,y in
                ((0,2.265),(.174,2.265),(.347,2.265),(JAMB,2.265),(.616,2.249),(.735,2.222),
                 (.935,2.176),(1.105,2.108),(1.105,2.108),
                 (w-.076,2.005),(w-.076,2.005))]
        end.band(edge,base,end.mask,'paint',s>0,False)
        # Centre of the inner ceiling stays level. The returns above the
        # side glass drop with the casting instead of piercing it.
        inside = [(JAMB,2.232),(.616,2.232),(.735,2.214),(.935,2.154),
                  (1.105,2.092),(w,2.048)]
        end.band([point(x,y,.025) for x,y in inside],
                 [point(x,y,0) for x,y in inside],end.lining,'paint',s<0,False)
        x=s*f.inner
        m.quad(end.p(x,0,0),end.p(x,2.12,0),end.p(x,2.12,.025),end.p(x,0,.025),end.lining)
    end.panel(-JAMB,JAMB,h,2.232,.025,end.lining,reverse=True)
    end.box(0,-.09,.012,2*w,.18,.024,0x50565D)


def cap(end):
    """Loft the fitted roof seam into the lower, rounded front crown.

    Interpolate between the two finished profiles. Pitching the whole
    loft afterward pushes the intermediate rings above the shoulder.
    The full-width rear edge reproduces the deck folds in ceiling.roof.
    Its centre portion shares every 88 mm station with the equipment lid.
    """
    from section import projector
    f,m,h,d,w=end.f,end.m,end.h,end.d,end.w
    place = projector(f)
    def pitch(p):
        return place(p,(0,1,0),p[1]>=f.F+f.waist)[0]
    deck = f.x-.38
    rear = [(.088*i,h+.37) for i in range(11)]
    for i in range(3):
        rear.extend((deck-(3-i)*.088+x,h+.37-y) for x,y in
                    ((.021,0),(.031,.009),(.063,.009),(.073,0),(.088,0)))
    rear.extend((deck+.38*sin(i*pi/28),h+.37*cos(i*pi/28)) for i in range(1,15))

    # Cross sections from the centre rib to the cantrail. Join the
    # measured stations with short chords at the tight outer radius.
    stations = [(0,0,2.422),(2,.174,2.419),(4,.347,2.409),(5,JAMB,2.402),(7,.616,2.378),
                (10,.735,2.355),(16,.935,2.300),(25,1.105,2.232),
                (30,1.210,2.173),(34,1.307,2.118),(36,1.395,2.063),
                (38,1.431,2.029),(39,w,2.005)]
    front = [(0,2.422)]
    for (i,x,y),(j,u,v) in zip(stations,stations[1:]):
        front.extend((x+(u-x)*k/(j-i),y+(v-y)*k/(j-i)) for k in range(1,j-i+1))

    for s in SIDES:
        def form(x,y,z):
            return _placement(f,end.p(s*x,y,z),(0,1,0))[0]
        foot = [pitch(form(x,y,0)) for x,y in rear]
        face = [pitch(form(x,y,d)) for x,y in front]
        heights=(-.18,0,.138,.665,f.waist,.779,.950,1.133,1.884,1.963)
        def corner(x,d):
            return [pitch(form(x,h,d)) for h in heights]
        post = corner(f.x,0)
        jamb = corner(w,d)
        last,lower = foot,post
        for i in range(1,9):
            t=i*pi/16
            rise=1-cos(t)
            row=[]
            for a,b in zip(foot,face,strict=True):
                x=a[0]+(b[0]-a[0])*rise
                # Ease from the declining deck into a short rolled lip.
                blend=.72*max(0.,1-(a[0]/1.1)**2)
                y=a[1]+(b[1]-a[1])*(rise+blend*(sin(t)-rise))
                z=a[2]+(b[2]-a[2])*sin(t)
                row.append((x,y,z))
            end.band(last,row,0xC7CBD0,'paint',s>0,False)
            # Continue the rolled outer corner through the side wall.
            # The final row meets the cheek on its own vertical stations.
            upper = [(x+(u-x)*rise,y+(v-y)*rise,z+(p-z)*sin(t))
                     for (x,y,z),(u,v,p) in zip(post,jamb,strict=True)]
            end.band(lower+[last[-1]],upper+[row[-1]],end.base,'paint',s<0,False)
            a,b=lower[0],upper[0]
            m.quad(a,b,(0,b[1],b[2]),(0,a[1],a[2]),0x50565D)
            last,lower=row,upper

        # Rounded bright strip around the inset blue panel. Sample the
        # bottom edge at the exact corner stations of the front lip.
        lip=_lip(w)
        edge=[]
        for (i,_,_),(j,_,_),(x,y),(u,v) in zip(stations,stations[1:],lip,lip[1:]):
            for k in range(i,j):
                t=(k-i)/(j-i)
                edge.append(pitch(form(x+(u-x)*t,y+(v-y)*t,d)))
        edge.extend([pitch(form(*lip[-1],d))]*(len(face)-len(edge)))
        prev=face
        for t,bow in ((.28,.009),(.63,.012),(1,0)):
            row=[tuple(c+(e-c)*t for c,e in zip(a,b)) for a,b in zip(face,edge,strict=True)]
            row=[(x,y,z-bow*min(1.,(y-f.F-2.005)*7)) for x,y,z in row]
            end.band(prev,row,0xD8DADC,'paint',s>0,False)
            prev=row


def _placement(f, point, normal):
    # The formed cap has its own lower crown. Restrict the roof correction
    # to the actual roof seam and keep the upper glass and radio planar.
    on_deck = point[1] > f.H-.056
    if not f.cab or point[2] >= -f.end:
        point,normal = roof_point(f,point,normal)
    x,y,z = point
    nx,ny,nz = normal
    ax = abs(x)
    side = 1 if x > 0 else -1
    if f.cab and on_deck and 0 <= z+f.end < .42 and ax<1.1:
        # The side elevation shows the central deck descending over the
        # last half metre including the cast nose. Keep the gutter fixed.
        u=1-(z+f.end)/.42
        k=1-(x/1.1)**2
        y-=.057*u*u*k
        nx-=ny*.114*u*u*x/1.1**2
        nz-=ny*.114*u*k/.42
    if f.cab and z < -f.end+FADE and ax>JAMB and y>f.F-.19:
        # Retain planar wings back to the seam. A longer fade than the
        # maximum setback keeps the side sheet monotone up to the sash.
        fraction = min(1.,(-z-f.end+FADE)/FADE)
        angle = RAKE*fraction
        a,b = cos(angle),side*sin(angle)
        x = side*(JAMB+(ax-JAMB)*a)
        z += (ax-JAMB)*sin(angle)
        nx,nz = a*nx-b*nz,b*nx+a*nz
    return (x,y,z),unit((nx,ny,nz))


def _mould(m,f):
    for name,parts in m.nodes.items():
        if name not in ('body','mta_roundel','lamp_head','lamp_marker','rider_notices') and not name.startswith('sign_front_'):
            continue
        if name in m.pivots:
            m.pivots[name] = _placement(f,m.pivots[name],(0,1,0))[0]
        for mat,source in parts.items():
            target = Primitive()
            remap = []
            for point,normal,col,uv in source.vertices:
                x,y,z = point
                if y>f.H-.37 or (f.cab and z< -f.end+FADE and y>f.F-.19):
                    point,normal = _placement(f,point,normal)
                if f.cab and z<=-f.end+.001 and mat=='paint' and col==0x19418A:
                    col=0x12316A
                remap.append(target.vertex(point,normal,col,uv))
            target.indices = [remap[j] for j in source.indices]
            parts[mat] = target


def deck(m, f, edge):
    """Ribbed centre sheet and smooth HVAC covers between the roof shoulders.

    Views 08, 16 and 19 in the RenderHub gallery show the rib direction,
    the long narrow intake beside each cover and a small grille near the end.
    The folds fit inside the existing maximum height over rail.
    """
    h = f.H
    stop = f.end-4.39
    # Split each wide cover across the rib stations before forming it.
    # Its louvres and end returns must follow the very same arc.
    def bands(x0,x1):
        cuts = [x0]+[i*.088 for i in range(-9,10) if x0<i*.088<x1]+[x1]
        return zip(cuts,cuts[1:])

    def strip(x0,x1,z0,z1,a,b,color):
        if x1 < x0:
            x0,x1,a,b = x1,x0,b,a
        def height(x):
            return h-a+(a-b)*(x-x0)/(x1-x0)
        # The bonnet rake and the descending deck end at separate stations.
        # A long cover face would carry the nose drop across the entire lid.
        cuts = [z0,z1]
        if f.cab:
            cuts[1:1] = [z for z in (-f.end+FADE,-f.end+.42) if z0<z<z1]
        for l,r in bands(x0,x1):
            for u,v in zip(cuts,cuts[1:]):
                m.quad((l,height(l),u),(l,height(l),v),
                       (r,height(r),v),(r,height(r),u),color)
    # At either shoulder the final land and the side sheet share an edge.
    # Fold down into the channels instead of projecting past the roof datum.
    pitch = 2*edge/20
    fold = ((0,0,0xCACED0),(.23,0,0x9AA1A6),(.35,.011,0x767F86),
            (.65,.011,0xBEC6CB),(.77,0,0xCACED0),(1,0,None))
    for j in range(20):
        x = -edge+j*pitch
        for (u,a,col),(v,b,_) in zip(fold,fold[1:]):
            x0,x1=x+u*pitch,x+v*pitch
            strip(x0,x1,-stop,stop,a,b,col)
            if a+b:
                for z in (-stop,stop):
                    m.quad((x0,h,z),(x1,h,z),(x1,h-b,z),(x0,h-a,z),0x8B969E)
    for end in SIDES:
        def span(u,v):
            return sorted((end*(f.end-u),end*(f.end-v)))
        for u,v,color in ((0,.205,0xAFB6BB),(.205,.220,0x636F79),(4.37,4.39,0x727E88)):
            strip(-edge,edge,*span(u,v),0,0,color)
        z0,z1=span(.220,4.37)
        for side in SIDES:
            # Five folds form the side lip, black return and cover radius.
            profile=((.60,0,0xD9DDDF),(.68,.004,0xC6CBCF),(.731,.014,0xAAB5BF),
                     (.761,.032,0x373F45),(.836,.032,0x52616A),(.848,0,0xC5CBCE),(edge,0,None))
            for (x,a,col),(xx,b,_) in zip(profile,profile[1:]):
                strip(side*x,side*xx,z0,z1,a,b,col)
                for z in (z0,z1):
                    m.quad((side*x,h,z),(side*xx,h,z),(side*xx,h-b,z),(side*x,h-a,z),0x9BA6AF)
        for u,v in ((.220,.396),(1.158,4.37)):
            strip(-.60,.60,*span(u,v),0,0,0xD9DDDF)
        z0,z1=span(.396,1.158)
        for s in SIDES:
            strip(s*.60,s*.32,z0,z1,0,0,0xD9DDDF)
            strip(s*.32,s*.297,z0,z1,0,.012,0x969DA3)
        strip(-.297,.297,z0,z1,.012,.012,0x39444E)
        for z in (z0,z1):
            for l,r in bands(-.297,.297):
                m.quad((-.32 if l==-.297 else l,h,z),(.32 if r==.297 else r,h,z),
                       (r,h-.012,z),(l,h-.012,z),0x78858E)
        step=(z1-z0)/21
        for j in range(21):
            z=z0+j*step
            for l,r in bands(-.297,.297):
                m.quad((l,h-.011,z),(l,h-.002,z+.024),(r,h-.002,z+.024),
                       (r,h-.011,z),0xA1AAB1)
        for x in (-.15,0,.15):
            strip(x-.006,x+.006,z0,z1,0,0,0xCED1D2)


def _intakes(m,f):
    """Dark slotted intake grilles on the rolled roof beside each end cover."""
    for side in SIDES:
        for end in SIDES:
            z = end*(f.end-2.222)
            def at(x,u,rise):
                return side*x,f.H-crown_drop(f,x)+rise,z+u
            def strip(a,b,u,v,da,db,color):
                m.quad(at(a,u,da),at(a,v,da),at(b,v,db),at(b,u,db),color)
            for bank in (-1,1):
                mid=bank*.885
                for i in range(8):
                    x=1.184+i*.018
                    strip(x,x+.018,mid-.878,mid+.878,.005,.005,0x303940)
                    strip(x,x+.010,mid-.866,mid+.866,.007,.013,0x78838A)
                for offset in (-.878,.878):
                    u=mid+offset
                    strip(1.184,1.328,u-.008,u+.008,.015,.015,0xBBC2C5)


def door_fittings(end,a):
    """Recessed latch pockets, hinge knuckles and three joined V rails."""
    dark,bright,steel=0x18212B,0xACB2B7,0x505760
    end.box(0,.030,.046,2*a,.060,.018,0x30333B,'rubber')
    # From the platform the strap hinges are on the right, opposite
    # the three releases along the left edge of the blue door.
    for y in (.182,.739,1.357,1.757):
        end.box(-.352,y,.063,.072,.076,.045,0x192D50,'paint')
        end.box(-.391,y,.104,.054,.054,.019,steel)
        end.tube([(-.372,y-.044,.107),(-.372,y+.044,.107)],.012,dark,'steel')
        for d in (-.034,.034):
            end.tube([(-.372,y+d-.006,.107),(-.372,y+d+.006,.107)],.013,bright)
    for y in (.875,1.673):
        # Narrow upper pockets fit alongside the window gasket.
        w=.104 if y>.55 else .181
        x=a-w/2-.006
        end.plate(x,y,w,.134,.041,.046,.009,0x0B2251,0x132E60,'paint')
        end.box(.330,y,.053,.048,.026,.015,dark)
        end.tube([(.342,y,.042),(.342,y,.076),(.333,y,.085),
                  (x-.029,y,.085)],.010,0x969FA7,'steel')
        end.bolt(x-.026,y,.089,.011,steel)
    for s in SIDES:
        for y in ((.586,1.612) if s>0 else (1.612,)):
            x=s*.476
            for dy in (-.172,.172):
                end.box(x,y+dy,.093,.030,.058,.021,dark)
                end.bolt(x,y+dy*1.094,.105,.005)
            end.tube([(x,y-.172,.094),(x,y-.172,.138),(x,y-.157,.151),
                      (x,y+.157,.151),(x,y+.172,.138),(x,y+.172,.094)],
                     .009,0x2C3540,'steel')
    socket_details(end)
    # Turnbuckles and keeper collars stand ahead of the storm glass.
    end.tube([(0,.418,.191),(0,1.038,.191)],.012,steel,'steel')
    for y in (.424,.718,1.025):
        end.tube([(0,y,.177),(0,y,.204)],.023,dark,'steel')
        end.bolt(0,y,.204,.011,bright)
        for s in SIDES:
            u=y+.328
            end.box(s*.435,u,.102,.067,.053,.035,dark)
            end.box(s*.435,u,.134,.028,.034,.043,steel)
            end.bolt(s*.435,u,.156,.009,bright)
            end.tube([(s*.435,u,.148),(s*.410,u,.163),(s*.383,u-.020,.17),
                      (s*.042,y+.022,.191),(s*.014,y,.191)],.017,0x1D2128,'rubber')
            end.tube([(s*.406,u-.003,.165),(s*.343,u-.054,.174)],.018,steel)


def cab_step(end):
    """Pressed anti-climber with a shallow bow across the full apron."""
    w=end.w
    # Compensate for the later sweep around each jamb. The tread edge
    # follows a smooth arc from the flat storm sill into the lower cheeks.
    stations=[0,.23,JAMB,.57,.71,.86,.924,.966,1.12,1.26,1.361,w]
    for s in SIDES:
        def row(x):
            d=.213-.205*(x/w)**2+max(0,x-JAMB)*sin(RAKE)
            return [end.p(s*x,y,z) for y,z in (
                (.008,.034),(.008,d),(-.006,d),(-.012,d-.036),
                (-.071,d-.036),(-.076,d-.006),(-.089,d-.006),(-.094,d-.036),
                (-.146,d-.036),(-.15,d),(-.164,d),(-.167,.024))]
        colors=(0xA7ABAD,0xABB0B4,0x707A80,0x3D454A,0x858B90,0xACB2B4,
                0x51595D,0x3D454A,0x747C82,0x9DA2A5,0x363B41)
        last=row(0)
        for x in stations[1:]:
            current=row(x)
            for i,c in enumerate(colors):
                if .71<x<=1.361 and i==1:
                    c=0xF4BF26
                end.m.quad(last[i],last[i+1],current[i+1],current[i],c)
            last=current
        for i in range(2,len(last)):
            end.m.tri(last[0],last[i-1],last[i],0x696F73)
    tread(end)


def _cab(m,f):
    """Corner-post hatches, recessed hooks and returning grab irons."""
    def p(x,y,d):
        return x,f.F+y,-f.end-d
    for side in SIDES:
        def point(x,y,d):
            return p(side*x,y,d)
        m.box(point(1.419,1.038,.085),(.004,1.875,.003),0x525C66,'rubber')
        x=1.393
        for y in (1.344,1.623):
            m.box(point(x,y,.093),(.039,.067,.021),0x303844)
            for t in (-.023,.023):
                m.rod(point(x,y+t,.102),point(x,y+t,.107),.005,0x7C8792,'steel',6)
        m.tube([point(x,1.344,.096),point(x,1.344,.173),point(x,1.36,.189),
                point(x,1.607,.189),point(x,1.623,.173),point(x,1.623,.096)],
               .010,0x222A33,'steel',8)
        for y in (.145,.680,1.202):
            # Pivot eyes for the three outboard inter-car barriers.
            m.box(point(1.461,y,.068),(.078,.057,.047),0x202831,'rubber')
            for v in (-.029,.029):
                m.box(point(1.461,y+v,.092),(.080,.005,.012),0x747D85)
            m.rod(point(1.461,y,.084),point(1.461,y,.108),.017,0x909697,'steel',8)
            m.tube([point(1.461,y,.102),point(1.465,y,.140),point(1.465,y+.014,.148),
                    point(1.465,y+.014,.161),point(1.465,y,.170),point(1.465,y-.013,.160),
                    point(1.465,y-.013,.150),point(1.465,y,.140)],.005,0xB7BCC0,'chrome',6)


def refine(m,f):
    if not f.new:
        return
    if f.cab:
        _cab(m,f)
    _mould(m,f)
    _intakes(m,f)


def frit(end,s,loop):
    """Black ceramic border inside the driver's glass. The opposite wing
    is a painted light box with a route matrix behind the same flush pane.
    Corresponding vertices follow the 21 stations of the swept glass.
    """
    if s<0:
        backing=loop(.008,.039)
        end.band([end.p(-.912,1.411,.039)]*len(backing),backing,0x080B10,'paint',True)
        end.m.sign('sign_front_route',end.p(-.932,1.597,.045),.518,.518,(0,0,-1))
        return
    border=[(.622,1.033),(.636,1.021),(.656,1.017),(.954,1.017),
            (1.106,1.017),(1.165,1.017),(1.199,1.036),(1.212,1.063),
            (1.212,1.134),(1.187,1.828),(1.179,1.858),(1.164,1.871),
            (1.135,1.876),(.931,1.876),(.765,1.876),(.655,1.876),
            (.631,1.870),(.616,1.855),(.611,1.835),(.611,1.061),(.614,1.045)]
    inner=[end.p(x,y,.052) for x,y in border]
    end.band(loop(.004,.052),inner,0x0D1117,'paint')
    end.tube([(x,y,.052) for x,y in border+[border[0]]],.0033,0x181B1F,'rubber',6)
    # A small maker's plate in the black band above the viewing area.
    end.box(.760,1.935,.052,.079,.034,.002,0x454C50)
    for j in range(3):
        end.box(.756-.004*j,1.944-j*.009,.0535,.056-.014*j,.003,.001,0xC1C7C5)


def tread(end):
    """Side ladder, service receptacles and the two low outboard guards."""
    # Car 165 at Jefferson Av has a two-rung step under the driver's
    # corner. On 4049 the opposite corner carries four covered sockets.
    for x in (.946,1.238):
        end.box(x,-.438,.051,.026,.516,.074,0x666867)
        end.box(x,-.212,-.039,.032,.058,.195,0x505555)
        end.box(x,-.427,.091,.017,.499,.007,0x92948D)
    for y in (-.443,-.681):
        end.box(1.092,y,.057,.303,.026,.102,0x92958F)
        for i in (-1,0,1):
            end.box(1.092,y+.014,.059+i*.026,.282,.004,.012,0x505252)
        for x in (.946,1.238):
            end.bolt(x,y,.100,.010)
    end.box(-1.023,-.277,.005,.491,.175,.159,0x27282B)
    end.box(-1.023,-.206,.091,.515,.020,.060,0x474B51)
    for i in range(4):
        x=-1.023+(i-1.5)*.114
        end.box(x,-.298,.088,.089,.076,.044,0x78817F)
        end.box(x,-.304,.113,.074,.047,.009,0xAAA69A)
        end.tube([(x,-.325,.101),(x,-.376,.088),(x,-.418,.007),
                  (x,-.436,-.099)],.012,0x242428,'rubber',6)
        for a in SIDES:
            end.bolt(x+.031*a,-.302,.119,.005)
    for s in SIDES:
        end.box(s*.712,-.323,-.407,.197,.256,.144,0x393C3B)
        # Dark hanging rubber flap in an angle bracket ahead of each tyre.
        end.box(s*.722,-.563,-.410,.157,.305,.044,0x212223,'rubber')
        end.box(s*.722,-.625,-.383,.156,.009,.016,0x454741)
        end.box(s*.722,-.419,-.377,.185,.079,.026,0x535654)
        for j in SIDES:
            end.bolt(s*.722+j*.052,-.418,-.362,.014)
        end.tube([(s*.620,-.332,-.115),(s*.555,-.516,-.035),
                  (s*.423,-.539,.014),(s*.327,-.494,.023)],.011,0x232427,'rubber',6)
    # Two wear strips, tread beads and break lines in the anti-climber.
    for i in range(9):
        d=.076+i*.015
        width=min(.772,2*end.w*((.213-d)/.205)**.5-.025)
        end.box(0,.010,d,width,.004,.005,0x7E827E)
    for s in SIDES:
        for x in (.61,1.34):
            d=.213-.205*(x/end.w)**2+max(0,x-JAMB)*sin(RAKE)
            end.box(s*x,-.083,d-.020,.019,.150,.042,0x727471)
            end.box(s*x,-.083,d+.002,.008,.150,.005,0x323636)


def socket_details(end):
    # Fitted release handles and the black folded linkages alongside
    # the storm door. The blue moulding continues behind this hardware.
    for y in (.224,.467):
        end.plate(.284,y,.154,.152,.023,.045,.007,0x091738,0x1A294E,'paint')
        end.box(.326,y+.003,.058,.054,.045,.022,0x181D22)
        end.tube([(.350,y,.059),(.340,y,.086),(.326,y,.094),
                  (.249,y,.094)],.011,0x161C28,'steel',7)
        end.bolt(.347,y,.088,.007,0x969FA1)
    for i in range(2):
        y=.561+i*.346
        end.tube([(-.451,y+.161,.146),(-.482,y+.008,.179),
                  (-.477,y-.224,.184),(-.457,y-.262,.182),
                  (-.432,y-.265,.181),(-.415,y-.228,.173),
                  (-.417,y-.055,.164)],.014,0x181D29,'rubber')
        end.tube([(-.471,y-.241,.184),(-.458,y-.261,.184),
                  (-.437,y-.263,.181)],.0155,0x888884,n=6)
    for y in (.749,1.039,1.35):
        for s in SIDES:
            end.bolt(.441*s,y,.167,.012,0x979B9B)
            end.tube([(.422*s,y+.002,.177),(.407*s,y-.005,.177),
                      (.389*s,y-.021,.180)],.013,0x686D70,n=7)
    for s in SIDES:
        for y in (.451,.759,1.074):
            end.tube([(s*.067,y,.191),(s*.11,y+.037,.189)],.018,0x494D50,n=7)
