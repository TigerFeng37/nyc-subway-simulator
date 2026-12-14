"""Underframes on the legacy New York A and B Division cars."""
from mesh import rounded

SIDES = (-1,1)
CASE, SOOT, RUST, EDGE = 0x413f3b,0x1b1c1c,0x695448,0x8b8980


def drawgear(m,f,end,p):
    """The joint pivots in the draft pocket. Dimensions above the rail
    follow the R62 and R68 drawings. The casting and hoses are photo fits.
    """
    axis,arm = f.drawbar_height,f.drawbar_length
    short = f.code.startswith('R62')
    # Fixed portion under the sill, with air and electric junction boxes.
    m.box(p(0,f.F-.231,.515),(f.W-.33,.097,.323),0x302f2a)
    m.box(p(0,axis,.577),(.412,.308,.247),CASE)
    m.rod(p(0,axis,.624),p(0,axis,.428),.154,0x242425,'steel',12)
    for s in SIDES:
        m.box(p(s*.567,.728,.443),(.144,.161,.182),RUST)
        m.box(p(s*.562,.720,.346),(.117,.124,.017),SOOT)
        m.box(p(s*.579,.727,.331),(.079,.048,.015),0x5c5b56)
        if f.cab and end<0:
            m.box(p(s*.845,.819,.437),(.236,.142,.209),CASE)
            for i in range(3):
                m.box(p(s*.845,.791+i*.029,.330),(.159,.012,.017),SOOT)
    with m.node('drawgear_front' if end<0 else 'drawgear_rear',p(0,axis,arm)):
        def local(x,y,d):
            return p(x,axis+y,d)
        m.rod(local(0,0,arm),local(0,0,.165),.089,CASE,'steel',10)
        m.rod(local(0,0,.344),local(0,0,.287),.109,RUST,'steel',10)
        if short and not (f.cab and end<0):
            # The five-car IRT conversion replaced intermediate couplers
            # with permanent links. Two looms follow the bar through a bend.
            m.box(local(0,0,.126),(.187,.127,.252),CASE)
            m.box(local(0,.008,.035),(.234,.167,.069),0x514e48)
            for s in SIDES:
                m.tube([local(s*x,y,d) for x,y,d in ((.26,.015,.493),(.29,-.112,.341),
                        (.272,-.178,.192),(.211,-.209,.085),(.211,-.209,0))],
                       .037,SOOT,'steel',8)
            return
        def forging(x,y,w,h,back,front,bevel,paint):
            sections = [[local(a,b,d) for a,b in rounded(x,y,w-2*r,h-2*r,.031-r,3)]
                        for d,r in ((back,0),(front+bevel,0),(front,bevel))]
            for a,b in zip(sections,sections[1:]):
                for i in range(len(a)):
                    m.quad(a[i-1],a[i],b[i],b[i-1],paint)
            for i in range(2,len(sections[-1])):
                m.tri(sections[-1][0],sections[-1][i-1],sections[-1][i],paint)
        # Cast hook and complementary socket, bolted lower contact housing.
        forging(0,0,.430,.249,.302,.046,.018,CASE)
        forging(0,0,.405,.229,.052,.023,.013,0x635f58)
        forging(.099,0,.163,.164,.052,.017,.014,SOOT)
        forging(-.093,.003,.147,.167,.079,.006,.023,0x8c8070)
        m.rod(local(-.094,0,.009),local(-.094,0,0),.031,SOOT,'steel',10)
        m.box(local(0,0,.013),(.029,.151,.026),0x89817a)
        m.box(local(0,-.163,.169),(.364,.084,.209),SOOT)
        forging(0,-.245,.376,.155,.273,.052,.017,0x44423d)
        m.box(local(0,-.244,.050),(.299,.106,.009),SOOT)
        # IRT contact covers have a conspicuous red circular marker.
        if short:
            m.rod(local(0,-.244,.052),local(0,-.244,.043),.054,0xc83b23,'steel',16)
        else:
            for i in range(9):
                x = (i-4)*.029
                m.box(local(x,-.244,.044),(.017,.081,.008),0x716b5e)
                for y in (-.263,-.228):
                    m.box(local(x,y,.038),(.011,.011,.005),0xbb9a61)
        for s in SIDES:
            for y in (-.283,-.207):
                m.rod(local(s*.160,y,.054),local(s*.160,y,.039),.012,EDGE,'steel',6)
            m.rod(local(s*.154,0,.170),local(s*.236,0,.170),.052,0x827c70,'steel',8)
            m.tube([local(s*x,y,d) for x,y,d in ((.168,-.253,.183),(.223,-.259,.182),
                    (.329,-.261,.205),(.410,-.232,.228),(.462,-.167,.257),
                    (.511,-.076,.334),(.551,-.042,.423))],.042,SOOT,'steel',8)
            for x,y,d in ((.262,-.260,.191),(.302,-.260,.200)):
                m.rod(local(s*x,y,d),local(s*(x+.016),y,d+.004),.047,RUST,'steel',8,False)


def bank(m,f,s,x,y,extent):
    """Asymmetric DC resistor banks and auxiliary boxes. The broad open
    rack on the 3 is a different casting from the paired banks on the N.
    """
    short = f.code.startswith('R62')
    pullman = f.code=='R46'
    lengths = ((1.30,1.80,.98,1.27) if short else
               (1.38,1.03,1.89,1.82,1.17,1.16,1.42,1.04) if pullman else
               (1.57,1.15,1.55,1.45,1.19,1.16,1.46,1.24))
    step = (2*extent-2.0)/sum(lengths)
    start = -extent
    for i,span in enumerate(lengths):
        width = span*step-.074
        z = s*(start+span*step/2)
        start += span*step
        grid = i in ((1,) if short else (2,3) if pullman else (1,4))
        h = .392 if grid else (.463,.339,.466,.422)[(i+int(s>0))%4]
        cy = y-.071-h/2
        depth = x+(0 if grid else (-.13,.018,-.06,-.023)[i%4])
        def at(d,u,v):
            return s*(depth+d),cy+v,z+s*u
        def label(d,u,v,w,h,color):
            m.quad(*[at(d,u+a*w/2,v+b*h/2) for a,b in
                     ((-1,-1),(-1,1),(1,1),(1,-1))],color)
        case = SOOT if grid else (0x655246,0x514e49,0x454449,0x373635)[i%4]
        m.box(at(-.36,0,0),(.667,h,width),case)
        for t in SIDES:
            m.box(at(-.062,0,t*(h/2-.011)),(.236,.021,width+.020),0x373531)
            m.box(at(-.024,t*(width/2-.011),0),(.055,h,.022),RUST)
        if grid:
            count = 3 if short else 4
            gap = width/count
            for j in range(count):
                center = gap*(j-(count-1)/2)
                m.box(at(-.004,center-gap/2+.016,0),(.083,h,.025),RUST)
                for row in SIDES:
                    v = .088*row
                    label(-.022,center,v,gap-.051,.033,0x896f5c)
                    for k in (-1,0,1):
                        u = center+k*gap/4
                        # Porcelain insulator caps. Keep the gap between
                        # rows visible in profile, even when in shadow.
                        size = .062 if short else .056
                        color = 0x877567 if short else 0xc2bca9
                        m.box(at(.002,u,v),(.077,.061,size),color)
                        label(.041,u,v,.024,.025,0x302e2d)
                        if short:
                            m.box(at(.032,u,v+.022),(.046,.079,.012),EDGE)
            for k in range(5):
                label(.013,(k-2)*width/5,h/2-.023,.043,.014,0xcfbf9f)
        else:
            label(-.025,0,0,width-.066,h-.054,0x2b2b28)
            label(-.021,0,0,width-.081,h-.069,case)
            for t in SIDES:
                u=t*(width/2-.089)
                m.box(at(-.002,u,.038),(.041,.086,.027),EDGE)
                m.box(at(.002,u,-h/2+.037),(.047,.043,.083),RUST)
            label(-.018,.13*width,.067,.119,.062,0xc2beb0)
            label(-.017,.13*width,.076,.102,.018,0xba543c)
            label(-.017,.13*width,.052,.094,.008,0x46433f)
            if i%2==0:
                for row in range(6):
                    label(-.016,-.20*width,.060-.032*row,width*.29,.014,SOOT)
            else:
                m.box(at(-.011,0,-.045),(.047,.038,.206),SOOT)
                label(.014,0,-.044,.166,.014,EDGE)
