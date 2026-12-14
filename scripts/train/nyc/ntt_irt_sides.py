"""Spot-welded IRT NTT side sheets, removable ferrules and cab graphics.

Photographs of 6303–04 (NYC Subway 3427), 6979 (72492), 7215 (3506)
and factory R188 7876 (158923). See IRT.md for details of the fits.
"""
from math import cos, pi, sin
from ends import ALLOY
from walls import BLACK, EDGE, INOX, SEAL, flag, number_plate, patch, stud


SIDES = (-1,1)
SQUARE = ((-1,-1),(1,-1),(1,1),(-1,1))


def livery(m,f,s):
    """The red vinyl changes to white in rows of varying-size dots.
    Keep the screen pattern separate from the stainless sheet. It runs
    only either side of the first opening on R142 and R142A cab cars.
    """
    z = f.door_centres(s)[0]
    red = 0x852837 if f.code=='R142' else 0x96323D
    white = 0xD3CFC4
    for end in SIDES:
        edge = z+end*(f.D/2+.079)
        pitch = .0205
        y = f.F+.714
        # Reverse the ink at the 50% mark so neither half needs
        # overlapping dots to shade the opposite side of the fade.
        for lo,hi,color in ((0,.726,red),(.726,1.215,white)):
            patch(m,s*(f.x-.0115),y,edge+end*(lo+hi)/2,s,hi-lo,.167,color)
        for i in range(40):
            d = .726+(i-19.5)*pitch
            # Coverage is proportional to area. The two reversed rows
            # either side of the join each cover exactly half a cell.
            r = .5*pitch*(.5*(1-abs(i-19.5)/20)/.975)**.5
            for j in range(8):
                v = y+(j-3.5)*pitch
                u = edge+end*d
                patch(m,s*(f.x-.010),v,u,s,2*r,2*r,white if i<20 else red)


def window_trim(m,series,ring,join,field,face,center,s,color,mat,leaf,narrow):
    """Roll the removable steel retainer into the rubber glazing channel.
    Kawasaki's deep double crease is especially visible on the cab sash.
    """
    bomb = series=='R142'
    if leaf:
        profile = ((-.021,0,color,mat),(-.016,.003,0x8B908E,'steel'),
                   (-.007,.009,0xD7DAD6,'steel'),(.009,.008,EDGE,'steel'),
                   (.015,.006,0x666C6A,'steel'),(.021,.006,SEAL,'rubber'))
    elif narrow and not bomb:
        profile = ((-.037,0,color,mat),(-.031,.005,0x868984,'steel'),
                   (-.022,.011,EDGE,'steel'),(-.012,.010,0xBCBFBB,'steel'),
                   (-.005,.003,0x8C8E8D,'steel'),(.008,.006,ALLOY,'steel'),
                   (.018,.011,EDGE,'steel'),(.026,.010,0xAFB2B1,'chrome'),
                   (.033,.004,SEAL,'rubber'))
    else:
        profile = ((-.032,0,color,mat),(-.027,.004,0x585655 if bomb else 0x777A79,'rubber'),
                   (-.019,.008,EDGE,'steel'),(.012,.008,0xCBCDC8,'steel'),
                   (.021,.011,EDGE,'steel'),(.028,.004,0x808783,'steel'),
                   (.033,.003,SEAL,'rubber'))
    for inset,depth,tint,metal in profile:
        row = ring(face+depth,inset)
        join(field,row,tint,metal,s)
        field = row
    pane = ring(center,.028 if leaf else .038)
    join(field,pane,0x414341,'rubber',s)
    return pane


def frame_fasteners(m,f,s,lo,hi):
    """Fasteners across the flange, leaving the curved corners clear."""
    narrow = hi-lo<.8
    depth = .002 if narrow and f.code!='R142' else .004
    def rivet(y,z):
        stud(m,s*(f.x-depth),f.F+y,z,s,.0044,0x535859,5)
    for edge in (lo-.008,hi+.008):
        for j in range(5):
            rivet(1.045+j*.165,edge)
    count = 2 if narrow else 7
    for y in (.892,1.858):
        for j in range(count+1):
            rivet(y,lo+.101+(hi-lo-.202)*j/count)


def badge(m,f,s,z,level):
    """Adhesive MTA transfer with the smaller left-aligned blue mark."""
    y = f.F+level
    scale = 1.018 if f.code=='R142' else 1.
    def point(u,v):
        return s*(f.x-.009),y+scale*v,z-s*scale*u
    stud(m,s*(f.x-.012),y,z,s,.220*scale,0xFFFDF4,48,'paint')
    m.card('mta_roundel',[point(-.062+u*.076,.082+v*.076) for u,v in SQUARE],color=0x08179C)
    m.card('ntt_placards',[point(u*.151,-.064+v*.049) for u,v in SQUARE],
           2,(3,2),color=0xFFFDF4)


def cab_tags(m,f,s,hi):
    """Small crew notice just aft of the sash. The yellow label is on
    the front corner post of Flushing car 7466 (converted R142A)."""
    def label(tile,z,y,w,depth,col):
        m.card('ntt_placards',[(s*(f.x+depth),f.F+y+v*w/2,z-s*u*w/2)
                                for u,v in SQUARE],tile,(3,2),color=col)
    label(1,hi+.125,1.452,.106,-.011,BLACK)
    if f.code=='R188':
        label(0,-f.end+.112,1.117,.137,-.011,0xEEBE63)


def end_digit(m,f,s,z,one):
    """Small end identifier on the skirt. It stays put when cars reverse."""
    def stroke(a,b):
        x = s*(f.x-.011)
        def point(p,u,v):
            return x,f.F-.052+p[1]+v,z-s*(p[0]+u)
        du,dv = b[0]-a[0],b[1]-a[1]
        k = .0038/(du*du+dv*dv)**.5
        m.quad(point(a,dv*k,-du*k),point(b,dv*k,-du*k),
               point(b,-dv*k,du*k),point(a,-dv*k,du*k),BLACK,'paint')
    path = ((-.013,.022),(0,.033),(0,-.033)) if one else (
            (-.016,.015),(-.013,.027),(-.003,.032),(.012,.029),(.017,.019),(.013,.003),
            (-.016,-.031),(.019,-.031))
    for a,b in zip(path,path[1:]):
        stroke(a,b)


def grille(m,f,s,z):
    """PA grille under each picture window, with a drilled acoustic insert."""
    y = f.F+(.429 if f.code=='R142' else .407)
    def ring(r,d):
        return [(s*(f.x-d),y+r*cos(i*pi/12),z+s*r*sin(i*pi/12)) for i in range(24)]
    previous = ring(.103,.013)
    for r,d,col,mat in ((.098,.011,0x686D6D,'rubber'),(.094,.007,EDGE,'steel'),
                        (.083,.004,0xB7B7B3,'steel'),(.060,.004,0xD2D0C8,'steel'),
                        (.056,.007,EDGE,'chrome'),(.052,.010,0x686968,'steel')):
        nxt = ring(r,d)
        for i in range(24):
            m.quad(previous[i-1],previous[i],nxt[i],nxt[i-1],col,mat)
        previous = nxt
    stud(m,s*(f.x-.009),y,z,s,.052,0x828381,24)
    for j in range(-4,5):
        for i in range(-4,5):
            if i*i+j*j<=16:
                stud(m,s*(f.x-.008),y+.0117*i,z+.0117*j,s,.0031,0x383835,4)
    for i in range(4):
        a = i*pi/2
        stud(m,s*(f.x-.003),y+.078*cos(a),z+.078*sin(a),s,.0065,0x5B5F5F,6)


def sheet(m,f,s,a,b,lo,hi,first,last,sign):
    """The broad waist is a welded sheet. The Bombardier car shows
    additional weld dimples above and below the loudspeaker (6727).
    """
    F,outer = f.F,f.x-.014
    bomb = f.code=='R142'
    if lo is not None:
        frame_fasteners(m,f,s,lo,hi)
    left = a+(.014 if first else .077)
    right = b-(.014 if last else .077)
    z = (left+right)/2
    span = right-left
    for y,h,tint in ((.823,.006,0x888D8B),(.828,.004,EDGE),(1.941,.005,0x7A7D7A),
                     (1.945,.003,EDGE),(-.102,.005,0x5A5F5C)):
        patch(m,s*(outer+.0014),F+y,z,s,span,h,tint,'steel')
    # Socket welds follow the two lengths of rolled band. Keep the
    # fastening pattern on the solid panels between moving leaves.
    n = round((span-.048)/.103)
    for j in range(n+1):
        u = left+.024+(span-.048)*j/n
        for y in ((1.975,-.081,.804) if bomb else (1.981,-.080)):
            stud(m,s*(outer+.002),F+y,u,s,.0047,0x858984,4)
        if bomb and not (first or last):
            for y in (.124,.571):
                stud(m,s*(outer+.002),F+y,u,s,.0047,0x92958E,4)
    for edge in ([right] if first else [left] if last else [left,right]):
        patch(m,s*(outer+.003),F+.971,edge,s,.005,2.104,0x676961,'steel')
    # The exposed tread at a doorway continues past the shallow toe of
    # each fender. A bright return picks up highlights along the bottom.
    for y,h,d,col in ((-.137,.060,.003,0x898B87),(-.106,.009,.005,0xCACBC6),
                      (-.171,.008,.004,0x676A6B)):
        patch(m,s*(outer+d),F+y,z,s,span,h,col,'steel')
    if first or last:
        u = b-.690 if first else a+.690
        number_plate(m,f,s,u,1.795)
        badge(m,f,s,u,1.310)
        if first and f.cab:
            cab_tags(m,f,s,hi)
        else:
            end_digit(m,f,s,a+.143 if first else b-.143,first)
    else:
        if sign:
            flag(m,f,s,b-.492 if s>0 else a+.492,1.637)
        grille(m,f,s,(a+b)/2)


def jambs(m,f,s,z,dh):
    """Tapered jamb feet and the overhanging hood of the amber pilot."""
    F,D,x = f.F,f.D,f.x
    bomb = f.code=='R142'
    for a in SIDES:
        def point(u,v,d):
            return s*(x-d),F+v,z+a*(D/2+u)
        # Simple ruled strips avoid a concave fan across the narrow web.
        toe,post = (.127,.067) if bomb else (.089,.052)
        outline = ((-.166,toe),(-.108,toe),(.063,post),(dh,post))
        for (y,w),(v,u) in zip(outline,outline[1:]):
            for l,r,dl,dr,color in ((.007,w-.009,.003,.003,0xB8BCB9),
                                    (w-.009,w-.004,.003,.005,EDGE),
                                    (w-.004,w,.005,.014,0x848B8F)):
                pts = [point(l,y,dl),point(r,y,dr),point(r+u-w,v,dr),
                       point(l if l==.007 else l+u-w,v,dl)]
                m.quad(*(pts if a*s<0 else reversed(pts)),color)
        for y in (-.130,.097,.533,1.349,1.863):
            stud(m,s*(x-.002),F+y,z+a*(D/2+post-.019),s,.004,0x5B605F,5)
    # The end pilot sits towards the end post. The middle pilot is on
    # the side away from the US flag. One private light node per side.
    end = -1 if z<0 else 1
    if abs(z)<1:
        end = s
    mark = z+end*(D/2+.225)
    y = F+1.755
    m.box((s*(x-.010),y,mark),(.011,.068,.103),0x626761)
    m.box((s*(x-.006),y,mark),(.006,.059,.092),0xB3AFA5)
    m.box((s*(x-.005),y+.022,mark),(.010,.011,.111),EDGE,'chrome')
    m.box((s*(x-.005),y-.023,mark),(.010,.009,.110),0xA5A5A4)
    with m.node('pilot_'+('L' if s<0 else 'R')):
        patch(m,s*(x-.001),y,mark,s,.081,.034,0x693521,'gel')
        m.rod((s*(x-.006),y,mark-.054),(s*(x-.006),y,mark+.054),.006,0x71311A,'gel',6)
    for k in SIDES:
        stud(m,s*(x-.002),y,mark+k*.045,s,.004,0x625F56,6)
    # Square key access panel below the lens.
    m.box((s*(x-.009),y-.172,mark),(.010,.107,.122),0x737571)
    patch(m,s*(x-.002),y-.172,mark,s,.114,.096,0xC1C5C3,'steel')
    patch(m,s*(x-.001),y-.125,mark,s,.044,.005,EDGE,'chrome')
