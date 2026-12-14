"""Passenger information, ad racks and side linings on R142 through R188.

Local u runs to a rider's right when looking at a side wall. All the
fittings are made before the side rake is applied, like the window glass.
See INTERIOR-NTT.md for the photographic and advertising specifications.
"""
from math import hypot

import ceiling
from mesh import rounded
from walls import (BLACK, EDGE, FIXED_DEPTH, FIXED_GASKET, FIXED_LIGHT, INOX,
                   IRT, SEAL, WINDOW_CENTER, WINDOW_HEIGHT, door_height, patch, stud)

SIDES = (-1, 1)
SQUARE = ((-1,-1),(1,-1),(1,1),(-1,1))
ENAMEL = 0xE4E6E4
RETURN = 0xB3B9BB
DIGITAL = ('R143', 'R160')
INCH = .0254
BANNER = 47.8*INCH/hypot(16,3)
TILE = 26.49*INCH/hypot(1,1)


def _sweep(m, p, profile, steps=2):
    """Join successive rectangular contours. Keep the centre open for an insert."""
    last = None
    for width,height,radius,y,d,colour,mat in profile:
        ring = [p(u,v,d) for u,v in rounded(0,y,width,height,radius,steps)]
        if last is not None:
            for i in range(len(last)):
                m.quad(last[i-1],last[i],ring[i],ring[i-1],colour,mat)
        last = ring


def _card(m,p,key,w,h,d,cell=0,grid=(1,1)):
    m.card(key,[p(u*w/2,v*h/2,d) for u,v in SQUARE],cell,grid)


def _at(p,x,y):
    return lambda u,v,d:p(x+u,y+v,d)


def _face(m,p,w,h,d,c,mat='steel'):
    m.quad(*(p(u*w/2,v*h/2,d) for u,v in SQUARE),c,mat)


def _notice(m,p,tile,width,d):
    _card(m,p,'rider_notices',width,width/3,d,tile,(1,4))


def _decal(m,p,tile,width,d):
    # The last quadrant of the end sheet contains both the narrow
    # warning and the wheelchair sticker. Use their own cell sizes.
    if tile==13:
        _card(m,p,'end_decals',width,width/5,d,13,(2,10))
    else:
        _card(m,p,'end_decals',width,width,d,tile,(4,4) if tile==15 else (2,2))


def _end_number(m,p,first):
    """Small car number and end identifier above the right-hand light."""
    _face(m,p,.179,.067,.003,EDGE)
    _notice(m,p,2,.168,.004)
    digit = _at(p,.140,0)
    _face(m,digit,.047,.047,.003,BLACK,'paint')
    if first:
        _face(m,digit,.008,.032,.004,EDGE,'paint')
        _face(m,_at(digit,-.006,.010),.006,.006,.004,EDGE,'paint')
    else:
        for j in (-1,0,1):
            _face(m,_at(digit,0,j*.013),.024,.006,.004,EDGE,'paint')
        for j in SIDES:
            _face(m,_at(digit,.009*j,.0065*j),.006,.007,.004,EDGE,'paint')


def _pilot(m,p):
    _face(m,p,.076,.056,.002,INOX)
    m.rod(p(0,0,.003),p(0,0,.008),.022,SEAL,'steel',8)
    m.rod(p(0,0,.008),p(0,0,.014),.016,0x982427,'gel',8)


def _station(m,p,brake):
    """Recessed brake plaque or narrow speaker and call button."""
    w = .199 if brake else .122
    _face(m,p,w+.008,.340,.002,SEAL)
    _face(m,p,w,.333,.003,0xC5C8C4)
    for side in SIDES:
        for end in SIDES:
            x,y = side*(w/2-.010),end*.154
            m.rod(p(x,y,.003),p(x,y,.004),.0035,SEAL,'steel',5)
    _notice(m,_at(p,0,.105),3 if brake else 0,w-.022,.004)
    if brake:
        _face(m,_at(p,0,-.012),.122,.113,.004,0x878F8D)
        _face(m,_at(p,0,-.012),.111,.098,.005,SEAL,'rubber')
        m.tube([p(x,y,d) for x,y,d in ((-.041,.018,.006),(-.041,-.021,.028),
                (-.032,-.029,.028),(.032,-.029,.028),(.041,-.021,.028),(.041,.018,.006))],
               .007,EDGE,n=6)
    else:
        for j in range(7):
            _face(m,_at(p,0,.051-.011*j),.071,.005,.004,SEAL,'rubber')
        m.rod(p(0,-.073,.004),p(0,-.073,.012),.023,SEAL,'rubber',10)
        m.rod(p(0,-.073,.012),p(0,-.073,.016),.017,0xB83130,'paint',10)


def cab_partition(m,f):
    """Passenger side of the cab. The glazing and cab lockers live in cab.py."""
    def p(x,y,d):
        return x,f.F+y,f.start+d
    pale = f.code in ('R160','R160A','R179','R188','R142A')
    x = -min(.855,f.inner-.390)
    w = min(.657,2*(-x-.50))
    hatch = _at(p,x,1.219)
    _face(m,hatch,w,1.090,.002,0x717878)
    _face(m,hatch,w-.009,1.080,.003,EDGE)
    _face(m,hatch,w-.024,1.067,.004,ENAMEL if pale else 0xBEC2C2,
          'paint' if pale else 'steel')
    for i in SIDES:
        catch = _at(hatch,w/2-.063,.342*i)
        _face(m,catch,.065,.065,.005,0x999991)
        _face(m,catch,.012,.012,.006,BLACK,'paint')
        _pilot(m,_at(p,i*.525,1.936))
        m.tube([p(.429*i,y,d) for y,d in ((1.258,.001),(1.258,.040),
                (1.276,.061),(1.676,.061),(1.694,.040),(1.694,.001))],.013,INOX,n=7)
    _face(m,_at(hatch,w/2-.063,0),.073,.096,.005,0x646C6C)
    _face(m,_at(hatch,w/2-.063,0),.019,.066,.009,EDGE)
    _end_number(m,_at(p,.605,1.756),True)
    _station(m,_at(p,.653,1.211),True)
    _station(m,_at(p,.889,1.211),False)
    # The door carries the return grille, no-entry sticker, two lean
    # warnings and a small latch opposite the upper hinge.
    _decal(m,_at(p,0,1.871),13,.314,.001)
    _decal(m,_at(p,0,.761),0,.138,.001)
    _decal(m,_at(p,0,.582),13,.314,.001)
    m.box(p(-.286,.803,.009),(.128,.110,.032),INOX)
    m.rod(p(-.286,.803,.024),p(-.286,.803,.046),.029,SEAL,'steel',8)
    m.box(p(-.264,.785,.050),(.055,.016,.022),EDGE)
    m.box(p(.374,1.795,.031),(.065,.063,.026),INOX)
    m.box(p(0,.307,.000),(.342,.330,.016),0x8C9291)
    _face(m,_at(p,0,.307),.294,.286,.009,0x343B3A,'rubber')
    for j in range(-9,10):
        _face(m,_at(p,0,.307+.014*j),.294,.004,.010,INOX)
        _face(m,_at(p,.014*j,.307),.004,.286,.011,INOX)
    m.box(p(0,.010,-.012),(.719,.020,.077),SEAL)


def closed_end(end):
    """Decals and latch on the slider. Wing plates follow the rake of the fixed glass."""
    m,f = end.m,end.f
    irt = f.code in IRT
    single = f.code=='R143'
    face = end.leaf-.039 if irt else .025
    def p(u,v,d):
        return end.p(-end.s*u,v,face-d)
    # Horizontal return grille over the door. The teeth sit just below
    # the low ceiling and between the two fixed lights.
    grille = _at(p,0,1.969)
    _face(m,grille,.753,.085,.004,INOX)
    for j in range(-2,3):
        _face(m,_at(grille,0,j*.013),.729,.007,.005,SEAL,'rubber')
    for j in range(-4,5):
        _face(m,_at(grille,j*.081,0),.005,.062,.006,INOX)
    if single:
        _decal(m,_at(p,.330,1.237),2,.087,.009)
        _decal(m,_at(p,0,.829),13,.340,.004)
        end.box(-end.s*.333,.915,face-.011,.060,.163,.023,INOX)
        end.tube([(-end.s*.333,y,face-d) for y,d in
                  ((.855,.020),(.855,.061),(.966,.061),(.966,.020))],.009,EDGE,n=6)
    else:
        for side in SIDES:
            _decal(m,_at(p,side*.191,1.850),13,.307,.004)
        _decal(m,_at(p,-.191,.793),2,.133,.004)
        _decal(m,_at(p,.191,.819),13,.282,.004)
        # The STOP notice adheres to the inside of the right-hand glass.
        _decal(m,_at(p,.191,1.077),1,.161,-.017)
        end.box(0,.886,face-.012,.091,.091,.023,INOX)
        end.box(0,.885,face-.026,.024,.056,.009,SEAL)
        end.box(-end.s*.037,.938,face-.032,.021,.130,.025,EDGE)
    # Window centres are measured along X, paper widths on the sloping wall.
    rake = end.rake if irt else .214
    def wing(x,y):
        def place(u,v,d):
            z = -end.s*(x+u/hypot(1,rake))
            # On the 60-foot cars the panel turns inward above the fixed
            # light. Its small number plate stands clear of the return.
            return end.at(z,y+v,-end.wall-d) if irt else end.p(z,y+v,.014-d)
        return place
    high = 1.900 if f.code=='R179' else 1.880
    _end_number(m,wing(.799 if irt else .909,high),end.s<0)
    for side in SIDES:
        _pilot(m,wing(side*(.533 if irt else .597),high))


def end_pockets(m,f,s):
    """Side panels beside the car ends, inboard of any narrow end sash."""
    doors = f.door_centres(s)
    for direction,edge in ((-1,doors[0]-f.D/2),(1,doors[-1]+f.D/2)):
        def at(distance,y):
            z = edge+direction*distance
            return lambda u,v,d:(s*(f.inner-d),f.F+y+v,z+s*u)
        if direction<0 and f.cab:
            # One black accessibility sticker on each side of the cab bay.
            p = at(.464,1.357)
            _face(m,p,.760,.959,.001,0x8B9291)
            _face(m,p,.750,.948,.002,ENAMEL,'paint')
            _face(m,at(.464,1.631),.750,.006,.003,0x858D8E)
            _face(m,at(.464,1.742),.152,.095,.003,INOX)
            _face(m,at(.464,1.742),.015,.015,.004,SEAL)
            _notice(m,at(.430,1.514),1,.342,.005)
            _decal(m,at(.430,1.302),15,.166,.005)
            _pilot(m,at(.182,1.776))
            # Short return bends into the flat cab-side jamb beside L1
            # and R1. Leave the lower foot clear of the folded seat.
            grip = at(.078,0)
            m.tube([grip(0,y,d) for y,d in ((.938,.001),(.938,.046),
                    (.956,.067),(1.732,.067),(1.750,.046),(1.750,.001))],.015,EDGE,n=7)
            for y in (.938,1.750):
                m.rod(grip(0,y,.001),grip(0,y,.007),.026,INOX,'steel',7)
            continue
        if f.code in ceiling.FIND:
            # Square ad beside the door. The priority label and controls
            # occupy the narrow wall at the far end of the short bench.
            center = .797
            _poster(m,s,at(.389,1.315),21*INCH,False,
                    (int(s>0)+2*int(direction>0)+int(f.cab))%4)
        else:
            center = .451
        _station(m,at(center,1.506),s==direction)
        _notice(m,at(center,1.248),1,.226,.006)
        _pilot(m,at(.148,1.763))


def fixed_reveal(m,series,ring,join,field,inner,center,s,color,mat):
    """Unbroken passenger-side moulding from the wall sheet to the fixed glass."""
    w,r,_ = FIXED_LIGHT[series]
    datum = ring(inner,0)
    a,b = datum[0],datum[len(datum)//2]
    z = (a[2]+b[2])/2
    floor = (a[1]+b[1])/2-WINDOW_CENTER
    n = len(datum)//4-1
    lip = -.012 if series=='R179' else -.006 if series in IRT else -.004

    def rim(depth,width,bottom,top,radius):
        mid = floor+(bottom+top)/2
        outline = rounded(z,mid,width,top-bottom,radius,n)
        if radius>r:
            # The lower two corners open into the flared sill and have
            # a softer radius than the ones tucked under the cove.
            lower = radius+.60*(WINDOW_CENTER-WINDOW_HEIGHT/2-bottom)
            split = 2*(n+1)
            outline[split:] = rounded(z,mid,width,top-bottom,lower,n)[split:]
        return [(s*(inner+depth),v,u) for u,v in outline]

    def step(row,tint,material='steel'):
        nonlocal field
        join(field,row,tint,material,-s)
        field = row

    # Square outer flange on the wall, then a rolled white rim. The bottom
    # flares much farther down, almost touching the aluminum seat-back cap.
    step(rim(0,w+.078,.8195,1.8645,.007),color,mat)
    step(rim(lip,w+.069,.824,1.860,.005),0x959E9D)
    step(rim(lip,w+.014,.833,1.854,r+.030),ENAMEL,'paint')
    step(rim(lip+.003,w+.004,.841,1.851,r+.024),0xF2F3EF,'paint')
    step(rim(.006,w-.004,.853,1.848,r+.019),ENAMEL,'paint')
    step(rim(.048,w-.014,.892,1.845,r+.006),0xD4D7D6,'paint')

    # The inboard face of the metal retainer sits well down the return.
    # Fold its edge back over a shadow line before the glazing rubber.
    step(ring(inner+.056,.008),RETURN)
    step(ring(inner+.056,.020),INOX)
    step(ring(inner+.060,.022),0x727A7A)
    step(ring(inner+.054,.025),EDGE,'chrome')
    step(ring(inner+.055,.031),0xC5CAC8)
    step(ring(inner+.062,.034),SEAL,'rubber')
    step(ring(inner+.062,.037),BLACK,'rubber')
    step(ring(center,FIXED_GASKET),0x424747,'rubber')

    for side in SIDES:
        u = z+side*(w/2+.019)
        for v in (1.035,1.350,1.663):
            stud(m,s*(inner+lip-.0006),floor+v,u,-s,.007,RETURN)
            stud(m,s*(inner+lip-.0012),floor+v,u,-s,.0035,SEAL)
        for v in (1.081,1.348,1.615):
            stud(m,s*(inner+.0554),floor+v,z+side*(w/2-.014),-s,.0039,SEAL)
    for v in (.914,1.836):
        for j in range(-2,3):
            stud(m,s*(inner+.0554),floor+v,z+j*w*.175,-s,.0039,SEAL)
    return field


def hopper(m,f,s,z,w):
    """Metal meeting rail, side stays and two catches closing the upper sash."""
    pane = f.inner+FIXED_DEPTH
    y = 1.555 if f.code.startswith('R160') else 1.564
    def p(u,v,d):
        return s*(pane+d),f.F+v,z+s*u

    # A second, shallow metal frame follows the top of the vent itself.
    # Both stiles end on the same extrusion that carries the side stays.
    r = FIXED_LIGHT[f.code][1]
    top = WINDOW_CENTER+WINDOW_HEIGHT/2
    last = None
    for d,inset,c,mat in (
        (-.023,.030,0,'steel'),
        (-.022,.047,0xC8CFCD,'steel'),
        (-.017,.051,EDGE,'chrome'),
        (-.002,.054,SEAL,'rubber'),
    ):
        arc = rounded(0,(top+y)/2,w-2*inset,top-y-2*inset,r-inset,4)
        row = [p(w/2-inset,y+.019,d)]
        row.extend(p(u,v,d) for u,v in arc[:len(arc)//2])
        row.append(p(-w/2+inset,y+.019,d))
        if last:
            for i in range(1,len(row)):
                m.quad(last[i-1],last[i],row[i],row[i-1],c,mat)
        last = row

    # Extrusion runs from jamb to jamb. The shallow outside face remains
    # below the outer skin while the folded edge projects into the recess.
    half = w/2-.022
    prev = (.004,.019)
    for d,h,c,mat in (
        (-.010,.024,SEAL,'rubber'),
        (-.030,.024,INOX,'steel'),
        (-.039,.018,EDGE,'chrome'),
        (-.043,.012,0xB9BFBE,'steel'),
        (-.043,-.009,0xC7CBC9,'steel'),
        (-.038,-.016,0x7D8583,'steel'),
        (-.025,-.018,EDGE,'chrome'),
        (-.012,-.018,INOX,'steel'),
        (-.012,-.023,SEAL,'rubber'),
        (.004,-.020,SEAL,'rubber'),
        (.004,.019,INOX,'steel'),
    ):
        a,b = prev
        m.quad(p(-half,y+b,a),p(-half,y+h,d),p(half,y+h,d),p(half,y+b,a),c,mat)
        prev = d,h
    patch(m,*p(0,y-.008,.0045),s,w-.072,.006,0x757C80,'steel')

    polished = f.code in IRT or f.code=='R179'
    for side in SIDES:
        # Thin polished links on the IRT and R179. The R143 and R160
        # have visibly broader dark stays beside the upper light.
        u = side*(w/2-.051)
        m.box(p(u,y+.002,-.021),(.057,.045,.041),INOX)
        stud(m,*p(u,y,.008),s,.005,SEAL)
        v = 1.701
        t = side*(w/2-.027)
        m.box(p(t,v,-.045),(.034,.026,.030),0x777F7E)
        radius = .006 if polished else .012
        m.rod(p(u,y+.004,-.050),p(t,v,-.062),radius,
              INOX if polished else 0x282B2B,'chrome' if polished else 'rubber',4)
        for h,j,d in ((y+.004,u,-.050-radius),(v,t,-.062-radius)):
            stud(m,*p(j,h,d),-s,.008,INOX,8)
            stud(m,*p(j,h,d-.001),-s,.0035,SEAL)

        # Latch plates are screwed to the head of the frame. A dark
        # thumb recess separates each bright lever from its mounting.
        u = side*(w/2-.260)
        m.box(p(u,1.814,-.033),(.029,.038,.108),INOX)
        patch(m,*p(u,1.809,-.048),-s,.073,.022,0x3F4647,'rubber')
        m.box(p(u,1.800,-.052),(.019,.014,.058),0xC1C6C5)
        m.box(p(u,1.795,-.061),(.012,.007,.061),EDGE,'chrome')
        for j in SIDES:
            stud(m,*p(u+j*.044,1.815,-.048),-s,.004,SEAL)


def _sign_back(m,f,s,y,z):
    """Model the passenger face of the *same* housing as the platform sign."""
    w,r,_ = FIXED_LIGHT[f.code]
    # The two halves share a sill. The exterior active area ends at 1.786 m.
    bottom = 2*(y-f.F)-1.786-.050
    height = 1.861-bottom
    mid = bottom+height/2
    def p(u,v,d):
        return s*(f.inner-d),f.F+mid+v,z+s*u

    # The pressed cheeks are continuous with the white window return.
    # Only the R143 has a recessed tri-colour LED matrix. The refurbished
    # R160 carries a different, full-colour LCD in this position.
    matrix = f.code=='R143'
    lcd = f.code=='R160'
    if matrix:
        width,high = .825,.165
    elif lcd:
        width,high = .861,.246
    else:
        width,high = 44*INCH,9.5*INCH
    dy = -.018 if matrix else 0
    r = r*.55 if f.code=='R179' else .021
    profile = [
        (w+.016,height,r,0,.005,0,'steel'),
        (w+.015,height-.003,r,0,.054,RETURN,'paint'),
        (w+.011,height-.007,r-.003,0,.065,ENAMEL,'paint'),
        (w+.004,height-.017,r-.011,0,.070,0xF1F2EF,'paint'),
    ]
    if matrix or lcd:
        radius = .015 if matrix else .004
        profile.extend((
            (width+.013,high+.013,radius+.007,dy,.070,ENAMEL,'paint'),
            (width+.005,high+.005,radius+.003,dy,.068,RETURN,'paint'),
            (width-.001,high-.001,radius,dy,.061,SEAL,'rubber'),
        ))
    else:
        # Hinged aluminum art card frame with a satin face and bright edges.
        profile.extend((
            (width+.045,high+.045,.008,0,.070,ENAMEL,'paint'),
            (width+.043,high+.043,.007,0,.075,0x767975,'steel'),
            (width+.037,high+.037,.006,0,.079,EDGE,'chrome'),
            (width+.014,high+.014,.004,0,.080,0xC6CAC6,'steel'),
            (width+.004,high+.004,.002,0,.077,EDGE,'chrome'),
            (width-.002,high-.002,.001,0,.074,0x6B6C67,'steel'),
        ))
    _sweep(m,p,profile,4)
    patch(m,*p(0,dy,.059),-s,width+.004,high+.004,BLACK)
    if matrix:
        m.sign('display_ad',p(0,dy,.060),width,high,(-s,0,0))
    elif lcd:
        _card(m,p,'ad_screen',width,high,.060,int(s>0)+2*int(f.cab),(1,4))
    else:
        _card(m,p,'rider_art',width,high,.073,int(s>0)^int(f.cab),(1,2))
        for k in SIDES:
            for j in SIDES:
                stud(m,*p(k*(width/2+.011),j*(high/2+.011),.081),-s,.0038,SEAL)
    # Bridge the full recess from the underside of the rider panel to
    # the platform-side sill. Its rubber lip ends just inside the glass.
    m.box(p(0,-height/2+.006,-.011),(.112,.012,w-.064),INOX)
    drop = .032 if f.code.startswith('R160') else .014
    m.box(p(0,-height/2-drop/2,-.052),(.022,drop+.004,w-.056),0x9DA5A5)
    m.box(p(0,-height/2-drop,-.063),(.024,.009,w-.065),SEAL,'rubber')
    for v,d,h,c in ((.004,.047,.012,0x484D4D),(.012,.062,.005,EDGE)):
        m.box(p(0,-height/2+v,d),(.018,h,w-.064),c)
    for k in SIDES:
        stud(m,*p(k*(w/2-.105),-height/2+.017,.071),-s,.004,0x737976)


def _rules(m,f,s,z):
    """The small black, three-symbol prohibition sticker above a card."""
    def p(u,v,d):
        return s*(f.inner-d),f.F+1.781+v,z+s*u

    patch(m,*p(0,0,.005),-s,.206,.079,BLACK)
    for u in (-.064,0,.064):
        stud(m,*p(u,-.003,.006),-s,.029,0xD72635,12,'paint')
        stud(m,*p(u,-.003,.0065),-s,.022,BLACK,12,'paint')
        if u<0:
            patch(m,*p(u,-.008,.007),-s,.034,.006,EDGE)
            for i in range(3):
                patch(m,*p(u+.014-.003*(i%2),i*.006,.007),-s,.003,.005,EDGE)
        elif u==0:
            stud(m,*p(.006,.010,.007),-s,.006,EDGE,7,'paint')
            patch(m,*p(.006,-.007,.007),-s,.009,.018,EDGE)
            patch(m,*p(-.004,-.001,.007),-s,.017,.005,EDGE)
            for j in (-1,1):
                patch(m,*p(-.013+.002*j,-.010+.003*j,.007),-s,.005,.004,EDGE)
        else:
            patch(m,*p(u,-.004,.007),-s,.033,.021,EDGE)
            for j in SIDES:
                stud(m,*p(u+j*.009,-.005,.0075),-s,.005,BLACK,7,'paint')
        m.quad(*(p(u+a,b-.003,.008) for a,b in
                 ((-.022,.016),(.016,-.022),(.022,-.016),(-.016,.022))),0xD72635,'paint')


def _leaf_tags(m,f,s,z,index):
    """L and R identification plates, one per sliding leaf on the fixed jamb."""
    # Joined vertical strokes keep L and 1 legible at aisle distance.
    segments = ('r','abdeg','ardg','rfg','acdfg','acdlg','ar','ardlg')
    bars = {
        'a':(0,10,12,3), 'b':(4.5,5,3,7), 'c':(4.5,-5,3,7),
        'd':(0,-10,12,3), 'e':(-4.5,-5,3,7), 'f':(-4.5,5,3,7),
        'g':(0,0,12,3), 'r':(4.5,0,3,20), 'l':(-4.5,0,3,20),
    }
    for i,edge in enumerate(SIDES):
        centre = z+edge*(f.D/2+.026)
        def p(u,v,d=.011):
            return s*(f.inner-d),f.F+1.795+v*.001,centre+s*u*.001
        patch(m,*p(0,0,.010),-s,.036,.035,BLACK)
        for offset,text in ((-7.5,'ld' if s<0 else 'ablg'),(7.5,segments[2*index+i])):
            for name in text:
                x,y,w,h = bars[name]
                patch(m,*p(offset+x,y),-s,w*.001,h*.001,EDGE)
        if s>0:
            m.quad(*(p(u,v) for u,v in ((-8,-1),(-3,-11),(0,-11),(-5,-1))),
                   EDGE,'paint')


def pocket(m,f,s,z,slot,sign):
    """Door pocket access hatch, lock, indication lamp and removable print."""
    bay,k = divmod(slot,2)
    doors = f.door_centres(s)
    irt = f.code in IRT
    w = (doors[bay+1]-doors[bay]-f.D-FIXED_LIGHT[f.code][0])/2-.127
    # Viewing the panel from inside reverses the pocket order on the left.
    left = k==int(s<0)
    edge = -1 if left else 1
    end = bay==(len(doors)-2 if s<0 else 0)
    network = left and (sign if irt else end)
    # Retain a paper case next to each R143 information screen.
    digital = f.code in DIGITAL and not (f.code=='R143' and sign and left)
    tile = (slot+2*int(s>0)+int(f.cab)+ord(f.code[-1]))%4

    y = 1.316
    def p(u,v,d):
        return s*(f.inner-d),f.F+y+v,z+s*u
    # Door-motor inspection panel, diamond socket and red jewel. The
    # Bombardier 179 has a circular surround instead of the small lock.
    if f.code!='R179':
        patch(m,*p(0,.438,.001),-s,w,.214,0x969B99)
        patch(m,*p(0,.438,.002),-s,w-.009,.205,ENAMEL)
        patch(m,*p(0,.385,.003),-s,.047,.051,0x9EA4A0,'steel')
        stud(m,*p(0,.385,.004),-s,.008,BLACK,4)
    u = edge*(w/2-.052)
    for d,size,c in ((.004,.033 if f.code=='R179' else .020,INOX),
                     (.006,.015,0x694645),(.009,.011,0xAE2925),(.010,.006,0xF25145)):
        stud(m,*p(u,.455,d),-s,size,c,9,'paint' if d>.005 else 'steel')
    if not network and left:
        _rules(m,f,s,z+s*.143)
    if network:
        # One printed system diagram on each wall. The map is larger
        # than the ad posters. Lower it to clear the hatch above it.
        size = min(w-.042,.608 if irt else .569)
        y = 1.274
    elif digital:
        size = TILE
    else:
        size = 21*INCH
    frame = size+.039
    if irt:
        # A second access panel around the poster and a pair of small
        # square locks on the doorway side of the IRT installation.
        patch(m,*p(0,1.270-y,.001),-s,w,.746,0x969B99)
        patch(m,*p(0,1.270-y,.002),-s,w-.009,.737,ENAMEL)
        for k in SIDES:
            u = edge*(frame/2+.046)
            patch(m,*p(u,k*.194,.003),-s,.042,.056,INOX,'steel')
            stud(m,*p(u,k*.194,.004),-s,.007,SEAL,4)
    if not network and digital:
        # LCD retrofit on a bolted, enamelled adapter with a black bezel.
        _sweep(m,p,(
            (frame+.052,frame+.052,.018,0,0,0,'paint'),
            (frame+.048,frame+.048,.016,0,.011,RETURN,'paint'),
            (frame+.038,frame+.038,.012,0,.014,ENAMEL,'paint'),
            (frame+.006,frame+.006,.008,0,.014,ENAMEL,'paint'),
            (frame,frame,.006,0,.036,0x46494B,'steel'),
            (frame-.006,frame-.006,.005,0,.040,BLACK,'rubber'),
            (size+.003,size+.003,.002,0,.040,0x16191A,'paint'),
            (size-.001,size-.001,.001,0,.037,SEAL,'rubber'),
        ))
        for a in (-1,0,1):
            for b in SIDES:
                stud(m,*p(.210*a,b*(frame/2+.013),.015),-s,.004,SEAL)
        _card(m,p,'ad_screen_poster',size,size,.036,tile,(2,2))
    else:
        _poster(m,s,p,size,network,tile)


def _poster(m,s,p,size,network,tile):
    # Standard 21 by 22 inch poster stock sits behind inch-high
    # rail allowances. Keep the printed field at its native aspect.
    frame = size+.039
    h = frame+(.048 if network else INCH)
    _sweep(m,p,(
        (frame,h,.007,0,0,0,'steel'),
        (frame-.004,h-.004,.006,0,.013,0x848B89,'steel'),
        (frame-.009,h-.009,.005,0,.017,EDGE,'chrome'),
        (size+.010,size+.010,.003,0,.017,0xC7CBC9,'steel'),
        (size+.004,size+.004,.002,0,.014,EDGE,'chrome'),
        (size-.001,size-.001,.001,0,.012,0x6F7474,'rubber'),
    ))
    for a in SIDES:
        for b in SIDES:
            stud(m,*p(a*(frame/2-.011),b*(h/2-.012),.018),-s,.0035,SEAL)
    if network:
        _card(m,p,'rider_map',size,size,.011)
    else:
        _card(m,p,'ad_poster',size,size,.011,tile,(2,2))


def _rack(m,f,s,z,width,contents,sequence,door=False):
    """One sloping length of the cove, with rolled channels or flush LCDs."""
    low = door_height(f)+.010 if door else 1.87
    rise = ceiling.liner_height(f)-.053-low
    run = .187
    height = hypot(run,rise)
    half = width/2
    def p(u,v,d=0):
        return (s*(f.inner-.014-(run*v+rise*d)/height),
                f.F+low+(rise*v-run*d)/height,z+s*u)

    def plate(u,v,w,h,d,c,mat='steel'):
        m.quad(*(p(u+a*w/2,v+b*h/2,d) for a,b in SQUARE),c,mat)
    plate(0,height/2,width,height,0,ENAMEL,'paint')
    # Close both cheeks and the return immediately above the door.
    for u in (-half,half):
        m.quad(p(u,0),(s*f.inner,f.F+low,z+s*u),
               (s*f.inner,f.F+low+rise,z+s*u),p(u,height),RETURN)
    m.quad(p(-half,0),(s*f.inner,f.F+low,z-s*half),
           (s*f.inner,f.F+low,z+s*half),p(half,0),INOX)
    for k in SIDES:
        y = .009 if k<0 else height-.009
        plate(0,y,width,.018,.002,RETURN)
        plate(0,y,width,.008,.004,EDGE)
        plate(k*(half-.004),height/2,.007,height,.004,INOX)
    # A single 46-inch advertisement, or a long rack carrying it beside
    # a shorter card. Separate the artwork with a narrow removable divider.
    if not contents:
        return
    sizes = {'wide':46*INCH, 'short':22*INCH, 'lcd':16*BANNER}
    media = {'wide':('ad_cove_wide',(1,4)), 'short':('ad_cove',(2,4)),
             'lcd':('ad_screen_wide',(1,4))}
    pitch = .054 if 'lcd' in contents else .015
    stock = sum(sizes[item] for item in contents)
    gaps = pitch*(len(contents)-1)
    scale = min(1.,(width-.027-gaps)/stock)
    pos = -(stock*scale+gaps)/2
    for item in contents:
        name,grid = media[item]
        tile = sequence[item] % (grid[0]*grid[1])
        sequence[item] += 1
        w = sizes[item]*scale
        u = pos+w/2
        pos += w+pitch
        if item=='lcd':
            h=3*BANNER*scale
            def screen(a,b,d):
                return p(u+a,height/2+b,d)
            _sweep(m,screen,(
                (w+.047,h+.034,.010,0,.001,0,'steel'),
                (w+.044,h+.031,.009,0,.010,0x787E80,'steel'),
                (w+.039,h+.026,.007,0,.013,BLACK,'rubber'),
                (w+.002,h+.002,.003,0,.013,0x151A1D,'paint'),
                (w-.001,h-.001,.002,0,.011,SEAL,'rubber'),
            ))
            _card(m,screen,name,w,h,.010,tile,grid)
            continue
        # Bow each paper insert along its short dimension. The upper
        # and lower channels hide a few millimetres of the printed bleed.
        h = 11*INCH*scale
        visible = min(h,height-.026)
        def row(i):
            t = (i/6-.5)*visible
            return height/2+t, .004+.010*(t*2/h)**2, .5-t/h
        for i in range(6):
            a,da,va = row(i)
            b,db,vb = row(i+1)
            m.card(name,[p(u-w/2,a,da),p(u+w/2,a,da),
                         p(u+w/2,b,db),p(u-w/2,b,db)],tile,grid,va,vb)
        for k in SIDES:
            y = (height+k*visible)/2
            plate(u,y,w+.011,.012,.015,INOX)
            plate(u,y,w+.009,.005,.016,EDGE,'chrome')
            plate(u+k*(w/2+.003),height/2,.006,visible,.014,EDGE)
        for k in SIDES:
            plate(u+k*w*.393,(height-visible)/2,.010,.005,.017,SEAL)


def displays(m,f):
    """Fit the two actual door rows independently, including staggered IRT B cars."""
    irt = f.code in IRT
    digital = f.code in DIGITAL
    sequence = {k:sum(map(ord,f.code))+int(f.cab) for k in ('wide','short','lcd')}
    # Locate the route and art panels from the existing side-sign pivots.
    # A signed IRT bay and its overhead strip use the very same window.
    signed = {}
    for name,(x,y,z) in tuple(m.pivots.items()):
        if name.startswith('sign_side_destination'):
            s = 1 if x>0 else -1
            signed[s] = z
            _sign_back(m,f,s,y,z)
    width = f.D+.11
    for s in SIDES:
        doors = f.door_centres(s)
        racks = []
        for index,z in enumerate(doors):
            _leaf_tags(m,f,s,z,index)
            racks.append((z,width,('lcd' if digital else 'wide',),True))
        for bay,(a,b) in enumerate(zip(doors,doors[1:]),1):
            z = (a+b)/2
            span = b-a-width-.008
            has_sign = abs(z-signed[s])<.01
            board = has_sign if irt else s==(-1 if bay%2 else 1)
            if not board:
                items = (('lcd','lcd') if digital else
                         ('wide','short','short','wide') if irt else
                         ('wide','short','wide'))
                racks.append((z,span,items,False))
                continue
            # The fixed IRT overlay is centred above the signed window.
            # In a 60-footer the service end sits over the adjacent pocket.
            find = f.code in ceiling.FIND
            size = 2.265 if irt else 2.16 if not find else 1.90 if f.code=='R179' else 1.84
            shift = 0 if irt else -.251
            ceiling.fascia(m,f,s,z+s*shift,size,case='find' if find else 'strip')
            for edge in SIDES:
                length = (span-size)/2-edge*shift
                origin = z+s*(shift+edge*(length+size)/2)
                items = ('short',) if length>.49 and (irt or edge>0) else ()
                racks.append((origin,length-.004,items,False))
        # The short return by each vestibule ends before the tapered
        # body corner. A staggered IRT coach has a long bay at one end.
        gap = .14 if f.slope else .04
        for a,b in ((f.start+(.04 if f.cab else gap),doors[0]-width/2-.004),
                    (doors[-1]+width/2+.004,f.end-gap)):
            span=b-a
            if span>.17:
                items = ('wide','short') if span>1.70 else ('wide',) if span>1.16 else ('short',)
                racks.append(((a+b)/2,span,items,False))
        # Select the next campaign in physical reading order, including
        # across the joints between seat bays and door headers.
        for z,span,items,door in sorted(racks,reverse=s<0):
            _rack(m,f,s,z,span,items,sequence,door=door)
    for direction in (1,-1):
        ceiling.aisle_led(m,f,ceiling._aisle_position(f,direction))
