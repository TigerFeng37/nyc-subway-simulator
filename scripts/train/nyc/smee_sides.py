"""Fittings on the three New York SMEE body families.

Offsets start from the side sheet, not the outer edge of the threshold.
See SMEE.md for the photographs and the limits of the visual fits.
"""
from math import atan, cos, sin, pi
from mesh import add, cross, sub, unit
from walls import patch, stud, INOX, EDGE, SEAL

SIDES = (-1, 1)
SATIN, DARK = 0x999b97, 0x383835
SQUARE = ((-1,-1),(1,-1),(1,1),(-1,1))


def enamel_badge(m,f,s,y,z,scale):
    """Rim, bright retaining studs, small blue medallion and two lines of print."""
    x = f.x
    def point(u,v):
        return s*(x-.009),y+scale*v,z-s*scale*u
    for depth,radius,color,mat in ((.013,.231,0x60615c,'steel'),(.012,.227,0xb5b5ab,'steel'),
                                   (.011,.215,0xfffdf4,'paint')):
        stud(m,s*(x-depth),y,z,s,radius*scale,color,48,mat)
    for i in range(8):
        a = (i+.5)*pi/4
        _,v,u = point(.220*cos(a),.220*sin(a))
        stud(m,s*(x-.009),v,u,s,.006*scale,0x68685f,6)
        stud(m,s*(x-.008),v+.001,u,s,.003*scale,EDGE,5)
    m.card('mta_roundel',[point(-.062+u*.076,.082+v*.076) for u,v in SQUARE],color=0x08179c)
    m.card('smee_placards',[point(u*.151,-.064+v*.049) for u,v in SQUARE],2,(3,2),color=0xfffdf4)


def crew_stickers(m,f,s,edge):
    """Two decals between the forward quarter window and large roundel."""
    for slot,y,w,h,color in ((0,1.095,.186,.186,0xeebe63),(1,1.550,.114,.117,0x202022)):
        z = edge+.044+w/2
        m.card('smee_placards',[(s*(f.x-.012),f.F+y+v*h/2,z-s*u*w/2)
               for u,v in SQUARE],slot,(3,2),color=color)


def fixed_sash(m,f,s,lo,hi,speaker):
    """Visible screw line on the rolled IRT window frame and perforated PA grille."""
    x = s*(f.x-.004)
    for edge in (lo+.004,hi-.004):
        for i in range(5):
            stud(m,x,f.F+1.067+i*.154,edge,s,.005,0x565650,6)
    count = max(2,round((hi-lo-.310)/.152))
    for y in (.904,1.846):
        for i in range(count+1):
            stud(m,x,f.F+y,lo+.155+(hi-lo-.310)*i/count,s,.005,0x565650,6)
    if speaker:
        for i in range(-4,5):
            for j in range(-4,5):
                if i*i+j*j<=18:
                    stud(m,s*(f.x-.012),f.F+.630+i*.017,(lo+hi)/2+j*.017,s,.004,0x545451,4)
        for a in SIDES:
            stud(m,s*(f.x-.012),f.F+.630,(lo+hi)/2+a*.101,s,.006,DARK,6)


def side_lights(m,f,s,z,dh):
    """Small cast pilot boxes above the pockets, facing along the platform.

    The in-service R62 has a single red lens. Short wings of the box are
    visible on either side of the lens. The long cars have a double stack.
    """
    short = f.code.startswith('R62')
    x = f.x-.014
    for a in SIDES:
        # The second fixture on the B Division car is a small access plate.
        u = z + a*(f.D/2+(.136 if short else .208))
        y = f.F+dh-(.076 if short else .143)
        if not short and s!=a:
            patch(m,s*(x+.002),y,u,s,.088,.094,0x5a5956)
            patch(m,s*(x+.003),y,u,s,.080,.086,INOX,'steel')
            stud(m,s*(x+.004),y+.021,u,s,.008,DARK,6)
            continue
        h = .075 if short else .125
        patch(m,s*(x+.001),y,u,s,.093,h+.018,0x666661,'rubber')
        m.box((s*(x+.016),y,u),(.032,h,.082),SATIN)
        for k in ([0] if short else [1,-1]):
            Y = y+k*.027
            stud(m,s*(x+.033),Y,u,s,.024,SEAL,9)
            lens = 0x573421 if k==1 else 0x611919
            if k==1:
                stud(m,s*(x+.034),Y,u,s,.018,lens,8,'gel')
            else:
                with m.node('pilot_'+('L' if s<0 else 'R')):
                    stud(m,s*(x+.034),Y,u,s,.018,lens,8,'gel')
                    m.rod((s*(x+.017),Y,u-.047),(s*(x+.017),Y,u+.047),.013,lens,'gel',6)
            patch(m,s*(x+.035),Y+.008,u-.004,s,.011,.003,0xd9c7ae,'chrome')
        patch(m,s*(x+.033),y+h*.5-.005,u,s,.08,.006,EDGE,'chrome')


def yard_tape(m,f,s,z,level):
    """The sample cars are based at Livonia (3) and Westchester (6)."""
    x = s*(f.x-.011)
    patch(m,x,f.F+level-.169,z,s,.52,.095,
          0xf77921 if f.code=='R62' else 0x008f57)


def sill_studs(m,f,s,edge,first):
    """R62 bottom bolster attachment line. Bright rims over dark recesses."""
    for direction in (-1,1):
        for i in range(4):
            off = .105+i*.121 if direction<0 else 1.225+i*.121
            z = edge+off*(1 if first else -1)
            stud(m,s*(f.x-.008),f.F-.105,z,s,.026,0x767570,8)
            stud(m,s*(f.x-.006),f.F-.105,z,s,.019,EDGE,8)
            stud(m,s*(f.x-.004),f.F-.105,z,s,.013,0x595750,6)


def pocket(m,f,s,a,b):
    """Facing sheet on the inside of a hollow door pocket."""
    if f.slope:
        # The last 90 mm of each long car blend into the flatter end wall
        # in section.projector. Keep this sheet and its 14 mm edge trims on
        # the straight run. A corner in the transition twists the panel and
        # exposes a triangle of cream lining between the stainless ribs.
        a,b = max(a,-f.end+.100),min(b,f.end-.100)
    if b-a<.045:
        return
    x,z,w = f.inner,(a+b)/2,b-a
    pullman = f.code=='R46'
    skin = 0xd7be92 if pullman else 0xabaaa2
    patch(m,s*(x-.002),f.F+1.010,z,-s,w,1.782,skin,'paint' if pullman else 'steel')
    for edge in (a,b):
        patch(m,s*(x-.003),f.F+1.010,edge,-s,.014,1.782,0x636460,'rubber')
        patch(m,s*(x-.004),f.F+1.010,edge,-s,.007,1.782,EDGE,'chrome')
    if not pullman and w>.43:
        # Alternating hairline and brushed vertical strips in the reveal.
        for i in range(round((w-.03)/.042)):
            u=a+.025+.042*i
            patch(m,s*(x-.003),f.F+1.372,u,-s,.013,1.041,0x949591,'steel')
        patch(m,s*(x-.004),f.F+1.871,z,-s,w-.007,.008,EDGE,'chrome')


def armrests(m,f,s,a,b,lining):
    """Lower lining at a 75-foot picture window. One pressed elbow pocket
    on either side of the spine between the back-to-back seats.
    """
    z = (a+b)/2
    def at(u,h,d):
        return s*(f.inner-d),f.F+h,z+s*u
    def rect(w,lo,hi,d):
        return [at(u,hi,d) for u in (w,0,-w)]+[at(u,lo,d) for u in (-w,0,w)]
    def band(before,after,color,mat='gel'):
        for i,q in enumerate(before):
            m.quad(before[i-1],q,after[i],after[i-1],color,mat)

    pullman = f.code=='R46'
    shell = 0xd7c39e if pullman else 0xe2d6be
    def tint(gain):
        return sum(round(((shell>>k)&255)*gain)<<k for k in (0,8,16))

    # The rectangular opening in the liner ends directly under the sill.
    # Leave the seat cheek a few millimetres clear of the pressed face.
    top = .846
    w = .741 if pullman else .735
    field = rect((b-a)/2,-.18,top,0)
    # Collapse the two centre vertices at the outer boundary. Its single
    # top edge then matches the single edge of the window's lower flange.
    field[1],field[4] = field[0],field[3]
    foot = rect(w+.020,.294,.844,0)
    roll = rect(w+.011,.338,.842,.043)
    face = rect(w,.353,.834,.054)
    band(field,foot,*lining)
    band(foot,roll,tint(.93))
    band(roll,face,shell)

    # Depth at the ledge and crown, inset, ledge height, corner radius
    # and local shade. Two fillets meet the flat shelf at 639 mm. Undo
    # the vertical part of section.form here to keep it level after the
    # side sheet has been pressed to the waist.
    profile = ((.054,.054,0,.627,.037,1),
               (.051,.052,.004,.635,.033,1.04),
               (.043,.045,.011,.639,.026,1.02),
               (-.014,.010,.011,.639,.026,.96),
               (-.023,.004,.014,.643,.023,.90),
               (-.027,.002,.023,.653,.014,.86))
    slope = sin(atan(f.slope))/f.waist
    steps = (2,2,3,3)
    def rim(mid,d0,d1,inset,h,radius):
        lo = h/(1-slope*(f.x-f.inner+d0))
        hi = .821-inset
        for k,n in enumerate(steps):
            r = radius if k>1 else radius*.56
            for j in range(n+1):
                t = (k+j/n)*pi/2
                y = (hi-r if k<2 else lo+r)+r*sin(t)
                v = (y-lo)/(hi-lo)
                u = (1 if k in (0,3) else -1)*(w*.453-inset-r)+r*cos(t)
                yield at(mid+u*(.783+.217*v),y,d0+(d1-d0)*v)

    # Average the tangents at the radiused corners so a highlight travels
    # around the return and along the ledge. Both meet the same mesh.
    gel = m._prim('gel')
    def tangent(a,p,b):
        return add(unit(sub(p,a)),unit(sub(b,p)))
    for side in SIDES:
        rings = [list(rim(side*w/2,*row[:-1])) for row in profile]
        corners = (0,1,4,5) if side>0 else (1,2,3,4)
        surround = [face[i] for i,n in zip(corners,steps) for _ in range(n+1)]
        band(surround,rings[0],shell)
        previous = None
        for k,ring in enumerate(rings):
            ids = []
            color = tint(profile[k][-1])
            for i,p in enumerate(ring):
                n = (-s,0.,0.)
                if 0<k<len(rings)-1:
                    around = tangent(ring[i-1],p,ring[(i+1)%len(ring)])
                    across = tangent(rings[k-1][i],p,rings[k+1][i])
                    n = unit(cross(around,across))
                ids.append(gel.vertex(p,n,color))
            if previous:
                for i,j in enumerate(ids):
                    gel.indices.extend((previous[i-1],previous[i],j,previous[i-1],j,ids[i-1]))
                m.count += 2*len(ids)
            previous = ids
        # Span the waist with only one quad. Ending each arc locally
        # avoids extra cuts through the back panel when the wall bends.
        split = steps[0]+steps[1]+2
        m.quad(ring[0],ring[split-1],ring[split],ring[-1],color,'gel')
        for cap in (ring[:split],ring[split:]):
            for i in range(2,len(cap)):
                m.tri(cap[0],cap[i-1],cap[i],color,'gel')
    return f.F+top


def poster(m,f,s,z,tile=None,width=None):
    """Hinged poster and map cases between a doorway and a fixed sash.

    Use the existing square artwork tiles. The complete mount, including
    the Pullman woodgrain border, is wider than the exposed print.
    """
    pullman = f.code=='R46'
    short = f.code.startswith('R62')
    y = f.F+(1.331 if short else 1.324)
    w = width or (.832 if short else .912 if pullman else .927)
    h = .856 if short else .866
    # OUTFRONT subway car cards are 21 × 22 inches, appreciably smaller
    # than the maps hung in the same pocket. Leave a white margin above
    # and below each square print inside the folded retaining strips.
    size = min(w-.101,h-.100) if tile is None else 21*.0254
    paper = size if tile is None else 22*.0254
    def face(depth,width,height,c,finish):
        patch(m,s*(f.inner-depth),y,z,-s,width,height,c,finish)
    face(.005,w+.012,h+.010,DARK,'rubber')
    # Fold a trapezoidal rail around the case. Four strips share each
    # mitre. No back, or invisible faces under the print.
    before = None
    for inset,d,col in ((0,.005,DARK),(.009,.023,SATIN),(.028,.025,EDGE),(.033,.017,0x575956)):
        ring=[(s*(f.inner-d),y+v*(h/2-inset),z+s*u*(w/2-inset))
              for u,v in ((-1,-1),(1,-1),(1,1),(-1,1))]
        if before:
            for j in range(4):
                m.quad(before[j-1],before[j],ring[j],ring[j-1],col)
        before=ring
    face(.017,w-.065,h-.065,0xffffff if pullman else 0xa9aaa4,'laminate' if pullman else 'steel')
    face(.018,size+.028,paper+.034,0x474643,'rubber')
    face(.019,size+.023,paper+.029,EDGE,'chrome')
    face(.020,size+.003,paper,0xf4f1e6,'paint')
    corners=[(s*(f.inner-.021),y+v*size/2,z+s*u*size/2)
             for u,v in ((-1,-1),(1,-1),(1,1),(-1,1))]
    if tile is None:
        m.card('rider_map',corners)
    else:
        if tile=='priority':
            m.card('rider_guide',corners)
        else:
            m.card('ad_poster',corners,tile,(2,2))
        for a in SIDES:
            lip = y+a*(paper/2+.005)
            patch(m,s*(f.inner-.023),lip,z,-s,size+.032,.018,SATIN,'steel')
            patch(m,s*(f.inner-.024),lip+.005,z,-s,size+.033,.004,EDGE,'chrome')
            stud(m,s*(f.inner-.025),y+paper/2+.005,z+a*(size/2-.022),-s,.005,DARK,6)
    # Quarter turn locks, middle lip, and a red door pilot above each case.
    for a in SIDES:
        stud(m,s*(f.inner-.026),y+.322,z+a*(w/2-.020),-s,.007,DARK,6)
        patch(m,s*(f.inner-.026),y-.297,z+a*(w/2-.020),-s,.018,.054,SATIN,'steel')
    pilot = z+(.206*s if short else 0)
    stud(m,s*(f.inner-.005),f.F+1.837,pilot,-s,.020,SEAL,8)
    stud(m,s*(f.inner-.006),f.F+1.837,pilot,-s,.013,0x8f261e,8,'gel')


def blind_case(m,f,s,z,width):
    """Stainless two-sided sign box below the curved window return."""
    pullman = f.code=='R46'
    short = f.code.startswith('R62')
    ratio = 3.5 if short else 4
    w = width-(.320 if pullman else .244)
    h = w/ratio
    y = f.F+1.791-h/2
    case = width-.031
    x = f.inner
    back = x-(.066 if pullman else .057)
    cover = 0xd9c396 if pullman else 0xddd6b8 if short else 0xc9bd9f
    m.box((s*(back+x+.032)/2,y,z),(x+.032-back,h+.095,case),cover,'paint')
    patch(m,s*(x+.033),y,z,s,case,h+.066,0x383833 if pullman else 0x54544e,'steel')
    for direction,plane in ((s,x+.038),(-s,back-.004)):
        # Separate inner and outer rolls, mechanical retainers and exposed
        # keyways. The two rollers are on opposite sides of the route drum.
        patch(m,s*(plane-s*direction*.002),y,z,direction,w+.025,h+.026,SEAL,'rubber')
        for a in SIDES:
            off = z+a*(w/2+.044)
            stud(m,s*plane,y+.109*a,off,direction,.021,SATIN,10)
            stud(m,s*(plane+.001*s*direction),y+.109*a,off,direction,.011,DARK,8)
            patch(m,s*plane,y+a*(h/2+.027),z,direction,case-.024,.009,EDGE,'chrome')
        key='sign_side_destination' if s==direction else 'sign_side_destination_in'
        m.sign(key,(s*plane,y,z),w,h,(direction,0,0))
    # The bottom return is a short rounded apron, with a bright sash rail
    # beneath the dark seal. The R68 has a vertical division in the glass.
    sill = y-h/2-.047
    m.box((s*(back-.002),sill+.011,z),(.010,.025,case),cover,'paint')
    m.box((s*(x+.028),sill,z),(.056,.031,case),SEAL,'rubber')
    m.box((s*(x+.055),sill,z),(.009,.019,case),EDGE,'chrome')
    if f.code=='R68':
        bottom = f.F+.929
        m.box((s*(x+.040),(sill+bottom)/2,z),(.038,sill-bottom,.029),SATIN)
        patch(m,s*(x+.061),(sill+bottom)/2,z,s,.013,sill-bottom,EDGE,'chrome')
