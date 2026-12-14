"""Platform and passenger fittings shared by the 60-foot NTT cars."""
from mesh import rounded
from walls import stud, patch, EDGE, INOX, SEAL, BLACK

SIDES = (-1,1)


def pilot(m,f,s,z):
    """Fore-and-aft lenses in a single cast, longitudinal pilot case."""
    x=f.x-.014
    y=f.F+(1.858 if f.new else 1.73)
    side='L' if s<0 else 'R'
    patch(m,s*(x+.002),y,z,s,.070,.146,0x424549,'rubber')
    m.box((s*(x+.005),y,z),(.005,.141,.067),INOX)
    m.box((s*(x+.020),y,z),(.032,.057,.084),0xA3AAA9)
    for a in SIDES:
        stud(m,s*(x+.008),y+a*.057,z,s,.0055,SEAL)
    def ends(d):
        return [(s*(x+.038),y,z+a*d) for a in SIDES]
    m.rod(*ends(.047),.031,0xC4C7C5,'steel',12)
    for a in SIDES:
        def point(t):
            return s*(x+.038),y,z+a*t
        m.rod(point(.045),point(.050),.028,0x6C7276,'chrome',10)
        m.rod(point(.050),point(.051),.022,BLACK,'rubber',10)
        with m.node('pilot_'+side):
            m.rod(point(.051),point(.057),.018,0x701F1A,'paint',10)


def key_box(m,f,s,z):
    """Shallow stainless cover below the local indication lamp."""
    x=f.x-.014
    y=f.F+1.459
    m.box((s*(x+.008),y,z),(.017,.136,.168),0x484B4B)
    m.box((s*(x+.020),y,z),(.008,.131,.164),INOX)
    m.box((s*(x+.026),y,z),(.006,.123,.151),0xC0C1BA)
    if f.new:
        m.box((s*(x+.017),y+.067,z),(.031,.006,.173),EDGE)
    for a in SIDES:
        stud(m,s*(x+.030),y+.044,z+a*.056,s,.004)
    patch(m,s*(x+.031),y-.056,z,s,.084,.004,0x767779,'steel')


def end_tags(m,f,s,first):
    """Skirt end number and header expansion joint on the 211."""
    sign=-1 if first else 1
    z=sign*(f.end-.146)
    x=s*(f.x-.011)
    y=f.F-.052
    m.card('ntt_placards',[(x,y+v*.044,z-s*u*.043)
            for u,v in ((-1,-1),(1,-1),(1,1),(-1,1))],3 if first else 4,(3,2),color=BLACK)
    for dy,c in ((0,0x8C8C89),(.004,0xD2D1D0)):
        patch(m,x,f.F+1.995+dy,sign*(f.end-.42),s,.783,.004,c,'steel')


def edge_lights(m,f,s,side):
    """Six recessed windows in each door reveal, behind the moving leaf.

    A small bevel faces the platform, so the lights become visible through
    the open doorway. The outermost face is 75 mm in from the sill edge.
    """
    with m.node('indicator_edge_'+side):
        for z in f.door_centres(s):
            for a in SIDES:
                edge=z+a*f.D/2
                for i in range(6):
                    y=f.F+.828+i*.205
                    def p(d,u,v):
                        return s*(f.x-d),y+v,edge+a*u
                    for dx0,u0,dx1,u1 in ((.075,.001,.084,-.008),(.084,-.008,.100,-.008)):
                        pts=(p(dx0,u0,-.086),p(dx1,u1,-.086),p(dx1,u1,.086),p(dx0,u0,.086))
                        m.quad(*(pts if s==a else reversed(pts)),0x46754E,'paint')


def call_station(m,f,s,z,surface):
    """Flush black oval plate, microphone grille and inset call button."""
    x,y=surface,f.F+1.281
    def p(d,v=0,u=0):
        return s*(x-d),y+v,z+s*u
    def ring(d,w,h):
        return [p(d,v,u) for u,v in rounded(0,0,w,h,w/2-.001,5)]
    outer=ring(0,.168,.364)
    for d,w,h,c in ((.005,.165,.36,0x818486),(.009,.161,.354,0x202126)):
        row=ring(d,w,h)
        for i in range(len(row)):
            m.quad(outer[i-1],outer[i],row[i],row[i-1],c,'steel')
        outer=row
    for i in range(2,len(outer)):
        m.tri(outer[0],outer[i-1],outer[i],0x151618,'paint')
    for j in range(6):
        patch(m,*p(.010,.101-j*.009),-s,.072,.003,0x414346)
    for u in (-.057,.057):
        for v in (-.112,.112):
            stud(m,*p(.010,v,u),-s,.004,0x8E8F89)
    m.card('rider_notices',[p(.011,.014+.023*v,.069*u)
                            for u,v in ((-1,-1),(1,-1),(1,1),(-1,1))],0,(1,4),color=0x182025)
    for d,r,c in ((.013,.037,0x323436),(.014,.029,0x0A1014),(.018,.021,0xA52820)):
        m.rod(p(d-.004,-.057),p(d,-.057),r,c,'steel',12)
    stud(m,*p(.011,-.136),-s,.0055,0x91A67C)
