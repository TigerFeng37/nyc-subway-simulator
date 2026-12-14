"""Side sheets, recessed glazing, sliding pockets and station-side equipment."""
import math
from mesh import cross, rounded, sub, unit

SEAL = 0x212425
INOX = 0xb4b7b6
EDGE = 0xe3e7e6
NAVY = 0x092d61
GOLD = 0xffc62c
BLACK = 0x12191f
WHITE = 0xe8eae6
IRT = ('R142', 'R142A', 'R188')
LONG = ('R46','R68','R68A')
# Framed fixed windows have a 38 mm gasket. The door gasket is 28 mm.
WINDOW_CENTER, WINDOW_HEIGHT = 1.375, .950
FIXED_GASKET, LEAF_GASKET = .038, .028
# Nominal glass depth measured along the wall normal, from the untrimmed
# lining. The fixed glass sits near the skin. Sliding leaves travel in the
# wall pocket, so their own glazing remains centred in the moving frame.
FIXED_DEPTH = 3 * .0254
SHORT = ('R62','R62A')
B_TECH = ('R143','R160','R160A','R160B','R179')
# Visual fits to the aperture + metal retaining flange, in metres.
# Keep related orders on the same tooling when finish is the difference.
# Main window width, radius and narrow end sash width. The clear glass is
# 76 mm narrower. Approximate spans follow the frame edges in the side views.
FIXED_LIGHT = {
    'R46': (1.658,.101,.568), 'R68': (1.628,.073,.590), 'R68A': (1.628,.073,.590),
    'R62': (1.454,.139,.554), 'R62A': (1.454,.139,.554),
    'R143': (1.344,.103,.582), 'R160': (1.344,.097,.582), 'R160A': (1.344,.097,.582),
    'R160B': (1.344,.097,.582), 'R179': (1.458,.119,.583),
    'R142': (1.414,.115,.530), 'R142A': (1.414,.115,.530), 'R188': (1.414,.115,.530),
    'R211A': (.984,.143,.543), 'R211T': (.984,.143,.543), 'R211S': (.984,.143,.543),
}
# Width, height and corner radius of one door light.
DOOR_LIGHT = {
    'R46': (.481,.855,.086), 'R68': (.466,.834,.070), 'R68A': (.466,.834,.070),
    'R62': (.453,.891,.105), 'R62A': (.453,.891,.105),
    'R143': (.414,.926,.133), 'R160': (.430,.942,.124),
    'R160A': (.430,.942,.124), 'R160B': (.430,.942,.124),
    'R179': (.445,.975,.161),
}


def door_height(f):
    """Printed clear heights on the NYCT sheets, with the R142A and
    R160 used as proxies for R188 and R179. R211 retains its existing fit."""
    if f.new:
        return 2.02
    inches = 74.5 if f.code in SHORT else 74.94 if f.code in ('R142A','R188') else 75.
    return inches*.0254


def gutter(f):
    if f.code in SHORT:
        return f.H-.522
    if f.code in LONG:
        return f.H-(.426 if f.code=='R46' else .433)
    return f.H-(.465 if f.code in IRT else .370)


def end_sash_offset(f,first):
    """Distance from the end of the straight sheet to the sash centre."""
    if f.code in B_TECH:
        return .375
    if f.code in IRT:
        return .493 if first and f.cab else .524
    if f.new:
        return .488
    if f.code in SHORT:
        return .763
    if f.code in LONG and not (first and f.cab):
        return 1.063
    return .815


def patch(m,x,y,z,s,w,h,color,mat='paint'):
    """A single outward-facing sheet, for film, gaskets and recessed slots."""
    a,b = z-s*w/2,z+s*w/2
    m.quad((x,y-h/2,a),(x,y+h/2,a),(x,y+h/2,b),(x,y-h/2,b),color,mat)


def stud(m,x,y,z,s,r=.0055,color=0x4e5356,n=6,mat='steel'):
    # Low-profile panel fastener on the visible face only.
    points = [(x,y+r*math.cos(k*math.tau/n),z+s*r*math.sin(k*math.tau/n))
              for k in range(n)]
    for k in range(2,n):
        m.tri(points[0],points[k-1],points[k],color,mat)


def flag(m,f,s,z,level):
    """Unlettered flag transfer on the door pocket. Use a two-triangle
    diamond per star, since the car is normally seen from platform distance."""
    y = f.F + level
    x = f.x-.014
    height = .252 if f.code in SHORT else .202 if f.old or f.code in IRT else .233
    width = height*1.9
    patch(m,s*(x+.001),y,z,s,width+.006,height+.006,WHITE)
    for k in range(-3,4):
        patch(m,s*(x+.002),y+k*2*height/13,z,s,width,height/13,0xa71a2d)
    h = height*7/13
    w = width*.4
    y0,z0 = y+height/2-h/2,z+s*(width-w)/2
    patch(m,s*(x+.003),y0,z0,s,w,h,0x263150)
    for row in range(-4,5):
        for col in range(6-row%2):
            u, v = y0+row*h/10, z0+(col-2.5+(row%2)*.5)*w/6
            stud(m,s*(x+.004),u,v,s,.0046,WHITE,4)


def crew_panel(m,f,s,z):
    """Door key plate and recessed controls on the leading pocket."""
    y = f.F+1.089
    x = f.x-.014
    patch(m,s*(x+.0016),y,z,s,.142,.193,0x535756,'rubber')
    m.box((s*(x+.003),y,z),(.003,.186,.135),0xbfc2c3)
    for a in (-1,1):
        for b in (-1,1):
            stud(m,s*(x+.005),y+.078*a,z+.052*b,s,.005)
        stud(m,s*(x+.005),y-.053,z+.027*a,s,.013,0x222727,10)
        stud(m,s*(x+.006),y-.053,z+.027*a,s,.008,0xa58a54 if a==1 else 0x9c3031,8)
    m.rod((s*(x+.004),y+.024,z),(s*(x+.011),y+.024,z),.031,EDGE,n=12)
    stud(m,s*(x+.012),y+.024,z,s,.023,0x454c4e,12)
    patch(m,s*(x+.013),y+.024,z,s,.007,.028,BLACK)


def door_notice(m,s,x,y,z,header):
    """Painted pictogram and two UV fields that stay with the moving leaf."""
    def at(depth):
        return s*(x-.018-depth)
    patch(m,at(0),y,z,-s,.297,.068,WHITE)
    patch(m,at(.0006),y,z,-s,.288,.059,BLACK)
    c = z-s*.109
    stud(m,at(.001),y,c,-s,.027,0xe12921,12)
    stud(m,at(.0015),y,c,-s,.020,WHITE,10)
    stud(m,at(.002),y+.013,c+.004*s,-s,.005,BLACK,6)
    patch(m,at(.002),y,c+.003*s,-s,.008,.016,BLACK)
    patch(m,at(.002),y-.011,c-.002*s,-s,.016,.006,BLACK)
    patch(m,at(.002),y,c+.013*s,-s,.003,.030,BLACK)
    def p(a,b):
        return (at(.003),y+a,c+b*s)
    m.quad(p(.014,-.019),p(-.019,.014),p(-.014,.019),p(.019,-.014),0xe12921,'paint')
    for cell,cy,cz,w,h in [(0,y,z+s*.035,.210,.0525),(1,header,z,.30,.0375)]:
        corners = [(at(.001),cy+v*h/2,cz+s*u*w/2)
                   for u,v in ((-1,-1),(1,-1),(1,1),(-1,1))]
        m.card(m.name,corners,cell,(1,2),color=BLACK)


def metal_return(series,ring,join,field,inner,center,s,color,mat):
    """Inside of the SMEE sash and the narrow crew and end windows.

    The face flange rolls into a brushed return. The thin retaining strip
    and rubber channel are on the far side of the recess, by the pane.
    Each ring is a signed inset from the opening, then a depth from the
    lining. The return, sectioned wall and pane share their boundaries.
    """
    if series in LONG:
        # A wider warm reveal on the Pullman cars. The straight lower edge
        # bridges the top of the elbow pockets under the transverse lights.
        tint = 0xb5a585 if series=='R46' else 0xc1bba7
        edge = 0xd8c7a4 if series=='R46' else EDGE
        face = ((-.022,0,color,mat),(-.019,-.004,0x67665d,'steel'),
                (-.011,-.007,edge,'chrome'),(-.008,-.004,0xe1d8bc,'steel'),
                (-.001,.047,tint,'steel'),(.002,.052,0x756e5f,'steel'))
    elif series in SHORT:
        face = ((-.019,0,color,mat),(-.015,-.006,0x8e9088,'steel'),
                (-.006,-.007,EDGE,'chrome'),(-.002,-.003,INOX,'steel'),
                (.003,.047,0xa9aaa0,'steel'),(.005,.053,0x616361,'steel'))
    else:
        face = ((-.017,0,color,mat),(-.010,-.004,EDGE,'paint'),
                (.001,.041,0xb1b8ba,'steel'),(.004,.051,0x787f81,'steel'))
    sash = ((.008,.049,SEAL,'rubber'),(.014,.048,0x818581,'steel'),
            (.025,.048,0xc6c9c7,'steel'),(.029,.055,EDGE,'chrome'),
            (.031,.068,0x747875,'steel'),(.035,.070,SEAL,'rubber'))
    for d,depth,tint,finish in face+sash:
        row = ring(inner+depth,d)
        join(field,row,tint,finish,-s)
        field = row
    glass = ring(center,FIXED_GASKET)
    join(field,glass,0x444746,'rubber',-s)
    return glass


def window(m, s, bounds, aperture, outer, inner, lining, *,
           leaf=False, old=False, irt=False, finish=(INOX,'steel'), series='',
           lining_base=None):
    """Sweep a reveal from outside to inside. The surrounding sheets stop at
    the cutout, so a rider sees through one pane, even in the moving leaves."""
    a, b, bottom, top = bounds
    z, y, w, h, r = aperture
    # Additional arc samples on the moving panes keep the silver retainers
    # round at platform distance. The tighter radii need fewer samples.
    if series.startswith('R160'):
        n = 6 if leaf else 9
    elif series.startswith('R211'):
        n = 6
    elif leaf:
        n = 5 if series in B_TECH else 6 if series in LONG else 7
    elif series in ('R143','R179') and w>.75:
        n = 7
    else:
        n = 6 if irt or series in SHORT else 4
    center = (outer + inner) / 2 if leaf else inner + FIXED_DEPTH

    def ring(x, d):
        return [(s*x, v, u) for u, v in rounded(z, y, w-2*d, h-2*d, r-d, n)]

    # A tangent at each sample of a rounded rectangle is common to
    # every step of the pressing, including the wider lower corners on
    # the NTTs. Smooth around each radius, never across a folded edge.
    angles = (math.pi/2*(k+j/n) for k in range(4) for j in range(n+1))
    tangents = [(0,math.cos(a),-math.sin(a)) for a in angles]

    def join(before, after, color, mat, side):
        if before[0]==before[1]:
            # The rectangular wall sheet repeats each of its four
            # corners for a fan of triangles around the first ring.
            for i,q in enumerate(before):
                p,u,v = before[i-1],after[i-1],after[i]
                if p==q:
                    if side<0:
                        u,v = v,u
                    m.tri(p,u,v,color,mat)
                elif side>0:
                    m.quad(p,u,v,q,color,mat)
                else:
                    m.quad(p,q,v,u,color,mat)
            return
        part = m._prim(mat)
        rows = []
        for p,q,t in zip(before,after,tangents):
            norm = unit(cross(sub(q,p) if side>0 else sub(p,q),t))
            rows.append((part.vertex(p,norm,color),part.vertex(q,norm,color)))
        for i,(b,c) in enumerate(rows):
            a,d = rows[i-1]
            part.indices.extend((a,d,c,a,c,b) if side>0 else (a,b,c,a,c,d))
        m.count += len(rows)*2

    for face, sign, color, mat in [(outer, 1, *finish), (inner, -1, *lining)]:
        base = lining_base if sign<0 and lining_base is not None else bottom
        corners = [(b,top), (a,top), (a,base), (b,base)]
        field = [(s*face, v, u) for u,v in corners for _ in range(n+1)]
        if irt and sign>0:
            from ntt_irt_sides import window_trim
            glass = window_trim(m,series,ring,join,field,face,center,s,color,mat,leaf,w<.75)
            continue
        if sign<0 and not leaf and w>.75 and series in IRT+B_TECH:
            from ntt_interior import fixed_reveal
            glass = fixed_reveal(m,series,ring,join,field,inner,center,s,color,mat)
            continue
        if not leaf and series.startswith('R211'):
            if sign<0:
                from r211_interior import fixed_reveal
                glass = fixed_reveal(m,ring,join,field,inner,center,s,color,mat,w<.75)
                continue
            # The exterior glazing gasket turns just inside the sheet.
            if w>.75:
                # The broad silver retainer overlaps the glass. A
                # narrow screw land separates the rolled outer lip
                # from the return into the black glazing channel.
                profile=((-.021,0,color,mat),(-.017,.005,0x484D50,'rubber'),
                         (-.009,.010,0xC0C4C3,'steel'),(.004,.012,EDGE,'steel'),
                         (.016,.011,0x8D9498,'steel'),(.020,.008,0xB5B9B8,'steel'),
                         (.055,.003,0xD8DBD7,'steel'),(.059,-.004,0x858B8B,'steel'),
                         (.059,-.008,SEAL,'rubber'))
                for u in (-.291,-.097,.097,.291):
                    for k in (-1,1):
                        stud(m,s*(face+.0125),y+k*(h/2-.011),z+u,s,.004,SEAL)
                        stud(m,s*(face+.0125),y+u,z+k*(w/2-.011),s,.004,SEAL)
            else:
                profile=((-.021,0,color,mat),(-.016,.006,0x484d50,'rubber'),
                         (.006,.011,0xcbd0d2,'steel'),(.021,.004,0x75787a,'steel'))
            for inset,depth,tint,material in profile:
                rib=ring(face+sign*depth,inset)
                join(field,rib,tint,material,s*sign)
                field=rib
            glass=ring(center,FIXED_GASKET)
            join(field,glass,SEAL,'rubber',s*sign)
            continue
        if sign<0 and not leaf:
            glass=metal_return(series,ring,join,field,inner,center,s,color,mat)
            continue
        if sign > 0 and leaf and series.startswith('R211'):
            # The stainless window retainer stands proud of the blue wrap
            # and continues unchanged on the bare stainless doors.
            apron = ring(face, -.024)
            join(field, apron, color, mat, s)
            field = apron
            face += .004
            color, mat = EDGE, 'steel'
        elif sign > 0 and not leaf:
            # Pressed exterior flange around the fixed lights. The bright
            # older moulding has a wider return than the later black seal.
            apron = ring(face, -.020 if old else -.013)
            join(field, apron, color, mat, s)
            field = apron
            if series in ('R160B','R68A'):
                color,mat = (0xdee0df,'chrome')
            elif series in ('R160A','R160','R143','R179') or old:
                color,mat = (0xa6aaab if series=='R46' else INOX,'steel')
            else:
                color,mat = (0x44494a,'rubber')
            face += .007
        lip = ring(face, -.020 if leaf and sign > 0 and not series.startswith('R211') else 0)
        bead = ring(face+sign*.005, .013 if old else .009)
        seal = ring(face+sign*.003, .022 if leaf else .026)
        glass = ring(center, LEAF_GASKET if leaf else FIXED_GASKET)
        join(field, lip, color, mat, s*sign)
        if series=='R160A':
            join(lip, bead, 0xc4c7c6, 'steel', s*sign)
        else:
            join(lip, bead, EDGE, 'chrome', s*sign)
        join(bead, seal, SEAL, 'rubber', s*sign)
        join(seal, glass, 0x818582 if old else 0x444849, 'steel', s*sign)

    for i in range(2, len(glass)):
        m.tri(glass[0], glass[i-1], glass[i], 0xffffff, 'glass')


def hopper(m,f,s,z,w):
    """Upper vent sash with a bright horizontal rail and paired catches."""
    if f.new:
        from r211_interior import hopper as fit
        return fit(m,f,s,z,w)
    if not f.old:
        from ntt_interior import hopper as fit
        return fit(m,f,s,z,w)
    x = f.inner+FIXED_DEPTH-.011
    y = f.F+(1.536 if f.code in LONG else 1.564)
    # The bright meeting rail wraps the gasket and ends in short shoes.
    # The two brass catches are visible from the passenger compartment.
    m.box((s*x,y,z),(.034,.035,w-.049),SEAL,'rubber')
    m.box((s*x,y,z),(.039,.024,w-.054),0xcbd0cd,'steel')
    patch(m,s*(x-.020),y+.009,z,-s,w-.064,.004,EDGE,'chrome')
    patch(m,s*(x+.020),y-.007,z,s,w-.072,.006,0x757c80,'steel')
    for a in (-1,1):
        u = z+a*(w/2-.047)
        m.box((s*(x+.013),y,u),(.019,.042,.036),INOX)
        stud(m,s*(x+.023),y,u,s,.005)
        stud(m,s*(x-.021),y,u,-s,.004,SEAL,7)
    for a in (-1,1):
        u = z+a*w*.31
        m.box((s*(x-.026),y+.016,u),(.025,.031,.068),INOX)
        m.box((s*(x-.039),y+.010,u),(.014,.015,.045),0x575a58)
        m.box((s*(x-.045),y+.028,u),(.026,.009,.053),EDGE,'chrome')
        for k in (-1,1):
            stud(m,s*(x-.047),y+.010,u+k*.014,-s,.0035)


def r211_board(m,f,s,z,width):
    """Upper-window route box and its independent silver meeting rail.

    In the platform view u increases to the right. Keep a single 2.8:1
    insert 15 mm behind the glass so the live and printed panels share UVs.
    The route bank and text board have separate physical edges on 4064.
    """
    def p(u,h,d):
        return s*(f.inner+d),f.F+h,z-s*u
    def block(u,h,d,w,b,l,tint,mat='steel'):
        m.box(p(u,h,d),(l,b,w),tint,mat)

    # Broad radii at the top follow the sash. The square lower corners
    # sit on a folded black return above the visible ledge.
    def rim(d,inset):
        side=width/2-.032-inset
        high,low=1.826-inset,1.377+inset
        upper=rounded(0,1.6,2*side,2*(high-1.6),.111-inset,6)[:14]
        return [p(side,low,d),*[p(u,v,d) for u,v in upper],p(-side,low,d)]
    def cap(loop,d,out):
        for i,b in enumerate(loop):
            a=loop[i-1]
            m.tri(p(0,1.6,d),a if out else b,b if out else a,
                  0x0B0E11 if out else 0xDEE1E0,'paint')
    # Maintain 15 mm of clearance behind the glass, leaving the back of
    # the case and the inward-facing art on the original lining datum.
    shift=FIXED_DEPTH-.015-.028
    previous=rim(.025+shift,0)
    cap(previous,.025+shift,True)
    for d,inset,tint,mat in ((-.029,0,0x282D30,'rubber'),(-.039,.004,INOX,'steel'),
                              (-.047,.015,0xDEE1E0,'paint')):
        current=rim(d,inset)
        for i in range(len(current)):
            m.quad(previous[i-1],current[i-1],current[i],previous[i],tint,mat)
        previous=current
    cap(previous,-.047,False)

    # The leftmost 126 columns of the 358 by 128 insert fill the route
    # lens. A fine black divider falls on the join between both banks.
    w,h=.8064,.288
    y=1.575
    split=w*(126/358-.5)
    block(0,y,.026+shift,w+.026,h+.022,.002,0x1F2426,'rubber')
    m.sign('sign_side_destination',p(0,y,.028+shift),w,h,(s,0,0))
    block(split,y,.029+shift,.004,h+.009,.006,0x080A0B,'rubber')
    for k in (-1,1):
        block((split-w/2)/2,y+k*(h/2+.003),.029+shift,split+w/2+.009,.006,.005,0x31373A)
        block(k*(w/2+.004),y,.029+shift,.006,h+.012,.005,0x101315,'rubber')
    # In the photograph the upper housing ends in a lip, then a dark
    # step. Two recessed screws hold the much deeper satin crossbar.
    block(0,1.412,.028+shift,w+.026,.015,.011,0x222729)
    block(0,1.381,.025+shift/2,width-.081,.034,.032+shift,0x181C1E,'rubber')
    block(0,1.347,.004,width-.073,.075,.093,0x1C1F20,'rubber')
    block(0,1.348,.050,width-.078,.060,.019,0xD1D4D2)
    block(0,1.376,.060,width-.080,.005,.003,EDGE,'chrome')
    block(0,1.316,.058,width-.082,.005,.004,0x767D7F)
    for k in (-1,1):
        stud(m,s*(f.inner+.061),f.F+1.348,z+k*.260,s,.0045,SEAL)
        block(k*(width/2-.046),1.354,.067,.021,.095,.016,0xAEB2B1)

    # Separate art card on the back of the destination module.
    from r211_interior import backboard
    backboard(m, f, s, z)
    block(0,1.352,-.049,width-.105,.051,.023,0xD9DEDE,'paint')
    for k in (-1,1):
        stud(m,s*(f.inner-.061),f.F+1.352,z+k*.283,-s,.0045,SEAL)


def destination_case(m,f,s,z,width):
    """Fit the display and its rear housing across the upper sash.

    Cases extend to the gasket. The lit areas have different aspect ratios,
    and mechanical blinds sit in a deeper box with a second inward insert.
    """
    if f.old:
        from smee_sides import blind_case
        return blind_case(m,f,s,z,width)
    if f.new:
        return r211_board(m,f,s,z,width)
    lcd = f.code in IRT
    r160 = f.code.startswith('R160')
    ratio = 5.2 if r160 else 5 if lcd else 4
    # Keep rounded corners and the lower rail clear of the UV insert.
    w = min(width-(.160 if r160 else .204), .294*ratio)
    h = w/ratio
    case = width-.049
    x = f.inner
    y = f.F+1.786-h/2
    depth = .077 if lcd else .065
    back = x+.035-depth
    color = 0x343839
    m.box((s*(back+depth/2),y,z),(depth,h+.053,case),color)
    if r160:
        # Close the slot above the display into the upper gasket.
        m.box((s*(x+.017),y+h/2+.031,z),(.043,.028,case),SEAL,'rubber')
    m.box((s*(x+.036),y,z),(.006,h+.019,w+.025),SEAL,'rubber')
    if r160:
        # The LED bank is behind the upper pane. Keep the rails and
        # recessed fasteners in front of the case but behind the glass.
        for edge in (-1,1):
            patch(m,s*(x+.040),y+edge*(h/2+.010),z,s,w+.028,.005,0x596066,'steel')
            patch(m,s*(x+.040),y,z+edge*(w/2+.009),s,.004,h+.015,0x505357,'steel')
    for a in (-1,1):
        for b in (-1,1):
            stud(m,s*(x+.040),y+(h/2-.027)*b,z+a*(w/2+.021),s,.005,INOX)
    sill = y-h/2-(.022 if r160 else .033)
    m.box((s*(x+.043),sill,z),(.024,.028,case),SEAL,'rubber')
    m.box((s*(x+.050),sill,z),(.019,.020,case),EDGE,'chrome')
    m.sign('sign_side_destination',(s*(x+.040),y,z),w,h,(s,0,0))
    m.box((s*(back-.006),y,z),(.014,h+.028,w+.033),0xb3b6b1)
    for j in range(13):
        patch(m,s*(back-.014),y-.069,z+(j-6)*.027,-s,.014,.025,0x424646,'rubber')


def leaf_pair(m, f, s, side, index, z):
    F, d, dh = f.F, f.D/2, door_height(f)
    x = f.x-.05
    # Different extrusions and retention hardware on the Bombardier and
    # Kawasaki leaves. Width is the aperture including its removable bezel.
    if f.new:
        # On 4164 the lights sit closer to the meeting stiles. They
        # share both horizontal sightlines with the fixed panes.
        clear, radius = .420, .114
        height = WINDOW_HEIGHT - 2*(FIXED_GASKET-LEAF_GASKET)
    elif f.code in IRT:
        clear, height, radius = .401, .930, .109
    else:
        clear, height, radius = DOOR_LIGHT[f.code]
    top = F+(WINDOW_CENTER+height/2 if f.new else dh-.103)
    finish = {'R46':0x9fa3a0,'R68A':0xc5cacb,'R160A':0xb7bbbc,'R160B':0xc4c7c7,
              'R179':0xbfc2be}.get(f.code,0xadb1b0 if f.old else 0xc2c5c3)
    # On the A car the first pair sits inside the blue cab wrap. The
    # color travels with both leaves and the interior lining stays silver.
    blue = f.new and f.cab and index==1
    skin = (NAVY,'paint') if blue else (finish,'steel')
    lining = (0x666d72 if f.new else 0xb9bdbb,'steel')
    for a, letter in [(-1,'a'), (1,'b')]:
        c = z+a*d/2
        with m.node(f'door_{side}{index}_{letter}', (s*x,F+1.01,c)):
            # The outside edge and centre rubber seal complete the leaf width.
            mid = c+a*.004
            w = d-.020
            glass_z = mid-a*.043 if f.new else mid
            pane = (glass_z, top-height/2, clear, height, radius)
            window(m,s,(mid-w/2,mid+w/2,F+.012,F+dh-.005),
                   pane,x+.017,x-.017,lining,
                   leaf=True,old=f.old,irt=f.code in IRT,finish=skin,series=f.code)
            if f.old:
                # Raised inner kick plate and the narrower bottom retaining
                # strip move with each leaf, including the inner fasteners.
                level=.254 if f.code=='R46' else .208
                patch(m,s*(x-.018),F+level,mid,-s,w-.021,.132,0x9b9d9a,'steel')
                patch(m,s*(x-.019),F+level+.066,mid,-s,w-.021,.008,EDGE,'chrome')
                for k in (-1,1):
                    stud(m,s*(x-.020),F+level+.048,mid+k*(w/2-.029),-s,.004)
            if f.code=='R179':
                for k in (-1,1):
                    patch(m,s*(x-.018),F+(dh+.118)/2,mid+k*(w/2-.016),-s,.025,dh-.163,0x909599,'steel')
                    patch(m,s*(x-.019),F+(dh+.118)/2,mid+k*(w/2-.011),-s,.006,dh-.163,EDGE,'chrome')
            if f.new:
                for edge in (-1,1):
                    patch(m,s*(x-.0185),F+1.063,mid+edge*(w/2-.009),
                          -s,.017,1.878,EDGE,'steel')
                patch(m,s*(x-.0185),F+1.999,mid,-s,w,.018,EDGE,'steel')
            m.box((s*x, F+dh/2, z+a*.007), (.042,dh-.010,.014), SEAL, 'rubber')
            m.box((s*x, F+dh/2, z+a*(d-.003)), (.034,dh-.010,.006), 0x858e93)
            m.box((s*x, F+dh-.009, c), (.036,.008,d-.004), 0x50565b)
            m.box((s*x, F+.059, mid), (.037,.108,w), NAVY if blue else 0xa2abad)
            for face in (-1,1):
                m.box((s*(x+face*.018),F+.123,mid),(.002,.009,w),0x70797e)
                # Folded side return and anti-pinch strip.
                patch(m,s*(x+face*.018),F+dh/2+.055,z+a*.023,s*face,.016,dh-.147,
                      0x777b7b,'steel')
                for k in (-1,0,1):
                    stud(m,s*(x+face*.019),F+.065,mid+k*(w/2-.04),s*face,.005)
            door_notice(m,s,x,top-height-.069,mid,F+dh-(.088 if f.new else .056))
            fixing = 1 if f.code in ('R142','R160A') or f.old else -1
            for k in (-1,1):
                for i in range(5):
                    pos = top-radius-i*(height-2*radius)/4
                    stud(m,s*(x+fixing*.018),pos,glass_z+k*(clear/2+.011),s*fixing)
            # Compressed shadow just inside the header.
            patch(m,s*(x+.018),F+dh-.027,mid,s,w,.025,0x7e827e,'steel')
            # Flush lock escutcheon and key slot on the meeting stile.
            if a > 0:
                lock = top-height-.155
                m.rod((s*(x+.016),lock,z+.075), (s*(x+.020),lock,z+.075),
                      .024, EDGE, 'chrome', n=10)
                m.box((s*(x+.021),lock,z+.075),(.002,.02,.006),SEAL,'rubber')


def doorway_return(m,f,s,z,dh):
    """Roll the pocket skins in to the seal on each side of the leaf slot.

    The square outer corners form real spandrels. The inner curves share
    tangents with the straight posts and head, leaving the sill track free.
    """
    top = .135 if f.code in SHORT else .116 if f.code in LONG else .120 if f.code in IRT else .140
    foot = .035 if f.old else .025
    # Follow the opening from one toe up and across to the other. Each
    # sample gives the centre, radius and radial direction of its corner.
    path=[]
    for a,b,r,n in ((-1,-1,foot,3),(-1,1,top,7),(1,1,top,7),(1,-1,foot,3)):
        for j in range(n+1):
            theta=math.pi*.5*(j/n if a*b<0 else 1-j/n)
            path.append((a,b,r,a*math.cos(theta),b*math.sin(theta)))

    def profile(depth,margin,square=False):
        points=[]
        for a,b,r,u,v in path:
            if square:
                r,u,v=0,a,b
            # The bottom tangent seats directly on the four mm track.
            dz=a*(f.D/2-r)+u*(r+margin)
            y=(dh-r if b>0 else .004+r)+v*(r+margin)
            points.append((s*(f.x-depth),f.F+y,z+dz))
        return points

    # The moving extrusions run 29–71 mm inboard. Stop both returns
    # short of this channel, even at the curved head of the opening.
    face=.002 if f.code in B_TECH else .003 if f.code in IRT else .004
    for side,depth,sections in (
        (s,face,((face,.007,INOX,'steel'),(.006,.003,EDGE,'chrome'),
                 (.012,0,0x424649,'steel'),(.026,0,SEAL,'rubber'))),
        (-s,.106,((.106,.007,INOX,'steel'),(.101,0,EDGE,'chrome'),
                  (.074,0,SEAL,'rubber')))):
        outer=profile(depth,.007,True)
        for d,margin,color,mat in sections:
            inner=profile(d,margin)
            for i in range(1,len(outer)):
                points=(outer[i-1],outer[i],inner[i],inner[i-1])
                m.quad(*(points if side>0 else reversed(points)),color,mat)
            outer=inner


def jambs(m, f, s, z):
    F, D, x, dh = f.F, f.D, f.x, door_height(f)
    # Two sill tracks and raised grooves, with a break under each door.
    m.box((s*(x-.051),F-.09,z),(.098,.18,D),0x858e95)
    for k in range(5):
        m.box((s*(x-.01-.02*k),F+.002,z),(.014,.004,D),EDGE,'chrome')
    for k in (-2,-1,0,1,2):
        stud(m,s*x,F-.048,z+k*(D-.102)/4,s,.010,0x4d5052)
    patch(m,s*x,F-.092,z,s,D,.012,0x575d61,'rubber')
    patch(m,s*x,F-.145,z,s,D,.053,0x696e6f,'steel')
    t = gutter(f) - (F+dh)
    m.box((s*(x-.057),F+dh+t/2,z),(.086,t,D),INOX)
    m.box((s*(x-.05),F+dh+.004,z),(.065,.008,D),SEAL,'rubber')
    doorway_return(m,f,s,z,dh)
    for a in (-1,1):
        edge = z+a*D/2
        for depth in (.0125,.0875):
            m.box((s*(x-depth),F+dh/2,edge+a*.0305),(.016,dh,.047),0x919a9f)
        m.box((s*(f.inner-.004),F+dh/2,edge+a*.026),(.011,dh,.039),EDGE,'chrome')
        for j in range(6):
            stud(m,s*(f.inner-.010),F+.075+j*(dh-.150)/5,edge+a*.027,-s,.005)
        patch(m,s*(f.inner-.002),F+dh/2,edge+a*.054,-s,.009,dh-.024,0x666c6b,'rubber')
        if f.new:
            m.box((s*(x-.006),F+dh/2,edge+a*.033),(.006,dh,.036),INOX)
            m.box((s*(f.inner-.011),F+dh/2,edge+a*.028),(.004,dh,.033),SEAL,'rubber')
        else:
            m.box((s*(x-.006),F+dh/2,edge+a*.032),(.008,dh,.021),EDGE,'chrome')
    if f.old:
        from smee_sides import side_lights
        side_lights(m,f,s,z,dh)
    elif f.code in IRT:
        from ntt_irt_sides import jambs as jamb_fittings
        jamb_fittings(m,f,s,z,dh)
    elif f.new:
        # Plain stainless header over the outer sliding-door pocket.
        m.box((s*(x-.008),F+dh+.015,z),(.012,.029,D+.10),INOX)
    else:
        # Recess the rain guard into the cant rail, above the open aperture.
        m.box((s*(x-.007),F+dh+.013,z),(.014,.024,D+.12),EDGE,'chrome')


def indicators(m,f,s,side):
    """Segmented lights on the door reveal and the interior jambs."""
    from ntt_sides import edge_lights
    edge_lights(m,f,s,side)
    F,D=f.F,f.D
    with m.node('indicator_inner_'+side):
        x = s*(f.inner-.014)
        for z in f.door_centres(s):
            for a in (-1,1):
                for j in range(6):
                    m.box((x,F+.837+j*.208,z+a*(D/2+.028)),(.002,.193,.019),0xffffff,'paint')


def cab_livery(m,f,s):
    """Swept vinyl on the fixed metal around the first R211 doorway.

    Keep both pockets clear of their glazing and all artwork off the leaves.
    In local coordinates u=0 is the leading edge of the doorway.
    """
    origin = f.door_centres(s)[0]-f.D/2
    top = f.H-.390-f.F
    def sheet(coords,color,offset=.001):
        points = [(s*(f.x-.014+offset),f.F+v,origin+u) for u,v in coords]
        m.quad(*(points if s>0 else reversed(points)),color,'paint')
    # On 4054 and 4164 bare stainless separates the gold from the blue.
    for i,color in ((0,BLACK),(1,GOLD),(3,NAVY)):
        left,right = leading_keys(f,-.054)[i:i+2]
        a,b = leading_keys(f,top)[i:i+2]
        sheet(((left,-.054),(a,top),(b,top),(right,-.054)),color)
    sheet(((-.046,2.048),(-.046,top),(f.D+.046,top),(f.D+.046,2.048)),NAVY)
    # Car 4049. The trailing diagonal climbs behind the stainless
    # window surround and reappears in the strip above the glass.
    a = origin+f.D
    left = (f.doors[1]-f.D/2-a-FIXED_LIGHT[f.code][0])/2
    low,high=WINDOW_CENTER-WINDOW_HEIGHT/2,WINDOW_CENTER+WINDOW_HEIGHT/2
    radius=FIXED_LIGHT[f.code][1]
    u0=left+radius
    def limit(y):
        dy=max(0.,low+radius-y,y-(high-radius))
        return u0-math.sqrt(max(0.,(radius+.018)**2-dy*dy))
    def stripe(y0,y1,c0,c1):
        rows=[]
        for y,c in ((y0,c0),(y1,c1)):
            black=wrap_edge(f,y)
            rows.append((f.D+.046,f.D+max(.046,min(c,black-WRAP_SHADOW)),f.D+min(c,black)))
        for j,col in enumerate((NAVY,BLACK)):
            a,b=rows[0][j:j+2]
            c,d=rows[1][j:j+2]
            if b>a or d>c:
                sheet(((a,y0),(c,y1),(d,y1),(b,y0)),col)
    stripe(-.054,low-.018,1.5,1.5)
    heights = [low-.018+j*(radius+.018)/8 for j in range(9)]
    heights += [high-radius+j*(radius+.018)/8 for j in range(9)]
    heights += [y for y in (1.22,1.39,1.46,1.53,1.60) if low<y<high]
    ys = sorted(set(heights))
    for v,w in zip(ys,ys[1:]):
        stripe(v,w,limit(v),limit(w))
    stripe(high+.018,top,1.5,1.5)


# Fitted to broadside photographs of 4164 and 4049. All offsets from
# the nearest door edge. Sample the very same lines on the shoulder seam
# and the pressed belt so that no silver streaks cut through the vinyl.
WRAP_SHADOW = .298


def leading_keys(f,y):
    z=-1.250+.806*(y+.054)/(f.H-.390-f.F+.054)
    return z,z+.086,z+.172,z+.377,-.046


def wrap_edge(f,y):
    return .321+.975*(y+.054)/(f.H-.390-f.F+.054)


def fluting(m,f,s,a,b):
    """Stainless flutes feathered into the flat sheet at the door posts."""
    # R46 leaves a wide central land. On Westinghouse-Amrail cars the
    # seven beads run right up to the posts. Kawasaki tapers the rolls.
    heights = ((.058,.131,.204,.638,.711,.784) if f.code=='R46' else
               (.075,.155,.235,.419,.603,.683,.763))
    margin,taper = {'R46':(.063,.025),'R68':(.052,0.),'R68A':(.114,.091)}[f.code]
    rib = .033 if f.code=='R46' else .030
    outer = f.x-.014
    left,right = (a+margin,b-margin) if s>0 else (b-margin,a+margin)
    for height in heights:
        y = f.F+height
        # A flat crown and two rolled shoulders. Set the crown back from
        # the ends, then close the two short returns at each end of the rib.
        def end(z, direction):
            u = z+direction*taper
            return [(s*outer,y-rib,z), (s*(outer+.006),y-.009,u),
                    (s*(outer+.006),y+.009,u), (s*outer,y+rib,z)]
        p,q = end(left,s),end(right,-s)
        for j,color in enumerate((0x9da1a3,INOX,0xc3c7c8)):
            m.quad(p[j],p[j+1],q[j+1],q[j],color)
        m.quad(*reversed(p),INOX)
        m.quad(*q,INOX)


def number_plate(m,f,s,z,level=1.686):
    """Black bolted number plate on the steel sheet or swept cab vinyl."""
    x, y = f.x, f.F+level
    m.box((s*(x-.010),y,z),(.011,.222,.536),INOX)
    m.box((s*(x-.004),y,z),(.002,.213,.528),0x171d24,'paint')
    for edge in (-1,1):
        for dy in (-.082,.082):
            stud(m,s*(x-.002),y+dy,z+edge*.252,s,.005,EDGE)
    m.sign('sign_car_number',(s*(x-.002),y,z),.490,.196,(s,0,0))


def transit_transfer(m,f,s,z,level):
    # Keep the operator decal on the solid sheet. The smaller pocket on
    # the 60-foot stock leaves room for the adjacent door equipment.
    x,y = s*(f.x-.012),f.F+level
    scale = 1.17 if f.code in LONG else 1 if f.code in IRT or f.new or f.old else .89
    if f.old:
        from smee_sides import enamel_badge
        return enamel_badge(m,f,s,y,z,scale)
    stud(m,x,y,z,s,.220*scale,0xfffdf4,48,'paint')
    def point(u,v):
        return s*(f.x-.009), y+scale*v, z-s*scale*u
    m.card('mta_roundel',[point(-.062+u*.076,.082+v*.076)
                         for u,v in ((-1,-1),(1,-1),(1,1),(-1,1))],color=0x08179c)
    transit_lettering(m,point)


def transit_lettering(m,point,segments=1):
    # On curved end panels the lettering follows the mounting surface.
    for i in range(segments):
        a,b = i/segments,(i+1)/segments
        m.card('ntt_placards',[point((u-.5)*.302,-.064+v*.049)
                               for u,v in ((a,-1),(b,-1),(b,1),(a,1))],
               2,(3,2),color=0xfffdf4,left=a,right=b)


def sash(m,f,s,z,w):
    """Horizontal meeting rail across the operator's double-hung sash."""
    x,y = f.inner+FIXED_DEPTH-.014,f.F+1.368
    m.box((s*x,y,z),(.043,.052,w-.050),SEAL,'rubber')
    m.box((s*x,y,z),(.048,.037,w-.049),EDGE,'chrome')
    m.box((s*(x-.031),y-.020,z),(.011,.021,.115),INOX)
    m.box((s*(x-.046),y-.027,z),(.021,.012,.087),EDGE,'chrome')


def end_markings(m,f,s,a,b,first):
    """Fit end transfers to fixed posts, keeping numbers off the sashes."""
    # On both walls, 'left' here means the viewer's left on the platform.
    left = first == (s<0)
    cab = first and f.cab
    if f.code in B_TECH or f.new:
        from ntt_sides import pilot,key_box
        if cab or (not f.cab and (left if f.new else not left)):
            z=b-(.402 if f.new else .224) if first else a+.224
            pilot(m,f,s,z)
            key_box(m,f,s,z)
    elif cab and not f.old:
        crew_panel(m,f,s,b-.234)
    if f.code in SHORT:
        z = b-.712 if first else a+.712
        from smee_sides import yard_tape, sill_studs
        number_plate(m,f,s,z,1.719)
        yard_tape(m,f,s,z,1.719)
        sill_studs(m,f,s,a if first else b,first)
        if left:
            flag(m,f,s,z,1.312)
        else:
            transit_transfer(m,f,s,z,1.212)
    elif f.code in LONG:
        # The R68 places both numbers inboard. R68A and R46 move the
        # rear plate outboard. The operating pocket carries the roundel.
        z = b-.699 if first else a+.699
        if first:
            transit_transfer(m,f,s,z,1.407)
            if cab:
                from smee_sides import crew_stickers
                crew_stickers(m,f,s,-f.end+end_sash_offset(f,True)+FIXED_LIGHT[f.code][2]/2)
        elif f.code!='R68':
            number_plate(m,f,s,z)
    elif f.new:
        from ntt_sides import end_tags
        # The coach carries a plate on one passenger-window post and
        # one plain end sheet. At the other end are the key and pilot.
        end_tags(m,f,s,first)
        if not cab and (f.cab or not left):
            z = a+.608 if not first else b-.608
            number_plate(m,f,s,z)
            flag(m,f,s,z,1.393)
    else:
        # R143/R160/R179 cab numbers sit *after* the first doorway.
        z = b-.698 if first else a+.698
        if not cab:
            number_plate(m,f,s,z)
        transit_transfer(m,f,s,z,1.319)


def bay_markings(m,f,s,a,b,index,sign):
    """Decals on the door pockets alongside the large passenger lights."""
    if f.code in LONG:
        if index==1:
            number_plate(m,f,s,a+.612)
        if index==3 and f.code=='R68':
            number_plate(m,f,s,b-.612)
        if sign:
            flag(m,f,s,a+.612 if s<0 else b-.612,1.342)
    elif f.code in B_TECH:
        if index==1 and f.cab:
            number_plate(m,f,s,a+.457)
        if sign:
            flag(m,f,s,a+.457 if s<0 else b-.457,1.366 if index==1 and f.cab else 1.676)
    elif f.new and (index==1 if f.cab else sign):
        z = a+.451 if f.cab or s<0 else b-.451
        number_plate(m,f,s,z)
        transit_transfer(m,f,s,z,1.305)


def r211_belt(m,f,s,a,b,index):
    """Rolled waist pressing. Carry the cab vinyl over its raised face."""
    left,right=a+.055,b-.055
    previous=None
    for y,d,steel in ((.802,.001,INOX),(.810,.007,0x797f83),(.817,.010,0x9da3a8),
                      (.844,.010,INOX),(.852,.007,0xced3d2),(.858,.001,EDGE)):
        # Split at the diagonals of the front and trailing door pockets
        # at this height, matching the two sweeps in cab_livery.
        if f.cab and index==0:
            cuts=(left,*(b+u for u in leading_keys(f,y)[:-1]),right)
            colors=(steel,BLACK,GOLD,steel,NAVY)
        elif f.cab and index==1:
            u=a+wrap_edge(f,y)
            cuts=(left,u-WRAP_SHADOW,u,right)
            colors=(NAVY,BLACK,steel)
        else:
            cuts,colors=(left,right),(steel,)
        row=[(s*(f.x-.014+d),f.F+y,z) for z in cuts]
        if previous:
            for j,color in enumerate(colors):
                points=(previous[j],row[j],row[j+1],previous[j+1])
                m.quad(*(points if s>0 else reversed(points)),color,
                       'steel' if color==steel else 'paint')
        previous=row


def r211_grille(m,f,s,z):
    """Recess the circular grille inside a rolled stainless bezel."""
    y=f.F+.421
    def ring(depth,r):
        return [(s*(f.x-depth),y+r*math.cos(i*math.pi/8),z+s*r*math.sin(i*math.pi/8))
                for i in range(16)]
    last=ring(.014,.091)
    for depth,r,color in ((.003,.082,EDGE),(.008,.072,0x71777c)):
        current=ring(depth,r)
        for i in range(16):
            m.quad(last[i-1],last[i],current[i],current[i-1],color)
        last=current
    stud(m,s*(f.x-.008),y,z,s,.072,0x262b30,16,'rubber')
    for j in range(-4,5):
        chord=2*math.sqrt(.067**2-(.014*j)**2)
        patch(m,s*(f.x-.007),y+j*.014,z,s,chord,.0025,0x747b80,'steel')


def bay(m,f,s,a,b,index):
    """One side sheet between door edges, or from an edge to a car end."""
    doors = f.door_centres(s)
    first, last = index == 0, index == len(doors)
    middle = not (first or last)
    irt = f.code in IRT
    F, x = f.F, f.x
    outer = x-.014
    center = (a+b)/2
    length = b-a
    lining = ((0xd4bb90 if f.code=='R46' else 0xe4d9bd if f.old else 0xf1f2f1 if f.new else 0xe2e6e6),'paint')
    # The cab is always at negative Z. The R142-family intermediate car
    # swaps long and short end panels on opposite sides. R62 and R68 have
    # a small light at both ends. Other non-driving ends are solid.
    end_sash = (first and f.cab or f.code in SHORT or f.code in ('R68','R68A')
                or irt and not f.cab and first==(s>0))
    # The IRT signed window is the right-hand of the two large lights
    # seen from the platform. B Division has the first large light at left.
    view_index = index if s<0 else len(doors)-index
    sign = view_index == (2 if len(doors)==3 else 1)
    finish = {'R46':0xaaaead,'R68A':0xc4c9c7,'R160A':0xb2b6b6,'R160B':0xb8bcbd}.get(f.code,INOX)
    lo = hi = None
    if middle or end_sash:
        w,radius,narrow = FIXED_LIGHT[f.code]
        z = center
        if not middle:
            w = narrow
            radius = .094 if irt else .123 if f.code in SHORT else .111 if f.code=='R179' else .063
            offset = end_sash_offset(f,first)
            z = -f.end+offset if first else f.end-offset
        lo,hi = z-w/2,z+w/2
        # Each door pocket must contain the entire leaf when fully open.
        assert lo >= a+(.050 if first else f.D/2+.04), (f.code,index,s,lo-a)
        assert hi <= b-(.050 if last else f.D/2+.04), (f.code,index,s,b-hi)
        if first and f.cab:
            assert hi < f.start-.055, (f.code,hi,f.start)
        # On the sloping R211 wall, keep the fixed and sliding glass
        # exactly level after section.form rotates their different depths.
        rise = (FIXED_DEPTH-.050)*f.slope if f.new else 0.
        lining_base = None
        if middle and f.code in LONG:
            from smee_sides import armrests
            lining_base = armrests(m,f,s,a,b,lining)
        window(m,s,(a,b,F-.18,gutter(f)),(z,F+WINDOW_CENTER-rise,w,WINDOW_HEIGHT,radius),
               outer,f.inner,lining,old=f.old,irt=irt,
               finish=(finish,'steel'),series=f.code,lining_base=lining_base)
        if sign:
            destination_case(m,f,s,z,w)
        elif middle:
            hopper(m,f,s,z,w)
        elif f.new or f.code in B_TECH:
            sash(m,f,s,z,w)
        for side in (-1,1):
            patch(m,s*(outer+.008),F+.898,z+side*w*.31,s,.061,.007,0x383d3e,'steel')
            if middle and not (f.old or f.new):
                continue  # The NTT window return carries its own screw lines.
            for y in ((1.106,1.644) if f.new else (.985,1.759)):
                u,depth=(.048 if middle else .022,.001) if f.new else (.013,.008) if f.old else (.014,.003)
                stud(m,s*(f.inner-depth),F+y,z+side*(w/2+u),-s,.0045)
        if f.old:
            from smee_sides import pocket
            if f.code in SHORT:
                from smee_sides import fixed_sash
                fixed_sash(m,f,s,lo,hi,middle and not sign)
            pocket(m,f,s,a+.062,lo-.084)
            pocket(m,f,s,hi+.084,b-.062)
            if f.code.startswith('R68') and last and s>0:
                # Framed print above the priority pair by the end window.
                from smee_sides import poster
                poster(m,f,s,(a+lo)/2,'priority',.774)
    else:
        # A hollow pocket is essential here. A thick slab would intersect
        # the glass, returns and hardware of a retracted door leaf.
        height = gutter(f)-F+.180
        y = gutter(f)-height/2
        patch(m,s*outer,y,center,s,length,height,finish,'steel')
        patch(m,s*f.inner,y,center,-s,length,height,*lining)
        if f.old:
            from smee_sides import pocket
            pocket(m,f,s,a+.062,b-.062)
    if irt:
        from ntt_irt_sides import sheet
        sheet(m,f,s,a,b,lo,hi,first,last,sign)
    elif middle:
        bay_markings(m,f,s,a,b,index,sign)
    else:
        end_markings(m,f,s,a,b,first)
    if middle and f.new:
        r211_grille(m,f,s,z)
    elif middle and f.code in B_TECH:
        # Side loudspeaker in its flat surround below the picture window.
        x0=s*(x-.011)
        stud(m,x0,F+.391,z,s,.096,0x777e80,20)
        stud(m,s*(x-.009),F+.391,z,s,.088,0xc7cbca,20)
        stud(m,s*(x-.007),F+.391,z,s,.070,0x333839,20)
        for j in range(-3,4):
            chord=2*math.sqrt(.063**2-(.016*j)**2)
            patch(m,s*(x-.005),F+.391+j*.016,z,s,chord,.003,0x858988,'steel')
    if middle:
        # The wall pockets on either side of the glass carry maps, paper
        # posters, digital displays or an intercom according to the fit-out.
        for k,pos in enumerate(((a+lo)/2,(hi+b)/2)):
            slot = 2*(index-1)+k
            if f.old:
                from smee_sides import poster
                guide = slot == (0 if s<0 else 2*len(doors)-3)
                poster(m,f,s,pos,None if guide else (slot+int(f.cab)+(2 if s>0 else 0))%4)
            elif not f.new:
                from ntt_interior import pocket
                pocket(m, f, s, pos, slot, sign)
            else:
                from r211_interior import pocket
                pocket(m, f, s, pos, slot)
            if f.new and ((slot==0 and (s>0 or f.cab)) or (s<0 and slot==2*len(doors)-3)):
                # Low blue plaque directly above the yellow seat or paired
                # folding pans. Leave clearance for the side grab rails.
                y = F+.939
                patch(m,s*(f.inner-.002),y,pos,-s,.345,.119,INOX,'steel')
                m.card('rider_notices',[(s*(f.inner-.003),y+.054*v,pos+s*.162*u)
                                        for u,v in ((-1,-1),(1,-1),(1,1),(-1,1))],
                       1,(1,4),color=0x0b468a)
        # Trim joints between the pocket and the pressed window shroud.
        if f.new:
            # Recessed joints in the liner run down to the seat back.
            for u in (lo-.092,hi+.092):
                patch(m,s*(f.inner-.002),F+1.365,u,-s,.006,1.073,0x82888b,'steel')
                patch(m,s*(f.inner-.003),F+1.365,u+.006,-s,.006,1.073,EDGE,'steel')
        elif not f.old:
            for u in (lo-.046,hi+.046):
                patch(m,s*(f.inner-.0015),F+1.356,u,-s,.004,1.017,0x939d9f,'steel')
                patch(m,s*(f.inner-.002),F+1.356,u+.003,-s,.002,1.017,EDGE,'chrome')
    # Close the bottom and the ends of the hollow side pockets.
    m.box((s*(x-.05),F-.172,center),(.1,.016,length),0x646c71)
    for end in ([a] if first else [b] if last else []):
        h = gutter(f)-F+.18
        m.box((s*(x-.055),F-.18+h/2,end+(.004 if first else -.004)),(.08,h,.008),0x838a8c)
    m.box((s*(f.inner-.004),F+.064,center),(.008,.128,length),0x9ea6a8)

    def strip(y,h,color,mat='steel',depth=.010):
        left,right = a+.055,b-.055
        if f.new and f.cab and y>0:
            # Stop the rolled trim at the diagonal edge of the vinyl.
            if first:
                right = b+leading_keys(f,y-h/2)[0]
            elif index==1:
                left = a+wrap_edge(f,y+h/2)
        m.box((s*(outer+depth/2),F+y,(left+right)/2),(depth,h,right-left),color,mat)

    # Lower valance, rolled sill edge and the joints between skin sections.
    if irt:
        return  # Split skirt and weld pattern in ntt_irt_sides.sheet.
    if f.old:
        # Lower skirt sits behind the step. Leave the wide brushed land
        # unbroken down to the line of the end fasteners.
        patch(m,s*(outer+.001),F-.157,center,s,length-.026,.036,0x787974,'steel')
        patch(m,s*(outer+.002),F-.172,center,s,length-.026,.005,EDGE,'chrome')
    else:
        strip(-.126,.077,0x777d7d)
        strip(-.075,.019,0xa6a9a7)
    # Keep vertical joints on solid sheet. The end panes have no pocket on
    # the outer side, and the R211 cab sweep covers the first pair of posts.
    joints = []
    post = .105 if f.code=='R179' else .076 if f.code in B_TECH else .068
    if not first and not (f.new and f.cab and index==1):
        joints.append(a+post)
    if not last and not (f.new and f.cab and first):
        joints.append(b-post)
    joint_height = min(2.098,gutter(f)-F+.023)
    for z in joints:
        y = F-.023+joint_height/2
        patch(m,s*(outer+.002),y,z,s,.004,joint_height,0x616969,'steel')
        patch(m,s*(outer+.002),y,z+.004,s,.004,joint_height,EDGE,'chrome')
    if f.new:
        # Shoulder seam and spot fasteners along the stainless skirt.
        strip(1.934,.009,0x8d969b,'steel',.003)
        count=round((length-.20)/.185)
        for i in range(count+1):
            u=a+.10+i*(length-.20)/count
            stud(m,s*(outer+.002),F-.060,u,s,.004,0x737a7d,4)
        r211_belt(m,f,s,a,b,index)
    elif f.code in B_TECH:
        # Pressed lip at the change of inclination, with a shadow line
        # on the underside. Run into the jambs, not through the leaves.
        previous=None
        for dy,depth,color in ((-.022,.001,INOX),(-.014,.009,0x727779),
                               (-.005,.014,0xa7a9aa),(.007,.014,0xbfc2c2),
                               (.018,.007,0xe5e5e3),(.023,.001,0xbfc1bf)):
            y=F+f.waist+dy
            row=[(s*(outer+depth),y,u) for u in (a+(.022 if first else .069),
                                                   b-(.022 if last else .069))]
            if previous:
                m.quad(previous[0],previous[1],row[1],row[0],color)
            previous=row
    elif f.code in LONG:
        fluting(m,f,s,a,b)
        strip(.850,.024,0x929797)
        strip(.864,.007,EDGE,'chrome')
    elif not f.old:
        strip(.041,.013,EDGE,'chrome')
        strip(.839,.021,0x9ca0a1)
        strip(.852,.007,EDGE,'chrome')
    if not f.new and not f.old:
        strip(1.873,.009,EDGE,'chrome')
        patch(m,s*(outer+.002),F+1.889,center,s,length-.11,.006,0x7f8788,'steel')


def build(m,f):
    half = f.D/2
    start,stop = -f.end,f.end
    if f.old:
        from legacy import sheet_limits
        start,stop = sheet_limits(f)
    for s,side in ((-1,'L'),(1,'R')):
        # Continuous drip rail returns the recessed sheet to the roof profile.
        doors = f.door_centres(s)
        if f.code!='R68A':  # Individual Kawasaki rain lips in legacy.py.
            m.box((s*(f.x-.008),gutter(f)-.010,(start+stop)/2),(.016,.020,stop-start),0xa5acaf)
        h = gutter(f)-(f.F-.18)
        for seam in (start+.012,stop-.012):
            m.box((s*(f.x-.009),f.F-.18+h/2,seam),
                  (.018,h,.024),0xaab2b6)
        prev = start
        for i,z in enumerate(doors,1):
            bay(m,f,s,prev,z-half,i-1)
            jambs(m,f,s,z)
            leaf_pair(m,f,s,side,i,z)
            prev = z+half
        bay(m,f,s,prev,stop,len(doors))
        if not f.old and not f.new:
            from ntt_interior import end_pockets
            end_pockets(m,f,s)
        if f.new:
            indicators(m,f,s,side)
            if f.cab:
                cab_livery(m,f,s)
        if f.cab and f.code in ('R142','R142A'):
            from ntt_irt_sides import livery
            livery(m,f,s)
