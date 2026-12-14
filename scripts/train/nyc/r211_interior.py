"""R211 window returns, passenger displays, map cases and ad rails. See INTERIOR-R211.md.

Wall and cove frames are formed with the shell. In each local frame u
points to the passenger's right, v up and d out towards the passenger.
"""
from math import cos, hypot, sin, sqrt

import ceiling
from mesh import rounded
from seating import handrail
from ntt_sides import call_station
from walls import EDGE, FIXED_DEPTH, FIXED_GASKET, INOX, SEAL, WINDOW_CENTER, WINDOW_HEIGHT, patch, stud


SIDES = (-1, 1)
WHITE, SATIN, SHADOW = 0xe6e8e8, 0xbac0c5, 0x565c63
SQUARE = ((-1,-1),(1,-1),(1,1),(-1,1))
INCH = .0254
# OUTFRONT Livecard and Livecard MAX diagonals. The active rectangles
# follow the square and 1920 x 360 on-board artwork templates.
WALL = 26.49 * INCH / sqrt(2)
BANNER = 47.8 * INCH / hypot(16,3)


def fixed_reveal(m,ring,join,field,inner,center,s,color,mat,narrow):
    """Return the saloon liner into the fixed glass, as on R211A 4060."""
    # Depth runs outboard from the white liner. The broad pressed return
    # takes most of the three inches. Only the rounded paint edge projects
    # into the car. The sash has less room by the cab partition.
    if narrow:
        profile = (
            (0,-.019,color,mat),
            (-.002,-.015,0xf8f9f7,'paint'),
            (.002,-.011,0xdfe1de,'paint'),
            (.052,.006,0xa4a7a5,'steel'),
            (.057,.012,0x808583,'steel'),
            (.057,.028,0xc5cac9,'steel'),
            (.061,.033,EDGE,'chrome'))
    else:
        profile = (
            (0,-.043,color,mat),
            (-.002,-.038,0xf8f9f7,'paint'),
            (.002,-.033,0xe2e4e1,'paint'),
            (.052,-.008,0xbec1bb,'steel'),
            (.057,-.002,0x878c89,'steel'),
            # Retaining flange, raised inner bead and shadow at the glass.
            (.057,.016,0xb6bab6,'steel'),
            (.052,.020,EDGE,'chrome'),
            (.052,.029,0xcbd0cd,'steel'),
            (.058,.034,0x838787,'steel'))
    for depth,inset,tint,material in profile:
        rib = ring(inner+depth,inset)
        join(field,rib,tint,material,-s)
        field = rib
    glass = ring(center,FIXED_GASKET)
    join(field,glass,SEAL,'rubber',-s)
    return glass


def hopper(m,f,s,z,w):
    """Closed top vent on the four unsigned lights. One pane spans both sashes."""
    # Use the same sightline correction as walls.bay before forming the
    # sloping shell. u is horizontal, h above floor and d into the reveal.
    center = WINDOW_CENTER-(FIXED_DEPTH-.050)*f.slope
    bar,top = center+.153,center+WINDOW_HEIGHT/2
    glass = FIXED_DEPTH
    half = w/2-FIXED_GASKET
    def p(u,h,d):
        return s*(f.inner+d),f.F+h,z+s*u
    def extrusion(lo,hi,profile,end_color):
        for i,(d,h,tint,material) in enumerate(profile):
            x,y = profile[i-1][:2]
            m.quad(p(lo,y,x),p(hi,y,x),p(hi,h,d),p(lo,h,d),tint,material)
        # Each clockwise profile begins at a point from which the whole
        # end can be filled, including the meeting rail's recessed step.
        for u in (lo,hi):
            cap = [p(u,h,d) for d,h,*_ in profile]
            for i in range(2,len(cap)):
                a,b = cap[i-1],cap[i]
                if u == hi:
                    a,b = b,a
                m.tri(cap[0],a,b,end_color)

    # The meeting rail has an inclined top, a recessed bright line on
    # its lower face and a much shallower flange on the platform side.
    extrusion(-half-.003,half+.003,(
        (.046,bar-.011,0xc1c5bf,'steel'),
        (.036,bar-.008,EDGE,'chrome'),
        (.036,bar+.002,0x909493,'steel'),
        (.048,bar+.021,0xd6dad6,'steel'),
        (.069,bar+.025,0xb0b5b4,'steel'),
        (glass,bar+.025,SEAL,'rubber'),
        (glass+.011,bar+.019,0x707574,'steel'),
        (glass+.011,bar-.016,0xc2c7c6,'steel'),
        (glass+.007,bar-.025,EDGE,'chrome'),
        (glass,bar-.028,SEAL,'rubber'),
        (.059,bar-.028,SEAL,'rubber'),
        (.046,bar-.024,0x727779,'steel')),SHADOW)
    # Shallow cap and dark weather strip across the top of the hopper.
    # Leave the corner radii clear where the frame starts to turn.
    extrusion(-.342,.342,(
        (.069,top-.051,SEAL,'rubber'),
        (.046,top-.048,EDGE,'chrome'),
        (.046,top-.029,0xc4c7c2,'steel'),
        (.058,top-.026,SHADOW,'steel'),
        (glass,top-.034,0x747b79,'steel'),
        (glass,top-.051,SEAL,'rubber')),INOX)
    for a in SIDES:
        # Slanting sash stays run from the end shoe to a pivot in the
        # brushed return. Both the folded edge and the pin have depth.
        u = a*(half-.005)
        m.box(p(u,bar+.004,.064),(.038,.051,.024),INOX)
        stud(m,*p(u,bar+.003,.084),s,.005,SEAL)
        extrusion(u-.005,u+.005,(
            (.060,bar+.009,INOX,'steel'),
            (.042,bar+.003,0x8c9292,'steel'),
            (-.004,bar+.115,0x6f7578,'steel'),
            (.012,bar+.118,EDGE,'chrome')),0x979d9e)
        m.rod(p(u-a*.009,bar+.104,.009),p(a*(half+.070),bar+.104,.009),
              .006,INOX,n=7)
        # Twin flip catches straddle the upper rail. The latch nose faces
        # the aisle. The small exterior keepers sit beyond the glass.
        u = a*.267
        m.box(p(u,top-.024,.045),(.024,.045,.084),0x979d9a)
        m.box(p(u,top-.026,.030),(.009,.022,.071),SATIN)
        for b in SIDES:
            stud(m,*p(u+b*.028,top-.023,.024),-s,.004,SEAL)
        m.box(p(u,top-.035,.022),(.020,.011,.031),SHADOW)
        m.rod(p(u-.034,top-.043,.013),p(u+.034,top-.043,.013),.009,EDGE,n=8)
        m.box(p(u,top-.059,glass+.008),(.015,.018,.073),INOX)
        patch(m,*p(u,top-.059,glass+.016),s,.036,.007,SHADOW,'steel')
        for k in (-.26,-.04,.19):
            stud(m,*p(a*(w/2-.006),center+k,.056),-s,.0036,SHADOW)
        for t in (.114,.312):
            stud(m,*p(a*t,center-WINDOW_HEIGHT/2+.007,.056),-s,.0036,SHADOW)


def _corners(point,w,h,d):
    return [point(u*w/2,v*h/2,d) for u,v in SQUARE]


def _rings(m,point,profile):
    """Join successive outlines from the mounting plane to the inner seal."""
    last = None
    for w,h,r,d,tint,mat in profile:
        rim = [point(u,v,d) for u,v in rounded(0,0,w,h,r,2)]
        if last is not None:
            for i in range(len(rim)):
                m.quad(last[i-1],last[i],rim[i],rim[i-1],tint,mat)
        last = rim


def _wall(f,s,z,y,base=0):
    def point(u,v,d):
        return s*(f.inner-base-d), f.F+y+v, z+s*u
    return point


def _print(m,point,s,w,h,material,index=0,grid=(1,1),margin=0):
    """Mitered aluminium frame with a recessed card and glass retainer."""
    # Square print artwork fits a 21 x 22 inch wall case. The artwork
    # behind the side sign and the end map have their own aspect ratios.
    face = h+2*margin
    _rings(m,point,(
        (w+.046,face+.046,.007,0,None,None),
        (w+.046,face+.046,.007,.012,SHADOW,'steel'),
        (w+.038,face+.038,.004,.016,EDGE,'chrome'),
        (w+.008,face+.008,.002,.016,SATIN,'steel'),
        (w-.002,face-.002,.001,.012,SEAL,'rubber')))
    m.quad(*_corners(point,w+.002,face+.002,.010),0xddddda,'paint')
    m.card(material,_corners(point,w,h,.011),index,grid)
    for i in SIDES:
        for j in SIDES:
            stud(m,*point(i*(w/2+.012),j*(face/2+.012),.0168),-s,.0034)


def backboard(m,f,s,z):
    """A framed landscape print on the white back of the destination case."""
    point = _wall(f,s,z,1.597,.047)
    _print(m,point,s,.754,.290,'rider_art_short',int(s>0),(1,2))


def locker(m,f,s,z,has_map):
    """One printed system map per closed end, opposite the brake recess."""
    if has_map:
        _print(m,_wall(f,s,z,1.316,.036),s,.612,.612,'rider_map')
        return
    _brake(m,_wall(f,s,z+s*.202,1.430,.036),False)


def _brake(m,p,cab):
    """The same flush plate sits on a cab partition or a side return."""
    _rings(m,p,(
        (.259,.360,.010,0,None,None),
        (.251,.352,.008,.006,EDGE,'steel'),
        (.226,.327,.005,.006,INOX,'steel'),
        (.218,.319,.004,.003,SATIN,'steel')))
    m.quad(*_corners(p,.223,.323,.0025),0x979ca0,'steel')
    def label(u,v,d):
        return p(u,v+.074,d)
    if cab:
        m.card('ntt_placards',_corners(label,.190,.096,.004),1,(3,2))
    else:
        m.card('rider_notices',_corners(label,.192,.064,.004),3,(1,4),color=SEAL)
    m.quad(*(p(u*.059,-.038+v*.037,.004) for u,v in SQUARE),SEAL,'rubber')
    m.tube([p(u,v,d) for u,v,d in (
        (-.048,-.012,.004),(-.048,-.048,.024),(-.043,-.054,.024),
        (.043,-.054,.024),(.048,-.048,.024),(.048,-.012,.004))],.007,EDGE,n=6)
    for u in SIDES:
        for v in SIDES:
            m.rod(p(u*.118,v*.168,.006),p(u*.118,v*.168,.007),.004,SHADOW,'steel',6)


def end_number(m,p,first,*,cab=False):
    """Car ID and small end digit above the right-hand panel, flanked by pilots."""
    # The cab's flat centre gives way to the curved side liner above the
    # cabinet. Its paired pilots fit inboard of the number plate.
    center = .810 if cab else .869
    def at(x,u,v,d):
        return p(x+u,1.855+v,d)
    m.quad(*_corners(lambda u,v,d:at(center,u,v,d),.327,.094,.002),EDGE,'steel')
    m.card('rider_notices',_corners(lambda u,v,d:at(center-.038,u,v,d),.234,.078,.003),
           2,(1,4),color=SEAL)
    m.card('ntt_placards',_corners(lambda u,v,d:at(center+.121,u,v,d),.063,.063,.003),
           3 if first else 4,(3,2),color=SEAL)
    for s in SIDES:
        x = s*(.573 if cab else 1.124)
        m.quad(*_corners(lambda u,v,d:at(x,u,v,d),.101,.069,.002),EDGE,'steel')
        m.rod(at(x,0,0,.002),at(x,0,0,.009),.023,SEAL,n=10)
        m.rod(at(x,0,0,.009),at(x,0,0,.013),.018,0x85161d,'gel',10)


def partition(m,f,side):
    """Brushed cab lockers with a small notice and brake plate to the right."""
    def p(u,v,d):
        return u,f.F+v,f.start+d
    x = side*.886
    # Metal cabinet doors with a narrow return and flush catches.
    for h,height in ((.382,.434),(1.203,1.154)):
        m.box(p(x,h,.002),(.780,height,.004),SHADOW)
        m.box(p(x,h,.005),(.771,height-.009,.003),EDGE)
        m.box(p(x,h,.008),(.746,height-.036,.004),INOX)
        for u in (-.354,.354):
            m.rod(p(x+u,h,.010),p(x+u,h,.012),.008,SHADOW,'steel',6)
    if side>0:
        end_number(m,p,True,cab=True)
        _brake(m,lambda u,v,d:p(x+u,1.349+v,.010+d),True)
    else:
        # The left side is a plain panel on car 4199.
        for h in (.798,1.374):
            m.box(p(x+.329,h,.012),(.041,.103,.006),SEAL,'rubber')
            m.box(p(x+.335,h,.018),(.018,.089,.010),INOX,'chrome')


def _wall_lcd(m,f,s,z,network,tile):
    """Bulging white wall cassette with side fasteners and a square LCD."""
    p = _wall(f,s,z,1.596)
    _rings(m,p,(
        (.576,.594,.039,0,None,None),
        (.576,.594,.039,.014,SHADOW,'steel'),
        (.569,.587,.036,.047,0xbfc4cb,'paint'),
        (.551,.569,.027,.057,0xdadee3,'paint'),
        (.535,.548,.020,.060,0xf0f1f3,'paint'),
        (WALL+.012,WALL+.012,.009,.060,WHITE,'paint'),
        (WALL+.006,WALL+.006,.006,.055,SATIN,'steel'),
        (WALL-.002,WALL-.002,.004,.053,0x14171a,'rubber')))
    m.quad(*_corners(p,WALL+.004,WALL+.004,.050),SEAL,'paint')
    face = _corners(p,WALL,WALL,.052)
    if network:
        m.card('rider_map_screen',face)
    else:
        m.card('ad_screen_poster',face,tile,(2,2))
    for a in SIDES:
        for b in SIDES:
            stud(m,*p(a*.261,b*.110,.061),-s,.010,SATIN,8)
            stud(m,*p(a*.261,b*.110,.062),-s,.004,SHADOW)
        stud(m,*p(a*.118,-.263,.061),-s,.004,SHADOW)


def _intercom(m,f,s,z):
    # A small square service plate and key slot are above the black
    # emergency speaker. The accessibility decal belongs to the folding seat.
    p = _wall(f,s,z,1.796)
    m.box(p(0,0,.002),(.004,.157,.169),SATIN)
    stud(m,*p(0,0,.005),-s,.008,SEAL,4)
    for i in SIDES:
        for j in SIDES:
            stud(m,*p(.070*i,.065*j,.005),-s,.0037)
    call_station(m,f,s,z,f.inner)


def pocket(m,f,s,z,slot):
    """Locate fittings by the adjoining door leaf, from L2/R2 to L7/R7."""
    leaf = slot+2
    toward_window = 1 if leaf%2 == 0 else -1
    if (leaf==2 and (s<0 or f.cab)) or (leaf==7 and s>0):
        _intercom(m,f,s,z+.113*toward_window)
        return
    # The frames sit closer to the glazing than to the doorway. Leave
    # the vertical join at the edge of the liner exposed on both orders.
    z += .088*toward_window
    tile = (slot+(s>0)*2+int(f.cab))%4
    if f.code=='R211S':
        # Silver poster cases alternate with white square display units.
        if (leaf==3 and s<0) or (leaf==6 and s>0):
            _print(m,_wall(f,s,z,1.597),s,21*INCH,21*INCH,'rider_map',margin=INCH/2)
            return
        digital = leaf in ((4,6) if s<0 else (3,5))
    else:
        digital = 3 <= leaf <= 6
    if digital:
        network = f.code!='R211S' and ((leaf==3 and s>0) or (leaf==6 and s<0))
        _wall_lcd(m,f,s,z,network,tile)
    else:
        _print(m,_wall(f,s,z,1.597),s,21*INCH,21*INCH,'ad_poster',tile,(2,2),INCH/2)


def _banner(m,p,tile):
    """Flush cove screen, in a narrow dark gasket under the light trough."""
    w,h = 16*BANNER,3*BANNER
    _rings(m,p,(
        (w+.025,h+.025,.016,.001,None,None),
        (w+.018,h+.018,.013,.005,0xf4f5f3,'paint'),
        (w+.011,h+.011,.010,.006,SATIN,'steel'),
        (w-.002,h-.002,.006,.004,0x171c21,'rubber')))
    m.quad(*_corners(p,w+.016,h+.016,.002),0x10171a,'paint')
    m.card('ad_screen_wide',_corners(p,w,h,.003),tile,(1,4))


def _cards(m,p,span,tile):
    """A pair of bowed eleven-inch paper cards held by rolled edge rails."""
    long = span > 116*INCH+.04
    w,h = (116 if long else 92)*INCH,11*INCH
    # A second 22-inch panel next to a 46-inch card fills the 70-inch
    # carrier, allowing a one-inch white end margin on both sides.
    pieces = [(-w/2,46*INCH,tile),(-w/2+46*INCH,46*INCH,(tile+1)%4)]
    if long:
        pieces.append((w/2-23*INCH,22*INCH,tile+4))
    # Give each facet an equal share of the paper's height along the
    # curve. Uniform vertical steps would stretch the art near the rails.
    half_angle = .33
    radius = h/(16*sin(half_angle/8))
    def arc(t):
        angle = (2*t-1)*half_angle
        return radius*sin(angle),.003+radius*(1-cos(angle))
    for k in range(8):
        t,b = k/8,(k+1)/8
        y0,a = arc(t)
        y1,d = arc(b)
        def strip(u,length,extra=0):
            return (p(u,y0,a+extra),p(u+length,y0,a+extra),
                    p(u+length,y1,d+extra),p(u,y1,d+extra))
        m.quad(*strip(-w/2,w),WHITE,'paint')
        for start,width,cell in pieces:
            key,grid = ('ad_cove',(2,4)) if cell>=4 else ('ad_cove_wide',(1,4))
            m.card(key,strip(start,width,.0015),cell,grid,1-t,1-b)
        for u in (-w/2,w/2):
            m.quad(p(u,y0,a),p(u,y1,d),p(u,y1,0),p(u,y0,0),INOX)
    half_height,_ = arc(1)
    for s in SIDES:
        previous = None
        for v,d,tint in ((.006,0,SEAL),(.006,.029,INOX),(.002,.032,EDGE),
                         (-.004,.032,SATIN),(-.004,.024,SHADOW)):
            row = [p(q*w/2,s*(half_height+v),d) for q in SIDES]
            if previous:
                m.quad(*previous,*reversed(row),tint)
            previous = row


def _cove(m,f,s,start,end,index):
    """Bridge the wall and the light trim with one continuous pale fascia."""
    # The diffuser moulding tapers down to (1.221, 2.197) between doors.
    # Keep all four corners of the artwork on the fully raked wall panel.
    z,span = (start+end)/2,end-start
    base,sill = f.inner-.029,1.954
    run,rise = base-1.221,ceiling.liner_height(f)-.053-sill
    height = hypot(run,rise)
    def p(u,v,d=0):
        t = v/height+.5
        return s*(base-run*t-rise*d/height),f.F+sill+rise*t-run*d/height,z+s*u

    m.quad(*_corners(p,span,height,0),WHITE,'paint')
    # Close the bottom and each end against the metal over the door pocket.
    for edge in SIDES:
        u = edge*span/2
        m.quad(p(u,-height/2),(s*f.inner,f.F+sill,z+s*u),
               (s*f.inner,f.F+2.12,z+s*u),p(u,height/2),SATIN)
        m.quad(p(u,-height/2,.0008),p(u-edge*.003,-height/2,.0008),
               p(u-edge*.003,height/2,.0008),p(u,height/2,.0008),SHADOW)
    m.quad(p(-span/2,-height/2),p(span/2,-height/2),
           (s*f.inner,f.F+sill,z+s*span/2),(s*f.inner,f.F+sill,z-s*span/2),SATIN)
    if index==0 or index==len(f.doors):
        return
    tile = (index-1+int(f.cab)+2*int(s>0))%4
    if f.code=='R211S' or f.pilot:
        _cards(m,p,span,tile)
    else:
        for edge in SIDES:
            _banner(m,lambda u,v,d:p(u+edge*span/4,v,d),(tile+int(edge>0))%4)
        # The pair has a thin centre seam. There is no third, vented grille.
        m.quad(*_corners(p,.004,height,.001),SHADOW)
    for u in (-span*.34,0,span*.34):
        ceiling._r211_fixing(m,s*(base+.013),f.F+sill,z+u,.007)


def _leaf_id(m,p,side,leaf):
    """White-on-black L1–L8 and R1–R8 plates. Dimensions in millimetres."""
    # Stroke centre lines. The bends are shared by neighbouring strokes
    # so small letters have continuous silhouettes at platform distance.
    glyphs = {
        'L': (((0,30),(0,0),(18,0)),),
        'R': (((0,0),(0,30),(13,30),(18,26),(18,20),(13,15),(0,15)),
              ((10,15),(19,0))),
        1: (((2,23),(10,30),(10,0)),),
        2: (((0,22),(2,27),(6,30),(12,30),(17,27),(18,23),(17,18),(1,4),(0,0),(19,0)),),
        3: (((0,24),(5,30),(13,30),(17,26),(17,20),(12,16),(6,16)),
            ((12,16),(18,11),(18,5),(13,0),(5,0),(0,5))),
        4: (((15,0),(15,30),(0,10),(0,8),(21,8)),),
        5: (((17,30),(2,30),(1,15),(6,18),(13,18),(18,13),(18,6),(13,0),(5,0),(0,5)),),
        6: (((17,26),(13,30),(6,30),(1,25),(0,17),(0,6),(5,0),(13,0),(18,5),
             (18,12),(13,17),(6,17),(0,12)),),
        7: (((0,30),(18,30),(18,28),(10,16),(5,0)),),
        8: (((9,16),(3,19),(1,23),(2,27),(6,30),(12,30),(16,27),(17,23),
             (15,19),(9,16),(2,13),(0,9),(1,4),(6,0),(12,0),(17,4),(18,9),(16,13),(9,16)),),
    }
    m.quad(*_corners(p,.065,.055,.003),0x090a0a,'paint')
    for glyph,offset in (('L' if side<0 else 'R',-22),(leaf,4)):
        for path in glyphs[glyph]:
            units = [(a-x,b-y) for (x,y),(a,b) in zip(path,path[1:])]
            normals = [(-y/hypot(x,y),x/hypot(x,y)) for x,y in units]
            previous = None
            for k,(x,y) in enumerate(path):
                a,b = normals[max(k-1,0)]
                c,d = normals[min(k,len(normals)-1)]
                r = 2.65/(1+a*c+b*d)
                row = [p((x+offset+q*r*(a+c))*.001,(y-15+q*r*(b+d))*.001,.0038)
                       for q in SIDES]
                if previous:
                    m.quad(*previous,*reversed(row),WHITE,'paint')
                previous = row


def _jamb(m,f,s,z,leaf):
    """Stainless return, pilot lens, ID and the pull in unguarded bays."""
    p = _wall(f,s,z,0)
    patch(m,*p(0,.981,.001),-s,.098,1.946,INOX,'steel')
    patch(m,*p(0,1.921,.002),-s,.088,.052,EDGE,'steel')
    for u in (-.034,.034):
        stud(m,*p(u,1.921,.003),-s,.0038)
    m.rod(p(0,1.921,.002),p(0,1.921,.007),.020,SHADOW,n=10,caps=False)
    stud(m,*p(0,1.921,.007),-s,.020,EDGE,10)
    with m.node('pilot_'+('L' if s<0 else 'R')):
        stud(m,*p(0,1.921,.008),-s,.016,0x701f1a,10,'paint')
    _leaf_id(m,_wall(f,s,z,1.851),s,leaf)
    if leaf in (1,8) or (leaf==2 and f.cab):
        path = [(.011,.920),(.059,.920),(.081,.931),(.088,.951),
                (.088,1.714),(.081,1.734),(.059,1.745),(.011,1.745)]
        m.tube([p(0,y,d) for d,y in path],.0155,*handrail(f,INOX),n=9,caps=False)
        for y in (.920,1.745):
            m.rod(p(0,y,.001),p(0,y,.016),.024,SATIN,n=8)


def displays(m,f):
    """Eight FCSDs, two message panels and six independent ad racks."""
    width = f.D+.11
    clearance = .560 if f.code=='R211T' else .102
    for s in SIDES:
        start = f.start+(.008 if f.cab else clearance)
        for index,z in enumerate(f.door_centres(s)):
            _cove(m,f,s,start,z-width/2,index)
            ceiling._r211_door_display(m,f,s,z,width)
            for k,edge in enumerate(SIDES):
                _jamb(m,f,s,z+edge*(f.D/2+.104),2*index+k+1)
            start = z+width/2
        _cove(m,f,s,start,f.end-clearance,len(f.doors))
    for direction in SIDES:
        z = ceiling._aisle_position(f,direction)
        ceiling.aisle_led(m,f,z)
        ceiling._r211_sensors(m,f,z)
