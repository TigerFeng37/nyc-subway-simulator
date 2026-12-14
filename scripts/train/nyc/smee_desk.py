"""Original visual fits of the three pre-NTT operator desks.

The right pillar and corner gauge follow the photograph of R68 2513. The
small cab_screen is retained as a simulator instrument on the lower shelf.
"""
from math import cos, sin, sqrt
from cab import Panel, EDGE, DARK, TRIM, SILVER, BRIGHT

BLACK, STAND, WORN = 0x1c1c1a, 0x34342f, 0x6f6657
IVORY, SEAM, INK = 0xe2d7b9, 0x746b5c, 0x302f2c
R = sqrt(.5)
SQUARE = ((-1,-1),(1,-1),(1,1),(-1,1))


def pillar(m, p, right, paint, short):
    """Speed box, breaker and duplex dial on the angled outer return."""
    # In plan the faces bisect the corner between front and side windows.
    # Positive d points towards the seat.
    u0 = right-(.056 if short else .081)
    def corner(x, y, d):
        return p(u0+(x-d)*R, y, .224+(x+d)*R)
    face = Panel(m,corner)
    face.plate(0,1.333,-.019,.199,.992,.048,paint)
    for u in (-.092,.092):
        face.plate(u,1.333,.007,.005,.979,.006,SEAM)
        for h in (.924,1.246,1.486,1.775):
            face.disc(u,h,.011,.004,.003,SILVER,'steel',6)
    # The operator sees a second number plate at the top of the corner
    # post and the end number on a much smaller square decal below it.
    face.plate(0,1.743,.007,.162,.058,.004,SILVER,'steel')
    m.card('rider_notices',[corner(.078*u,1.743+.026*v,.010) for u,v in SQUARE],
           2,(1,4),color=BLACK)
    m.card('smee_placards',[corner(.024*u,1.628+.024*v,.007) for u,v in SQUARE],
           4,(3,2),color=BLACK)
    # Bakelite inset with an inset red seven-segment readout above the
    # separate brake valve. Leave the small screws visible around the bezel.
    face.plate(0,1.352,.025,.152,.102,.051,paint)
    face.plate(0,1.353,.051,.150,.100,.004,IVORY)
    face.plate(0,1.360,.058,.101,.062,.015,STAND,'rubber')
    face.plate(0,1.360,.066,.090,.052,.004,0x210e09,'rubber')
    face.readout('cab_velocity',0,1.360,.081,.045,.0695)
    for s in (-1,1):
        face.disc(s*.063,1.316,.054,.003,.002,WORN,'steel',6)
        face.disc(s*.063,1.395,.054,.003,.002,WORN,'steel',6)
    face.plate(.005,1.124,.032,.105,.099,.057,STAND)
    face.plate(.005,1.142,.064,.114,.073,.026,0x4a4a42,'steel')
    face.plate(.005,1.142,.079,.102,.062,.005,BLACK,'rubber')
    face.plate(.005,1.153,.082,.074,.016,.002,0xbfb9a4)
    for j in (-1,0,1):
        face.plate(.005+.026*j,1.127,.084,.016,.012,.009,WORN)
    # The pressure gauge is inclined toward the seated operator. The
    # corresponding live needle rotates about (-.5, sqrt(.5), .5).
    def slope(x, y, d):
        return corner(x,.916+(y+d)*R,.063+(d-y)*R)
    dial = Panel(m,slope)
    dial.plate(0,0,-.025,.196,.188,.058,paint)
    dial.plate(0,0,.005,.178,.174,.006,IVORY)
    for d,r,l,c,t in ((.009,.077,.009,WORN,'steel'),(.017,.073,.009,INK,'rubber'),
                      (.025,.064,.004,0xccc4ab,'paint')):
        dial.disc(0,0,d,r,l,c,t,28)
    def tick(a, r, d):
        return slope(sin(a)*r,cos(a)*r,d)
    for j in range(-20,21):
        a = j*.119
        r = .046 if j%4==0 else .053
        m.quad(tick(a-.015,r,.030),tick(a+.015,r,.030),
               tick(a+.015,.060,.030),tick(a-.015,.060,.030),BLACK,'paint')
    m.card('smee_placards',[slope(.044*u,.044*v,.0295) for u,v in SQUARE],
           3,(3,2),color=0xccc4ab)
    m.rod(tick(.741,-.010,.032),tick(.741,.054,.032),.0017,INK,'paint',5)
    with m.node('cab_air',slope(0,0,.034)):
        m.rod(tick(-2.27,-.013,.034),tick(-2.27,.055,.034),.0018,0xb3231d,'paint',6)
    dial.disc(0,0,.035,.006,.005,0x615c52,'steel',8)
    for s in (-1,1):
        for t in (-1,1):
            dial.disc(.079*s,.078*t,.009,.004,.002,SEAM,'steel',6)


def handle(m,p,block,dx,d,pullman,brake=False):
    """Separate master controller and brake stand, or a single R46 stand."""
    name = 'cab_controller' if pullman else 'cab_brake' if brake else 'cab_power'
    if brake:
        m.rod(p(dx,.811,d),p(dx,.853,d),.080,0x554f46,'steel',16)
        m.rod(p(dx,.849,d),p(dx,.885,d),.071,STAND,'steel',16)
        h = .885
    else:
        width = .254 if pullman else .194
        block(dx,.854,d,width,.098,.179,BLACK,'rubber')
        block(dx,.879,d,width+.002,.023,.182,STAND,'steel')
        block(dx,.911,d,width-.003,.042,.177,0x32332f)
        block(dx-.039,.941,d+.053,.093,.021,.073,STAND,'steel')
        for s in (-1,1):
            m.rod(p(dx+s*(width/2-.017),.862,d+.086),
                  p(dx+s*(width/2-.017),.862,d+.094),.005,SILVER,'steel',6)
        # Key socket at the front of the controller housing.
        m.rod(p(dx-.061,.948,d+.053),p(dx-.061,.955,d+.053),.019,WORN,'steel',10)
        m.rod(p(dx-.061,.955,d+.053),p(dx-.061,.958,d+.053),.010,BLACK,'rubber',10)
        d -= .023
        h = .932
    r = .078 if pullman else .061
    for a,b,ratio,c in ((0,.010,1,WORN),(.010,.017,.94,0xb4ad9e),
                         (.017,.031,.71,STAND),(.031,.043,.52,SILVER)):
        m.rod(p(dx,h+a,d),p(dx,h+b,d),r*ratio,c,'steel',16)
    for i in range(-6,7):
        u,v = dx+r*.84*sin(i*.254),d+r*.84*cos(i*.254)
        m.rod(p(u,h+.017,v),p(u,h+.020,v),.003,BLACK,'paint',5)
    h += .044
    with m.node(name,p(dx,h,d)):
        m.rod(p(dx,h-.004,d),p(dx,h+.021,d),.029,0x63655d,'steel',14)
        if brake:
            # Flat steel brake handle with a small upright grip.
            m.tube([p(dx,h+.014,d),p(dx+.044,h+.019,d+.035),
                    p(dx+.086,h+.027,d+.124)],.014,SILVER,'chrome',8)
            u,v = dx+.086,d+.124
            m.rod(p(u,h+.009,v),p(u,h+.106,v),.022,BLACK,'rubber',12)
            m.rod(p(u,h+.091,v),p(u,h+.108,v),.025,STAND,'rubber',12)
            m.rod(p(u,h+.108,v),p(u,h+.111,v),.013,WORN,'steel',12)
        else:
            # Raked lever and black palm knob. The wide R46 handle sweeps
            # across the combined traction and braking detents.
            u,v = (dx-.019,d+.154) if pullman else (dx-.077,d+.104)
            top = h+(.082 if pullman else .111)
            m.tube([p(dx,h+.003,d),p(dx,h+.024,d+.012),
                    p(u,top,v)],.016,0xaaa393,'steel',8)
            for a,b,r,c in ((-.019,.006,.026,STAND),(.006,.041,.031,BLACK),
                            (.041,.050,.029,STAND),(.05,.054,.019,BLACK)):
                m.rod(p(u,top+a,v),p(u,top+b,v),r,c,'rubber',12)
            m.rod(p(u,top+.054,v),p(u,top+.056,v),.009,0x635f57,'steel',10)


def build(m,f,p,block,w,paint):
    short = f.code.startswith('R62')
    pullman = f.code=='R46'
    left,right = -w/2+.061,w/2-.045
    # A shallow cabinet under the glass, widening into a diagonally
    # returned corner at the brake valve. Leave the knee well clear.
    plan = [(left,.064),(right,.064),(right,.525),(right-.057,.525),
            (right-.244,.350),(left+.016,.350),(left,.334)]
    def cabinet(y0,y1,col,mat='paint'):
        lower,upper = [[p(u,y,v) for u,v in plan] for y in (y0,y1)]
        for j in range(len(plan)):
            m.quad(lower[j-1],upper[j-1],upper[j],lower[j],col,mat)
        # Fan from the inside of the dogleg to avoid spanning its notch.
        for j in (0,1,2,3,6):
            m.tri(upper[4],upper[j],upper[j-1],col,mat)
            m.tri(lower[4],lower[j-1],lower[j],col,mat)
    cabinet(.026,.787,paint)
    cabinet(.787,.797,SEAM,'steel')
    cabinet(.797,.817,IVORY)
    for u in (left+.033,-.043,right-.266):
        block(u,.439,.351,.012,.675,.006,SEAM)
        block(u,.437,.355,.008,.671,.003,0xb9ad93)
        for h in (.143,.727):
            m.rod(p(u,h,.354),p(u,h,.360),.004,WORN,'steel',6)
    for j in range(7):
        block((left-.043)/2,.265+.025*j,.351,-left-.121,.009,.004,INK,'rubber')
    block(-.021,.712,.356,.035,.150,.009,SILVER,'steel')
    block(-.021,.724,.362,.017,.121,.006,BLACK,'rubber')
    block(-.020,.756,.367,.012,.052,.006,WORN)
    pillar(m,p,right,paint,short)
    # The auxiliary display remains available to a player on all three
    # classes. Fit it below the sill on a small inclined bracket.
    at = left+.090
    block(at,.846,.259,.131,.057,.055,STAND)
    def inclined(u,v,d):
        return p(at+u,.875+.8*v+.6*d,.301-.6*v+.8*d)
    panel=Panel(m,inclined)
    panel.plate(0,0,-.006,.158,.102,.025,BLACK,'rubber')
    panel.plate(0,0,.007,.148,.096,.005,0x625e51,'steel')
    panel.readout('cab_screen',0,0,.136,.085,.011)
    for s in (-1,1):
        for t in (-1,1):
            panel.disc(s*.073,t*.044,.010,.0023,.002,SILVER,'steel',6)
    for j,cap in enumerate((0x396557,0xb69c63,0x963925,0x1d2020)):
        u,d = at+(j%2-.5)*.055,.119+.055*(j//2)
        m.rod(p(u,.818,d),p(u,.832,d),.020,EDGE,'chrome',10)
        m.rod(p(u,.832,d),p(u,.841,d),.016,STAND,'rubber',10)
        m.rod(p(u,.841,d),p(u,.847,d),.013,cap,'paint',10)
    if pullman:
        handle(m,p,block,-.043,.250,True)
        # A second, angled gauge above the single controller's right wing.
        def wing(u,v,d):
            return p(.144+u,.885+(v+d)*R,.153+(d-v)*R)
        panel=Panel(m,wing)
        panel.plate(0,0,-.022,.143,.137,.062,paint)
        panel.gauge(0,0,.062,True,.42,True)
    else:
        handle(m,p,block,-.049 if short else -.089,.254,False)
        handle(m,p,block,.139 if short else .150,.303,False,True)
        # Hooded acknowledgement switch in front of the brake stand.
        u = .105 if short else .115
        block(u,.832,.139,.101,.022,.100,SEAM,'steel')
        block(u,.855,.131,.092,.046,.079,paint)
        block(u,.878,.132,.082,.006,.067,IVORY)
        block(u,.882,.132,.061,.002,.029,0xbeb8aa)
        for j in range(3):
            block(u,.884,.124+j*.008,.044,.0015,.002,INK)
    u = .246 if short else .327
    m.rod(p(u,.817,.383),p(u,.843,.383),.025,SILVER,'chrome',10)
    m.rod(p(u,.84,.383),p(u,.854,.383),.020,STAND,'rubber',10)
    m.rod(p(u,.854,.383),p(u,.86,.383),.018,BRIGHT,'steel',10)
