"""Operator desks for the first two generations of New Technology cars.

Dimensions are photo fits. The A Division has a projecting key desk. On
the B Division the keys flank the displays and the master controller
has its own pedestal under the sash. All dimensions local to the cab.
"""
from math import cos, sin
from cab import Panel, DARK, SILVER, EDGE, TRIM
from walls import IRT

BLACK, CASE, ENAMEL = 0x111619, 0x22282a, 0xe0ded5
GREEN, RED, AMBER, LEMON = 0x1eb664, 0xd02924, 0xffab22, 0xffdf34


def legend(panel, cell, x, y, z, w, h):
    """One batch for all the silkscreen, including horizontal switch plates."""
    panel.m.card('ntt_cab_labels',[panel.p(x+i*w/2,y+j*h/2,z)
                 for i,j in ((-1,-1),(1,-1),(1,1),(-1,1))],cell,(4,8),color=BLACK)


def screw(panel,u,v,d):
    panel.disc(u,v,d,.004,.002,SILVER,'chrome',6)


def button(panel,u,v,c=BLACK,d=.005,r=.016):
    panel.disc(u,v,d,r+.003,.007,0x363835,'steel',10)
    panel.disc(u,v,d+.007,r,.012,c,'rubber' if c==BLACK else 'paint',12)


def socket(panel,u,v,d=.005):
    panel.plate(u,v,d+.003,.066,.063,.006,0x706c61,'steel')
    panel.disc(u,v,d+.006,.028,.017,0xaaa492,'steel',16)
    for h,k in ((-.011,.009),(.011,.009),(0,-.009)):
        panel.disc(u+h,v+k,d+.023,.0045,.0015,BLACK,'rubber',7)
    panel.plate(u,v-.015,d+.024,.006,.011,.002,DARK)


def rotary(panel,u,v,d=.005,large=False):
    k=1.18 if large else 1
    panel.disc(u,v,d,.026*k,.005,SILVER,'chrome',12)
    panel.disc(u,v,d+.005,.022*k,.018,BLACK,'rubber',12)
    panel.plate(u,v,d+.026,.011*k,.049*k,.014,CASE)
    panel.plate(u,v+.013*k,d+.034,.003,.017,.002,EDGE)


def displays(m,face,irt):
    bank=Panel(m,face)
    # The header bridges two separate smoked bezels. The ventilated tray
    # under the B Division monitors slopes more steeply than the screens.
    w=.657 if irt else .702
    h=.362 if irt else .356
    bank.plate(0,h/2,-.051,w,h,.105,BLACK)
    bank.plate(0,h/2,.002,w-.007,h-.006,.007,CASE)
    bank.plate(0,h-.002,-.014,w+.011,.014,.089,BLACK,'rubber')
    pitch=(w-.026)/2
    for col,name in ((-1,'cab_systems'),(1,'cab_screen')):
        u,v=col*pitch/2,.153
        bank.plate(u,v,.007,pitch-.010,.280,.006,BLACK,'rubber')
        bank.plate(u,v,.010,pitch-.024,.254,.005,0x383c3e)
        bank.plate(u,v,.012,pitch-.034,.245,.004,0x162123)
        bank.readout(name,u,v+.009,pitch-.042,.211,.015)
        for i in range(3):
            bank.plate(u-.038+i*.038,.040,.015,.028,.016,.004,0x49545c)
            bank.plate(u-.038+i*.038,.040,.0175,.011,.002,.002,EDGE)
        bank.disc(u+pitch/2-.046,.038,.014,.0035,.003,GREEN,'paint',7)
        for t in (-1,1):
            screw(bank,col*(w/2-.008),h/2+t*(h/2-.012),.006)
    legend(bank,0,0,.323,.006,.122,.048)
    for s in (-1,1):
        screw(bank,s*.055,.323,.0065)
    if not irt:
        legend(bank,1,-.192,.322,.006,.172,.036)
        legend(bank,2,.192,.322,.006,.143,.038)


def pedestal(m,p,block,w,irt):
    # Separate side returns and a recessed toe heater sit underneath the
    # sloped knee panel. Keep the lighter kick panels visible through glass.
    base=w-(.149 if irt else .195)
    dx=-(w-base)/2
    block(0,.351,.128,w,.697,.242,ENAMEL)
    block(dx,.321,.250,base-.019,.568,.012,0x878985)
    block(dx,.321,.259,base-.027,.558,.010,0xd1d0c8)
    for i in range(7):
        block(dx,.252+.015*i,.266,base*.58,.007,.004,TRIM,'rubber')
    for s in (-1,1):
        u=dx+s*(base/2-.030)
        block(u,.360,.276,.055,.691,.067,ENAMEL)
        for v in (.114,.504):
            m.rod(p(u,v,.309),p(u,v,.313),.006,SILVER,'chrome',6)
    block(dx,.592,.305,base-.021,.145,.142,0xd4d4cb)
    block(dx,.570,.379,base-.052,.076,.011,TRIM)
    block(dx,.570,.385,base-.066,.063,.008,0x888e8b)
    for i in range(4):
        block(dx-.154,.553+i*.012,.391,.188,.005,.003,0x404345)


def post(m,f,p,x,w,irt):
    # Retrofit speed box / pillar radio. The number is the same decal used
    # outside, so reversed driving cars show their own unit number.
    ux=.478-x
    # Keep the shoe above the upper lip of the desk. On the IRT the
    # monitor rake is shallower, so its post must sit farther forward.
    setback=.122 if irt else .171
    corner=Panel(m,lambda u,v,d:p(ux+u,v,setback+d))
    v=1.243 if irt else 1.232
    bottom=1.154 if irt else 1.083
    corner.plate(0,(1.818+bottom)/2,-.048,.156,1.818-bottom,.095,ENAMEL)
    corner.plate(0,(1.818+bottom)/2,-.096,.157,1.818-bottom,.004,TRIM)
    corner.plate(0,v,.001,.151,.128,.009,SILVER,'steel')
    corner.plate(0,v,.007,.097,.067,.005,0x2c2722)
    corner.readout('cab_speed',0,v,.085,.051,.0105)
    legend(corner,3,0,v-.046,.006,.117,.018)
    for i in (-1,1):
        for j in (-1,1):
            screw(corner,i*.065,v+j*.050,.006)
    if f.code=='R179':
        corner.plate(0,1.395,.004,.149,.158,.008,BLACK)
        corner.gauge(0,1.401,.069,True,.735,True)
        legend(corner,25,0,1.336,.030,.111,.019)
    number=1.756 if f.code=='R179' else 1.362
    corner.plate(0,number,.001,.144,.051,.007,SILVER,'steel')
    m.card('rider_notices',[corner.p(.068*u,number+.0227*j,.006)
           for u,j in ((-1,-1),(1,-1),(1,1),(-1,1))],2,(1,4),color=BLACK)
    radio=1.607 if f.code=='R179' else 1.548
    corner.plate(0,radio,.002,.142,.242,.011,BLACK)
    corner.plate(0,radio+.036,.009,.103,.031,.005,0x31545e)
    for j in range(12):
        corner.plate((j%3-1)*.030,radio-.085+j//3*.027,.010,.024,.022,.006,0x384045)
        corner.plate((j%3-1)*.030,radio-.085+j//3*.027,.014,.005,.008,.002,SILVER)
    for i in range(5):
        corner.disc((i-2)*.017,radio+.083,.008,.004,.002,GREEN if i<3 else TRIM,'paint',7)
    # The auxiliary switch box returns along the side windscreen pillar.
    # Its face is angled inwards so the outboard corner clears the sash.
    u0=w/2-.098
    def side(u,v,d):
        return p(u0+.929*u-.370*d,1.399+v,.247+.370*u+.929*d)
    aux=Panel(m,side)
    aux.plate(0,0,-.039,.163,.413,.085,ENAMEL)
    aux.plate(0,0,-.082,.164,.414,.004,TRIM)
    aux.plate(.006,.254,-.045,.127,.096,.079,ENAMEL)
    aux.plate(0,.069,.003,.142,.203,.004,0xbcbcb5)
    for j in range(9):
        button(aux,(j%3-1)*.042,.005+(j//3)*.067,RED if j in (6,7) else BLACK,r=.013)
    socket(aux,.024,-.125,.004)
    button(aux,-.045,-.125,RED,r=.013)
    legend(aux,26,0,-.053,.005,.128,.018)
    for s in (-1,1):
        screw(aux,s*.067,-.183,.004)


def irt_desk(m,p,block,w):
    def face(u,v,d):
        return p(u-.054,.817+.964*v+.266*d,.219-.266*v+.964*d)
    displays(m,face,True)
    # Two separate plates. The left bank has the pair of keyed sockets
    # in the centre, the narrower bank holds the mode and direction keys.
    block(-.067,.702,.262,w-.138,.120,.404,BLACK)
    def top(u,v,d):
        return p(u,.8055+.967*d+.255*v,.357+.255*d-.967*v)
    panel=Panel(m,top)
    panel.plate(-.069,0,-.052,w-.139,.293,.104,BLACK)
    panel.plate(-.206,0,.001,.376,.284,.008,CASE)
    panel.plate(.121,0,.001,.267,.284,.008,CASE)
    for i,c in enumerate((BLACK,LEMON,GREEN,RED,GREEN)):
        u=-.349+i*.072
        button(panel,u,.099,c,r=.033 if c==LEMON else .016)
        legend(panel,4+i,u,.059,.006,.066,.016)
    for i in range(3):
        button(panel,-.355,.033-i*.067)
        legend(panel,9+i,-.355,.005-i*.067,.006,.069,.012)
    for u in (-.214,-.076):
        socket(panel,u,.004)
        legend(panel,12 if u<-.1 else 13,u,-.045,.006,.092,.015)
    for u in (-.286,-.145):
        rotary(panel,u,.008)
        button(panel,u,-.095)
    button(panel,-.076,-.095,GREEN)
    for u,c in ((.035,AMBER),(.096,BLACK),(.157,BLACK),(.214,GREEN)):
        button(panel,u,-.092,c)
    for u in (.063,.179):
        rotary(panel,u,.091)
    button(panel,.214,.008,AMBER)
    button(panel,.151,-.006)
    panel.disc(.063,-.013,.005,.043,.010,0x086c49,'chrome',14)
    panel.disc(.063,-.013,.015,.030,.030,0x088d58,'paint',12)
    legend(panel,24,.063,-.013,.046,.047,.027)
    legend(panel,23,.124,-.124,.006,.224,.014)
    for u in (-.382,-.032,.001,.242):
        for v in (-.129,.129):
            screw(panel,u,v,.006)


def b_desk(m,p,block):
    block(0,.715,.208,.944,.154,.322,ENAMEL)
    a,b=cos(.407),sin(.407)
    def face(u,v,d):
        return p(u,.793+a*v+b*d,.369-b*v+a*d)
    displays(m,face,False)
    bank=Panel(m,face)
    for s in (-1,1):
        u=s*.412
        bank.plate(u,.134,-.049,.119,.444,.104,BLACK)
        bank.plate(u,.134,.002,.110,.434,.006,CASE)
        for i in (-1,1):
            for j in (-1,1):
                screw(bank,u+i*.045,.134+j*.206,.006)
    # Flanking banks on the raked moulding, plus a short lower shelf.
    for j,c in enumerate((RED,GREEN,BLACK,BLACK,BLACK,BLACK,BLACK,BLACK)):
        u=-.441+(j%2)*.050
        v=.308-(j//2)*.060
        if j not in (5,7):
            button(bank,u,v,c,r=.014)
        if j<4:
            legend(bank,6+j,u,v-.026,.006,.046,.014)
    socket(bank,-.390,.171)
    button(bank,-.395,.083,LEMON,r=.030)
    legend(bank,5,-.397,.034,.006,.071,.017)
    socket(bank,-.397,-.036)
    for i in range(2):
        button(bank,-.448,.059-i*.079,r=.012)
    rotary(bank,.412,.286,large=True)
    legend(bank,14,.412,.333,.006,.089,.014)
    for i,c in enumerate((BLACK,AMBER,BLACK,BLACK,BLACK,BLACK)):
        u=.388+(i%2)*.048
        v=.202-(i//2)*.077
        if i<2:
            button(bank,u,v,c)
        else:
            rotary(bank,u,v)
        legend(bank,15+i,u,v-.034,.006,.047,.013)
    legend(bank,21,.412,-.029,.006,.099,.020)
    def tray(u,v,d):
        return p(u,.756+.677*v+.736*d,.405-.736*v+.677*d)
    lower=Panel(m,tray)
    lower.plate(0,0,-.019,.701,.107,.047,BLACK)
    lower.plate(0,0,.002,.695,.099,.006,CASE)
    for s in (-1,1):
        button(lower,s*.296,0,GREEN,r=.018)
        legend(lower,22,s*.296,-.034,.006,.083,.016)
    for i,c in enumerate((BLACK,BLACK,BLACK,AMBER,BLACK,GREEN,BLACK)):
        u=(i-3)*.061
        if i in (1,4,6):
            rotary(lower,u,.006)
        else:
            button(lower,u,.006,c)
    legend(lower,23,0,-.034,.006,.428,.015)
    for u in (-.335,-.224,.224,.335):
        screw(lower,u,-.037,.006)


def controller(m,p,block,w,irt):
    # The curved gate and jamb are stationary. Rock only the handle so
    # the boot stays in its slot at every notch, including emergency.
    x=w/2-(.083 if irt else .104)
    h=.811 if irt else .794
    d=.379 if irt else .532
    b=.134 if irt else .177
    if not irt:
        block(x,.428,d,b+.012,.591,.246,ENAMEL)
        block(x,.287,d+.123,b-.022,.166,.006,0xa7a59b)
        for i in range(5):
            block(x,.246+i*.018,d+.127,b-.055,.007,.004,TRIM)
    block(x,h-.098,d,b,.217,.245,BLACK)
    block(x,h+.011,d,b-.005,.009,.240,CASE)
    m.rod(p(x-.047,h+.002,d),p(x+.047,h+.002,d),.081,BLACK,'rubber',20)
    for s in (-1,1):
        u=x+s*(b/2-.012)
        for t in (-1,1):
            m.rod(p(u,h+.015,d+.105*t),p(u,h+.019,d+.105*t),.005,EDGE,'chrome',6)
        m.rod(p(x+s*.047,h+.002,d),p(x+s*.051,h+.002,d),.072,TRIM,'steel',18)
    for j in range(-4,5):
        a=j*.132
        block(x-.029,h+.003+.081*cos(a),d+.081*sin(a),.017 if not j else .010,.002,.003,EDGE)
    pivot=p(x+.012,h+.033,d)
    with m.node('cab_controller',pivot):
        m.rod(pivot,p(x+.012,h+.140,d+.017),.013,SILVER,'steel',12)
        m.rod(p(x+.012,h+.140,d+.017),p(x-.022,h+.148,d+.017),.014,SILVER,'steel',10)
        m.rod(p(x-.022,h+.148,d+.017),p(x-.064,h+.148,d+.017),.017,
              SILVER if irt else BLACK,'chrome' if irt else 'rubber',12)
        m.rod(p(x-.064,h+.148,d+.017),p(x-.069,h+.148,d+.017),.014,EDGE,'steel',10)


def build(m,f,p,block,w,x):
    irt=f.code in IRT
    pedestal(m,p,block,w,irt)
    if irt:
        irt_desk(m,p,block,w)
    else:
        b_desk(m,p,block)
    post(m,f,p,x,w,irt)
    controller(m,p,block,w,irt)
