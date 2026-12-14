"""Floor, cab bulkhead and operator station. Controls and displays are unlettered."""
from math import cos, sin, pi
from mesh import rounded, sub
from walls import B_TECH, IRT

TRIM, DARK, SILVER, EDGE = 0x373d42, 0x192127, 0xa6aeb2, 0xd6dddf


def deck(m, f):
    color = 0x3b302a if f.code=='R46' else 0x232429 if f.old else 0x909090
    if f.old:
        from smee_finish import deck as shaded_deck
    else:
        from ntt_finish import deck as shaded_deck
    shaded_deck(m,f,color)
    for side in (-1, 1):
        x = side*(f.inner-.048)
        doors = f.door_centres(side)
        for z in doors:
            # The dimension over the thresholds includes the sill projecting
            # beyond the steel skin. Only the loading openings have this step.
            lip = (f.threshold-f.W)/2
            if lip > 0:
                sx = side*(f.x+lip/2)
                recess = min(.002,lip*.2) if f.old else 0
                m.box((sx-side*recess/2,f.F-.034,z),(lip-recess,.068,f.D),SILVER)
                if f.old:
                    # Red-painted step nose on the 75-foot cars. Leave the
                    # silver wearing strip exposed on the narrow IRT step.
                    c = 0x8b3028 if f.L>22 else 0x8a847b
                    m.box((side*(f.threshold/2-.003),f.F-.018,z),(.006,.027,f.D-.016),c,'paint')
                m.box((sx,f.F+.0008,z),(lip*.36,.0016,f.D-.016),TRIM)
            # Rebated threshold and grip ribs. The walking surface is y=F.
            m.box((x,f.F+.0008,z),(.096,.0016,f.D),SILVER)
            for i in range(4):
                m.box((x+side*(i-1.5)*.022,f.F+.002,z),(.008,.001,f.D-.015),TRIM)
        if f.new:
            for z in doors:
                # Slip-resistant yellow vinyl with three inset directional arrows.
                corners=[(side*(f.inner-.269+a),f.F+.0019,z+b)
                         for a,b in rounded(0,0,.338,f.D-.045,.063,5)]
                for i in range(2,len(corners)):
                    m.tri(corners[0],corners[i-1],corners[i],0xFFCD36,'paint')
                for k in (-1,0,1):
                    theta = -side*k*.776 if k else pi
                    def arrow(a,b):
                        return (side*(f.inner-.271+a*cos(theta)-b*sin(theta)),
                                f.F+.0026,z+k*.534+side*(a*sin(theta)+b*cos(theta)))
                    for pts in (((-.096,-.019),(.054,-.019),(.054,.019),(-.096,.019)),
                                ((.095,0),(.006,.096),(-.02,.071),(.049,0)),
                                ((.095,0),(.006,-.096),(-.02,-.071),(.049,0))):
                        m.quad(*(arrow(*pt) for pt in pts),0x121D40,'rubber')
        # Welded vinyl seams and flush inspection plates above truck pivots.
        m.box((side*.484, f.F+.00035,0),(.004,.0007,2*f.end),TRIM,'rubber')
        z = side*(f.end-2.48)
        x = side*.19
        m.box((x,f.F+.0007,z),(.514,.0014,.39),0x898e90)
        m.box((x,f.F+.0015,z),(.499,.001,.375),color,'floor')
        for dx in (-.219,.219):
            for dz in (-.153,.153):
                m.rod((x+dx,f.F+.002,z+dz),(x+dx,f.F+.003,z+dz),.008,SILVER,n=6)


def _r211_bulkhead(m, f, side, skin):
    """Cap the cab wall against the sloping light cove on each side."""
    # Unfolded stations follow the liner with a few millimetres of overlap.
    # A full-height rectangular plate would show through the roof shoulder.
    profile = [(.368,2.250),(.844,2.250),(.975,2.250),(1.195,2.258),
               (1.270,2.242),(1.325,2.230),(f.inner+.005,2.155)]
    previous = None
    for u,h in profile[::side]:
        rim = [(side*u,f.F+v,f.start+d)
               for v,d in ((0,-.058),(0,0),(h,0),(h,-.058))]
        if previous is None:
            m.quad(*rim,skin,'steel')
        else:
            for i in range(4):
                m.quad(previous[i-1],rim[i-1],rim[i],previous[i],skin,'steel')
        previous = rim
    m.quad(*reversed(rim),skin,'steel')


def partition(m,f):
    """Passenger face and equipment side of the full-width cab bulkhead."""
    y,z = f.F,f.start
    ntt = f.code in IRT or f.code in B_TECH
    skin = 0xd5be97 if f.code=='R46' else 0xbcbdb8 if f.old else 0xb8bfc2
    mat = 'paint' if f.code=='R46' else 'steel'
    if ntt and f.code in ('R160','R160A','R179','R188','R142A'):
        skin,mat = 0xDCE0DE,'paint'
    cap = None
    if f.code.startswith('R62'):
        # The IRT shoulders sweep down behind the light banks. Stop the
        # bulkhead, its corner channels and the electrical lockers just
        # above the visible liner, preserving the lower hardware datums.
        from smee_ceiling import high
        cap = high(f)+.006

    def plate(x,h,d,w,b,l,c,t='steel'):
        if cap is not None and h+b/2>cap:
            bottom = h-b/2
            if bottom>=cap:
                return
            h,b = (cap+bottom)/2,cap-bottom
        m.box((x,y+h,z+d),(w,b,l),c,t)

    def stud(x,h,d,r=.007,c=EDGE):
        m.rod((x,y+h,z+d-.003),(x,y+h,z+d),r,c,'chrome',6)

    for side in (-1,1):
        w = f.inner-.368
        cx = side*(.368+w/2)
        if f.new:
            _r211_bulkhead(m,f,side,skin)
        elif f.code in ('R142','R142A','R188'):
            # The cast shoulders descend behind the cove lights.
            plate(cx,1.060,-.029,w,2.12,.058,skin,mat)
            plate(cx-side*.065,2.185,-.029,w-.13,.13,.058,skin,mat)
        else:
            plate(cx,1.125,-.029,w,2.25,.058,skin,mat)
        toe = .051 if ntt else .140
        plate(cx,toe/2,.005,w,toe,.010,SILVER)
        plate(cx,toe+.012,.007,w,.014,.014,EDGE,'chrome')
        # Nested vertical channels and gasket at the door return.
        plate(side*.365,1.026,-.024,.035,2.052,.082,TRIM,'rubber')
        plate(side*.369,1.024,.016,.023,2.048,.017,EDGE,'chrome')
        plate(side*.391,1.024,.006,.018,2.048,.011,SILVER)
        plate(side*(f.inner-.026),1.053,.009,.038,2.106,.018,SILVER)
        plate(side*(f.inner-.054),1.052,.005,.005,2.105,.012,TRIM)
        if f.new:
            from r211_interior import partition as r211_partition
            r211_partition(m,f,side)
        elif f.code.startswith('R62'):
            # Hinged kick-level service doors with folded horizontal louvers.
            px = cx + side*.020
            plate(px,.488,.005,w-.139,.613,.010,0x535a5e)
            plate(px,.488,.010,w-.153,.599,.009,skin,mat)
            plate(px,.433,.015,w-.275,.322,.005,0x25292b,'rubber')
            for i in range(12):
                h = y+.286+i*.026
                a,b = px-(w-.272)/2, px+(w-.272)/2
                m.quad((a,h,z+.031),(b,h,z+.031),(b,h+.017,z+.017),
                       (a,h+.017,z+.017),SILVER)
                plate(px,h-y,.031,w-.272,.004,.004,EDGE)
            for k in (-1,1):
                stud(px+k*(w-.191)/2,.739,.018)
                stud(px+k*(w-.191)/2,.217,.018)
            stud(px,.699,.020,.022,SILVER)
            plate(px,.699,.021,.018,.005,.003,DARK)
            # Folded trim and a 21 inch print on the IRT cab.
            pw = w-.222
            plate(px,1.330,.004,pw+.067,.952,.008,TRIM,'rubber')
            plate(px,1.330,.011,pw+.056,.944,.013,SILVER)
            size = 21*.0254
            plate(px,1.330,.018,size+.024,size+.049,.006,DARK,'rubber')
            plate(px,1.330,.021,size+.006,size+.026,.004,0xdedfdc,'paint')
            corners = [(px+u*size/2,y+1.33+v*size/2,z+.024)
                       for u,v in ((-1,-1),(1,-1),(1,1),(-1,1))]
            if side < 0:
                m.card('rider_guide',corners)
            else:
                m.card('ad_poster',corners,1,(2,2))
            for k in (-1,1):
                plate(px+k*(pw/2+.016),1.330,.020,.014,.933,.021,EDGE,'chrome')
                plate(px,1.330+k*.459,.020,pw+.014,.012,.021,EDGE,'chrome')
            # End grab rail with offsets, circular bases and return bends.
            x = side*.443
            for h in (.697,1.542):
                m.rod((x,y+h,z+.002),(x,y+h,z+.022),.036,SILVER,n=10)
            m.tube([(x,y+.697,z+.015),(x,y+.697,z+.052),(x,y+.705,z+.075),
                    (x,y+.724,z+.083),(x,y+1.515,z+.083),(x,y+1.534,z+.075),
                    (x,y+1.542,z+.052),(x,y+1.542,z+.015)],.015,EDGE)
        # Back of the partition. Cab-side electrical lockers have flush
        # pulls, narrow reveals and a separate bank of circuit breakers.
        plate(cx,1.139,-.066,w-.078,1.952,.016,0x525962)
        plate(cx,1.139,-.074,w-.097,1.935,.008,0xbbbaa9 if f.old else 0x747c80,'paint')
        plate(cx,.975,-.081,w-.10,.007,.006,TRIM)
        plate(cx-side*(w/2-.117),1.103,-.083,.049,.125,.012,DARK)
        plate(cx-side*(w/2-.117),1.103,-.091,.015,.123,.016,EDGE)
        if side==-1 and f.code in IRT:
            # The forward view through the offside pane on 7026, 7626
            # and 7876 shows closed locker doors. The status lamps and
            # card holders are on the narrow outboard door.
            seam=-f.inner+.337
            out=seam-.134
            plate(cx,1.509,-.081,w-.110,1.053,.006,0xB5B9B8,'paint')
            plate(seam,1.509,-.085,.007,1.052,.004,TRIM)
            plate(seam+.008,1.509,-.085,.009,1.052,.004,EDGE)
            for h in (1.042,1.673,1.948):
                plate(seam-.011,h,-.089,.013,.075,.012,SILVER)
            if f.code=='R142':
                for h in (1.142,1.355,1.597):
                    plate(out,h,-.086,.088,.034,.005,DARK)
                    plate(out,h+.008,-.089,.074,.009,.004,SILVER)
            else:
                plate(out,1.749,-.089,.162,.220,.012,SILVER)
                plate(out,1.749,-.096,.145,.204,.005,0x21292C,'paint')
                plate(out,1.457,-.088,.057,.125,.010,TRIM)
                plate(out,1.329,-.088,.137,.064,.010,DARK)
                if f.code=='R142A':
                    for j in range(3):
                        plate(out+.033,1.690+.034*j,-.100,.013,.012,.004,
                              0xA2C557 if j!=1 else 0x343C34,'paint')
                else:
                    # White card seen just above the outside corner of
                    # the sash on the Flushing set at Queensboro Plaza.
                    plate(out-.015,1.133,-.086,.178,.159,.005,TRIM)
                    plate(out-.015,1.133,-.090,.166,.147,.004,0xF5F4EC,'paint')
                    for i in range(5):
                        plate(out-.015,1.166-.015*i,-.093,.127-.005*(i%3),.004,.002,0xA1A5A7)
        elif side == -1:
            plate(cx,1.583,-.087,.487,.438,.023,TRIM)
            for row in range(4):
                plate(cx,1.452+row*.089,-.103,.452,.068,.016,0x111417)
                for col in range(8):
                    plate(cx+(col-3.5)*.055,1.446+row*.089,-.118,.033,.027,.024,
                          0x88774c if col==0 else 0x555c60,'paint')
        if not f.code.startswith('R62'):
            continue
        # Upper grille is a return vent above the poster case.
        plate(px,1.949,.006,pw+.048,.192,.012,SILVER)
        for i in range(6):
            plate(px,1.887+.024*i,.013,pw,.011,.006,TRIM,'rubber')

    plate(0,2.147,-.029,.736,.206,.058,skin,mat)
    plate(0,2.054,.011,.785,.047,.022,TRIM)
    plate(0,2.057,.024,.779,.029,.015,SILVER)
    plate(0,2.105,.008,2*f.inner-.024,.014,.019,EDGE)
    if f.old and not f.code.startswith('R62'):
        from smee_ends import partition as smee_partition
        smee_partition(m,f)
        skin,mat = 0xbcbdb8,'steel'
    elif f.old:
        cy,ph = 1.910,.082
        plate(0,cy,.009,3*ph+.010,ph+.012,.018,SILVER)
        m.card('rider_notices',[(u*1.5*ph,y+cy+v*ph/2,z+.019)
                               for u,v in ((-1,-1),(1,-1),(1,1),(-1,1))],
               2,(1,4),color=DARK)
    # A glazed port with a metal crush bead, rubber extrusion and sloped
    # return, modelled from both sides of the access door.
    pw,ph,cy = ((.220,.185,1.551) if f.code.startswith('R62') else
                (.482,.733,1.356) if f.old else
                (.437,.771,1.375) if ntt else (.475,.876,1.366))
    radius = .090 if ntt else .064
    if ntt:
        skin,mat = 0xB7BCBC,'steel'
    def rim(d, margin):
        return [(x,y+h,z+d) for x,h in rounded(0,cy,pw+margin,ph+margin,radius+margin/2,4)]
    glass = rim(-.027,0)
    for depth,side in ((-.048,-1),(-.007,1)):
        before = [(x,y+h,z+depth) for x,h in
                  ((.352,2.046),(-.352,2.046),(-.352,.005),(.352,.005)) for _ in range(5)]
        for after,c,t in ((rim(depth,.096),skin,mat),(rim(depth+side*.008,.073),EDGE,'chrome'),
                          (rim(depth+side*.011,.057),TRIM,'rubber'),
                          (rim(depth+side*.005,0),DARK,'rubber'),(glass,0x414548,'rubber')):
            for i in range(len(before)):
                pts = [before[i-1],before[i],after[i],after[i-1]]
                m.quad(*pts[::side],c,t)
            before = after
    for i in range(2,len(glass)):
        m.tri(glass[0],glass[i-1],glass[i],0xffffff,'glass')
    if ntt:
        from ntt_interior import cab_partition
        cab_partition(m,f)
        return
    plate(0,.118,-.004,.685,.213,.009,SILVER)
    plate(0,.227,.000,.679,.011,.007,EDGE)
    plate(0,.009,-.014,.721,.018,.086,TRIM)
    for h in (.223,.958,1.791):
        plate(-.347,h,.006,.069,.097,.017,SILVER)
        m.rod((-.353,y+h-.054,z+.018),(-.353,y+h+.054,z+.018),.011,EDGE)
        for k in (-1,1):
            stud(-.328,h+k*.028,.017)
    for side,dz in ((1,.002),(-1,-.057)):
        plate(.296,.861,dz,.076,.208,.021,SILVER)
        for h,r in ((.842,.022),(.907,.027)):
            m.rod((.296,y+h,z+dz),(.296,y+h,z+dz+side*.027),r,TRIM)
        m.tube([(.296,y+.907,z+dz+side*.022),(.296,y+.907,z+dz+side*.050),
                (.283,y+.907,z+dz+side*.063),(.176,y+.907,z+dz+side*.063),
                (.162,y+.907,z+dz+side*.046)],.012,EDGE)
    # The pneumatic closer and pivot arm sit under the header.
    plate(-.123,1.959,-.001,.281,.067,.031,SILVER)
    h1,h2,h3=1.997,2.025,2.051
    m.tube([(-.184,y+1.96,z+.008),(-.184,y+h1,z+.058),
            (.071,y+h2,z+.075),(.22,y+h3,z+.026)],.009,TRIM,n=6)


class Panel:
    """Instruments on a raked face. UV dimensions are metres, +d faces the seat."""
    def __init__(self,m,p):
        self.m,self.p=m,p

    def plate(self,u,v,d,w,h,l,c,mat='paint'):
        for s in (-1,1):
            q = [self.p(u+a*w/2,v+b*h/2,d+s*l/2) for a,b in
                 ((1,1),(-1,1),(-1,-1),(1,-1))]
            self.m.quad(*q[::s],c,mat)
            if s < 0:
                rear=q
        for i in range(4):
            self.m.quad(rear[i-1],rear[i],q[i],q[i-1],c,mat)

    def disc(self,u,v,d,r,l,c,mat='paint',n=10):
        self.m.rod(self.p(u,v,d),self.p(u,v,d+l),r,c,mat,n)

    def gauge(self,u,v,r,ivory,angle,dual=False):
        # Three concentric stampings, luminous tick scale, hub and pointer.
        ink = DARK if ivory else 0xcce1dc
        for d,ratio,col,mat in ((.002,1.0,SILVER,'chrome'),(.010,.934,0x1b2020,'rubber'),
                                (.016,.838,0xf1e6cc if ivory else 0x101b1e,'paint')):
            self.disc(u,v,d,r*ratio,.008,col,mat,24)
        def tick(a,b,d):
            return self.p(u+sin(a)*r*b,v+cos(a)*r*b,d)
        for i in range(-15,16):
            a = i*.155
            b = .58 if i%3==0 else .682
            w = .022 if i%3==0 else .012
            self.m.quad(tick(a-w,b,.0248),tick(a+w,b,.0248),tick(a+w,.789,.0248),
                        tick(a-w,.789,.0248),ink,'paint')
        for a,d,col in [(angle,.027,0xd94934)]+([(-.201,.030,ink)] if dual else []):
            self.m.rod(tick(a,-.21,d),tick(a,.65,d),r*.022,col,'paint',5)
        self.disc(u,v,.026,r*.099,.010,BRIGHT,'steel',8)

    def readout(self,name,x,y,w,h,depth):
        # Keep the blank, replaceable UV quad parallel to the cover glass.
        normal = sub(self.p(0,0,1),self.p(0,0,0))
        self.m.sign(name,self.p(x,y,depth),w,h,normal)

    def screen(self,x,y,w,h,name='cab_screen'):
        # Inset dark cover glass, bezel with four countersunk fasteners.
        self.plate(x,y,.009,w,h,.017,0x12191d,'rubber')
        self.plate(x,y+.004,.018,w-.019,h-.032,.008,0x41494b)
        self.plate(x,y+.004,.023,w-.026,h-.039,.004,0x10202b)
        self.readout(name,x,y+.004,w-.030,h-.043,.026)
        for t in (-1,1):
            for s in (-1,1):
                self.disc(x+t*(w/2-.007),y+s*(h/2-.007),.018,.0026,.002,SILVER,'steel',6)
        for i in range(6):
            self.plate(x+(i-2.5)*w*.12,y-h/2+.010,.020,w*.089,.008,.005,
                       0x556165 if i!=5 else 0x548384)

    def lamp(self,u,v,c):
        self.disc(u,v,.002,.012,.008,DARK,'rubber',8)
        self.disc(u,v,.010,.009,.004,c,'paint',8)


BRIGHT = 0xc9cdcb
RED,AMBER,GREEN = 0xc33d27,0xe9a434,0x3d8e69


def _r211_setback(x):
    """Depth of the operator housing behind the raked windscreen."""
    from math import tan
    from r211 import JAMB, RAKE
    return .006+max(0,x-JAMB)*tan(RAKE)


def _r211_housing(m,left,right,color):
    m.quad(*reversed(left),color,'paint')
    m.quad(*right,color,'paint')
    for i in range(4):
        m.quad(left[i-1],left[i],right[i],right[i-1],color,'paint')


def _r211_controls(m,f):
    """Rigid horizontal console. Keep the switch plates level with the keys."""
    x=(f.inner+.368)/2
    black=0x22242a
    def p(u,h,d):
        return x+u,f.F+h,-f.end+d
    def block(u,h,d,b,a,l,c,t='paint'):
        m.box(p(u,h,d),(b,a,l),c,t)
    def cheek(u):
        rear=_r211_setback(x+u)
        return [p(u,.726,rear),p(u,.854,rear),p(u,.854,.469),p(u,.726,.469)]
    # The moulded surround of the drop sash projects over the desk.
    # Finish the outer bank inboard of it so the keys stay exposed.
    _r211_housing(m,cheek(.383-x),cheek(f.inner-.061-x),0xdadadd)
    for u,v in ((-.220,.088),(.088,.220)):
        block((u+v)/2,.794,.375,v-u,.138,.194,black)
    # Twin dark switch inserts with white keyed fittings and a broad
    # yellow cap at the inside corner of each bank.
    def button(u,d,h,r,c):
        m.rod(p(u,h,d),p(u,h+.005,d),r+.002,TRIM,'steel',8)
        m.rod(p(u,h+.005,d),p(u,h+.016,d),r,c,'paint',10)
    for s in (-1,1):
        k=s*.343
        block(k,.859,.370,.240,.013,.194,0x34373e)
        for j in range(2):
            for i in range(2):
                button(k+s*(.024+i*.057),.365+j*.066,.865,.018,black)
        for i,c in enumerate((RED,GREEN,BRIGHT)):
            button(k+s*(i*.056-.044),.305,.865,.017,c)
        button(k-s*.036,.367,.865,.027,BRIGHT)
        button(k-s*.079,.422,.865,.034,0xe7c53d)
        for t in (-1,1):
            for q in (-1,1):
                m.rod(p(k+t*.108,.865,.370+q*.084),p(k+t*.108,.869,.370+q*.084),
                      .005,EDGE,'chrome',6)
    from ntt_desk import legend
    keys=Panel(m,lambda u,v,d:p(u,.866+d,.370-v))
    for s in (-1,1):
        legend(keys,27,s*.343,.033,.001,.192,.022)
        legend(keys,28,s*.394,-.033,.001,.096,.019)
    legend(keys,29,.134,-.040,.001,.124,.022)
    legend(keys,0,-.143,.038,.001,.115,.048)
    # Short combined handle on a rounded fore/aft gate. The pivot stays
    # independent of the fixed shroud for all power and brake positions.
    block(0,.867,.378,.105,.010,.156,TRIM)
    m.rod(p(-.043,.871,.378),p(.043,.871,.378),.058,0x17191e,'rubber',16)
    for s in (-1,1):
        m.rod(p(s*.043,.871,.378),p(s*.046,.871,.378),.051,TRIM,'steel',12)
    with m.node('cab_controller',p(0,.893,.378)):
        m.rod(p(0,.893,.378),p(0,.959,.395),.010,TRIM,'steel',10)
        m.rod(p(-.049,.959,.395),p(.049,.959,.395),.016,black,'rubber',12)
    button(.134,.325,.863,.022,SILVER)
    block(.134,.885,.325,.049,.024,.016,BRIGHT)


def r211_displays(m,f):
    """Install the rigid controls and LCD bank after forming the side sheets."""
    _r211_controls(m,f)
    # Set the outboard edge 50 mm in from the unformed liner to clear
    # the upper wall and sash. Keep the inboard edge over the pedestal.
    w=.996
    x=f.inner-.050-w/2
    black=0x22242a
    def p(u,h,d):
        return x+u,f.F+h,-f.end+d
    a,b=cos(.164),sin(.164)
    def face(u,v,d):
        return p(u,.892+a*v+b*d,.272-b*v+a*d)

    # The outboard end of the windscreen sweeps back toward the driver.
    # Fit the back of the shroud to that plane, keeping all three LCDs
    # coplanar on the operator side and the right corner clear of the glass.
    def cheek(u):
        rear=_r211_setback(x+u)
        return [p(u,.854,rear),p(u,1.120,rear),
                face(u,.233,-.005),face(u,-.038,-.005)]
    _r211_housing(m,cheek(-w/2+.003),cheek(w/2-.003),black)
    m.box(p(0,.870,.260),(w-.007,.040,.047),black,'paint')
    bank=Panel(m,face)
    pitch=(w-.009)/3
    for col,name in ((-1,'cab_systems'),(0,'cab_screen'),(1,'cab_speed')):
        u=col*pitch
        bank.plate(u,.114,.005,pitch-.002,.240,.022,0x111318,'rubber')
        bank.plate(u,.117,.017,pitch-.009,.228,.006,black)
        bank.plate(u,.117,.021,.300,.190,.004,0x3b434a)
        bank.readout(name,u,.117,.292,.1825,.0245)
        for s in (-1,1):
            for t in (-1,1):
                bank.disc(u+s*.158,.117+t*.104,.020,.0031,.002,SILVER,'steel',6)


def r211_station(m,p,block,w,x):
    """The R211 wraps a three-display desk into a shallow side cabinet."""
    shell,trim,black = 0xdadadd,0xb9bbc2,0x22242a
    # White enamel knee return, inset access panel and folded footrest.
    block(0,.412,.071,w,.824,.151,shell)
    block(0,.382,.149,w-.172,.635,.009,TRIM)
    block(0,.382,.155,w-.180,.626,.007,trim)
    for t in (-1,1):
        block(t*(w/2-.038),.384,.195,.076,.768,.176,shell)
        for h in (.133,.646):
            m.rod(p(t*.39,h,.158),p(t*.39,h,.162),.006,SILVER,'steel',6)
    block(0,.069,.188,w-.16,.058,.075,TRIM)
    block(0,.105,.199,w-.16,.016,.091,SILVER,'steel')
    block(0,.116,.208,w-.19,.007,.050,DARK,'rubber')

    # Left communications column over the desk and its inset keypad.
    block(-.421,1.514,.103,.172,.776,.205,shell)
    block(-.421,1.603,.208,.135,.537,.009,black)
    block(-.421,1.436,.214,.093,.137,.005,DARK)
    block(-.421,1.480,.218,.062,.014,.005,0xaac868)
    for row in range(4):
        for col in range(4):
            block(-.445+col*.016,1.390+row*.016,.218,.012,.012,.006,BRIGHT)
    for row in range(5):
        block(-.381,1.622+row*.047,.215,.022,.021,.006,0x565443)
    m.rod(p(-.446,1.645,.212),p(-.446,1.645,.239),.021,TRIM,'rubber',12)
    for h in (1.156,1.262):
        block(-.421,h,.207,.126,.065,.010,black)
        block(-.421,h,.214,.080,.030,.005,0x17232e)

    # Wall-mounted switch box beside the split drop sash, recessed lower
    # enclosure and the short return desk along the outer sidewall.
    block(.419,1.549,.122,.180,.706,.235,shell)
    block(.419,1.434,.243,.174,.283,.020,trim)
    for row in range(4):
        for col in range(3):
            u=.419+.053*(col-1)
            h=1.761-.060*row-(.040 if row>=2 else 0)
            d=.253 if row>=2 else .240
            c=0xb13033 if row==0 else 0xe3bf34 if row==1 and col==1 else black
            m.rod(p(u,h,d-.003),p(u,h,d+.004),.018,SILVER,'steel',8)
            m.rod(p(u,h,d+.004),p(u,h,d+.015),.015,c,'paint',10)
    block(.419,1.401,.266,.092,.092,.031,SILVER,'steel')
    m.rod(p(.419,1.401,.281),p(.419,1.401,.295),.040,BRIGHT,'paint',16)
    for dx in (-.013,0,.013):
        m.rod(p(.419+dx,1.411,.295),p(.419+dx,1.411,.297),.0025,DARK,'paint',6)
    block(.419,1.390,.296,.006,.008,.002,DARK)
    m.rod(p(.419,1.326,.253),p(.419,1.326,.268),.014,RED,'paint',10)
    block(.452,.390,.688,.144,.780,.821,shell)
    block(.378,.416,.771,.007,.610,.562,TRIM)
    block(.373,.416,.771,.008,.602,.554,trim)
    block(.368,.470,.771,.003,.037,.124,black)
    block(.452,.797,.779,.145,.035,.643,trim)
    def side_face(u,v,d):
        return p(.452+u,.856-.124*v+.992*d,.470+.992*v+.124*d)
    wing=Panel(m,side_face)
    wing.plate(0,.155,-.018,.144,.314,.042,shell)
    wing.plate(0,.155,.005,.127,.301,.004,black)
    for v in (.067,.157):
        wing.disc(0,v,.007,.031,.020,TRIM,'rubber')
        wing.plate(0,v,.031,.067,.019,.016,black)
    wing.disc(0,.248,.007,.028,.008,BRIGHT)
    m.card('rider_notices',[p(-.421+.060*u,1.262+.020*v,.2175)
           for u,v in ((-1,-1),(1,-1),(1,1),(-1,1))],2,(1,4),color=black)
    # Equipment lockers opposite the driving position.
    block(-2*x,.417,.155,w,.834,.318,shell)
    for k in (-.245,.245):
        block(-2*x+k,.425,.316,.457,.719,.009,TRIM)
        block(-2*x+k,.425,.322,.449,.711,.007,trim)
    block(-2*x+.297,1.380,.135,.392,1.089,.271,shell)
    block(-2*x+.297,1.365,.273,.371,1.013,.008,TRIM)
    block(-2*x+.297,1.365,.278,.362,1.002,.006,trim)
    block(-2*x+.331,1.522,.284,.115,.171,.009,black)
    block(-2*x+.16,1.270,.285,.040,.081,.012,TRIM)


def radio_desk(m,p,block,w,x,console):
    # Left desk and radio handset. The cord drops in a restrained loop.
    block(-2*x,.365,.109,w,.730,.248,console)
    block(-2*x,.747,.153,w,.041,.334,TRIM)
    block(-2*x,.772,.155,w-.016,.014,.318,SILVER,'steel')
    block(-2*x,.381,.237,w-.067,.604,.019,TRIM)
    block(-2*x,.383,.249,w-.085,.592,.008,console)
    for i in range(9):
        block(-2*x,.236+i*.031,.254,w-.22,.014,.006,TRIM,'rubber')
    radio=-2*x+w*.282
    block(radio,.836,.149,.208,.121,.189,0x393f40)
    block(radio,.842,.246,.195,.101,.012,0x192528)
    block(radio-.019,.861,.254,.123,.034,.008,0x123735)
    for i in range(6):
        block(radio-.077+.022*i,.822,.254,.017,.014,.009,0x8b8981)
    m.rod(p(radio+.064,.842,.252),p(radio+.064,.842,.274),.020,TRIM,'rubber',12)
    m.tube([p(radio-.205,.816,.149),p(radio-.182,.835,.149),
            p(radio-.068,.835,.149),p(radio-.052,.817,.149)],.021,DARK,'rubber')
    for u in (-.205,-.052):
        m.rod(p(radio+u,.78,.149),p(radio+u,.826,.149),.035,TRIM,'rubber',10)
    m.tube([p(radio-.205,.822,.149),p(radio-.24,.814,.325),p(radio-.226,.638,.369),
            p(radio-.19,.571,.368),p(radio-.131,.554,.368),p(radio-.091,.604,.368),
            p(radio-.073,.732,.346),p(radio-.075,.819,.238)],.009,DARK,'rubber',6)



def operator(m,f):
    x,y,z = (f.inner+.368)/2, f.F, -f.end
    console = 0xbeb397 if f.old else 0xdadadd if f.new else 0x4a515a
    w = f.inner-.397
    shaped = f.code in B_TECH
    if f.code in IRT:
        # The desk extends onto the floor of the formed cab end.
        z = -f.L/2+.338
    if shaped:
        # Trim the rear of the console to the swept cheek. Keep the bank
        # of instruments flat, with space behind the windscreen at both ends.
        z = -f.L/2+.430
    def p(dx,h,d):
        if shaped and d<.14:
            # Compress the hidden end of each mounting box progressively.
            # Preserve positive thickness even at the outside corner.
            t=min(1,max(0,(abs(x+dx)-.51)/.88))
            d+=(.14-d)*.87*t*t
        return (x+dx,y+h,z+d)
    def block(dx,h,d,b,a,l,c,t='paint'):
        if shaped and d-l/2<.14:
            Panel(m,p).plate(dx,h,d,b,a,l,c,t)
        else:
            m.box(p(dx,h,d),(b,a,l),c,t)
    if f.new:
        r211_station(m,p,block,w,x)
    elif f.old:
        from smee_desk import build
        from smees import cab_setback
        build(m,f,p,block,w,console)
        # Step the offside locker in from the recessed storm door and the
        # swept corner. Its handset is visible through the access door.
        z += .076
        radio_desk(m,p,block,w-.132,x,console)
        z -= .076
    else:
        from ntt_desk import build
        build(m,f,p,block,w,x)
        radio_desk(m,p,block,w,x,console)
    if shaped:
        shaped = False
        z = -f.L/2+.623
    # Anti-glare rollers and shallow housings above each windshield.
    for cx in (0,-2*x):
        top = 1.790 if f.new else 1.904
        # The Westinghouse and Kawasaki 75-foot castings return inside
        # the shade box at the upper corners of the quarter lights.
        span = w-.157 if f.code.startswith('R68') else w-.137 if f.old else w
        d = .068+cab_setback(f) if f.old else 0
        block(cx,top+.049,d+.040,span-.025,.125,.098,console)
        m.rod(p(cx-span/2+.035,top,d+.087),p(cx+span/2-.035,top,d+.087),.033,TRIM,'rubber',12)
        block(cx,top-.046,d+.115,span-.093,.095,.006,0x3c4549,'rubber')
        block(cx,top-.094,d+.115,span-.074,.009,.012,DARK)
    # Left-hand radio and keypad over the driver's windshield. Leave the
    # lower arc of the windshield unobstructed in the seated camera.
    if not f.old:
        h = 1.946 if f.new else 2.006
        block(-.167,h,.053,.311,.125,.137,TRIM)
        block(-.167,h,.123,.297,.115,.010,DARK)
        block(-.214,h+.013,.130,.151,.057,.006,0x13302d)
        for j in range(12):
            block(-.105+.024*(j%3),h-.035+.023*(j//3),.132,.018,.016,.009,
                  0x9ba29f if j!=2 else 0x873f31)
        for j in range(5):
            block(-.276+j*.031,h-.034,.131,.022,.012,.010,0x666869)
        if f.new:
            block(.154,h,.042,.283,.179,.117,0x232a30)
            block(.154,h,.104,.252,.148,.012,0x0d1b26)
            for j in range(4):
                block(.063+.056*j,h-.081,.102,.031,.006,.008,0x737b80)
    # The chair and controller sightline stay on the original cab datum.
    if not f.old:
        z = -f.L/2+.22
    # Adjustable fabric-upholstered chair, telescopic pedestal and foot rail.
    if not f.new:
        m.rod(p(-.214,.186,.32),p(.214,.186,.32),.026,SILVER)
    for h0,h1,r,c in ((0,.031,.179,TRIM),(.031,.344,.074,SILVER),(.344,.519,.056,DARK)):
        m.rod(p(0,h0,.823),p(0,h1,.823),r,c,'steel',16)
    for side in (-1,1):
        m.tube([p(side*.139,.503,.827),p(side*.139,.503,1.041),
                p(side*.139,.523,1.057),p(side*.139,1.036,1.057)],.018,TRIM)
        if f.new:
            continue
        m.tube([p(side*.158,.486,.824),p(side*.226,.486,.824),
                p(side*.247,.526,.824),p(side*.247,.792,.824)],.013,SILVER)
        block(side*.247,.794,.805,.061,.048,.267,DARK,'rubber')
        block(side*.247,.819,.805,.049,.011,.245,0x485155,'rubber')
    if f.new:
        block(0,1.130,1.034,.097,.119,.052,DARK)
        # The seat has a separate padded headrest with turned-in seams.
        previous=None
        for d,inset in ((-.070,.087),(-.055,.025),(-.026,0),(.032,0),(.064,.047),(.071,.088)):
            rim=[p(u,1.217+v,1.006-d) for u,v in
                 rounded(0,0,.288-inset,.210-inset,.077,4)]
            if previous:
                for i in range(len(rim)):
                    m.quad(previous[i-1],previous[i],rim[i],rim[i-1],DARK,'rubber')
            if inset>.080:
                for i in range(2,len(rim)):
                    a,b=rim[i-1:i+1]
                    m.tri(rim[0],a if d<0 else b,b if d<0 else a,DARK,'rubber')
            previous=rim
    for back in (False,True):
        rings = []
        for d,inset in ((-.052,.038),(-.036,0),(.032,0),(.057,.028)):
            pts = rounded(0,0,.452-inset,.493-inset,.064,5)
            rings.append([p(u,.876+v,.995-d+v*.092) if back else p(u,.57+d,.794-v) for u,v in pts])
        for i in range(len(pts)):
            for j in range(3):
                a,b = rings[j:j+2]
                m.quad(a[i-1],a[i],b[i],b[i-1],0x363f4b if j!=1 else DARK,'rubber')
        for rim in (rings[0],rings[-1]):
            for i in range(2,len(pts)):
                m.tri(rim[0],rim[i-1],rim[i],0x313947,'rubber')


def build(m,f):
    deck(m,f)
    if f.cab:
        partition(m,f)
        if f.new or f.code in IRT:
            operator(m,f)
