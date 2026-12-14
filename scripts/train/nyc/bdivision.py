"""R143, R160 series and R179 stainless shells in the local rail frame.

The NYCT car sheets define the loading envelope and the placement of the
roof bays. The section between those datums, recessed lamp cups, cab glass
and mask are fitted to the photographs listed in BDIVISION.md.
"""
from math import cos, sin, pi
from bdivision_roof import roof
from ceiling import lining, displays
from ends import CabEnd, End, ALLOY, EDGE, DULL, INK, TRIM, SIDES
from r160_end import IntermediateEnd
from walls import door_height, gutter, patch, stud, transit_lettering


def bodyside(m,f):
    """Formed door returns, spot-weld strips and turned-under sill."""
    wide = f.code == 'R179'
    dh = door_height(f)
    jamb,base = (.094,.143) if wide else (.069,.124)
    skin = {'R160B':0xC5C9CA,'R179':0xCFD1D1}.get(f.code,0xB7BCBD)
    for s in SIDES:
        x = s*(f.x-.001)
        doors = f.door_centres(s)
        # The end mouldings land on the outside of the body section.
        # Return each one onto the thinner side sheet across a dark seal.
        for direction in SIDES:
            def seam(depth,back,y):
                return s*(f.x-depth),y,direction*(f.end-back)
            last=None
            for depth,back,color in ((0,0,skin),(.002,.006,skin),(.011,.011,EDGE),
                                     (.011,.018,TRIM),(.014,.024,DULL)):
                line=[seam(depth,back,y) for y in (f.F-.18,gutter(f))]
                if last:
                    m.quad(*last,*reversed(line),color,'rubber' if color==TRIM else 'steel')
                last=line
        # Pressed stainless pocket trims flare into the running sill. Keep
        # the full 50-inch clear opening, even at the toe of the jamb.
        for z in doors:
            for direction in SIDES:
                edge = z+direction*f.D/2
                def toe(u,y,depth):
                    return s*(f.x-depth), f.F+y, edge+direction*u
                profile = ((.007,-.178),(base,-.178),(base,-.104),
                           (jamb,.065),(jamb,dh+.008),(.007,dh+.008))
                for k in range(2,len(profile)):
                    m.tri(*(toe(*profile[i],.002) for i in (0,k-1,k)),skin)
                for a,b in zip(profile,profile[1:]):
                    m.quad(toe(*a,.002),toe(*b,.002),toe(*b,.014),toe(*a,.014),0x818889)
                for j in range(13):
                    stud(m,x,f.F+.093+.144*j,edge+direction*(jamb-.024),s,.0045,0x888D90,4)
                if wide:
                    # Rolled return along the outer lip of the R179 pressing.
                    for a,b in zip(profile[1:4],profile[2:5]):
                        m.quad(toe(*a,.001),toe(*b,.001),toe(b[0]-.009,b[1],.002),
                               toe(a[0]-.009,a[1],.002),0xD9DCDD)
            # Thin recessed channel below the header extrusion.
            patch(m,x,f.F+dh+.013,z,s,f.D+2*jamb,.012,0x545B60,'rubber')
            patch(m,x,f.F+dh+.024,z,s,f.D+2*jamb,.009,0xDBDDDC,'steel')
            if wide:
                patch(m,x,f.F+dh+.045,z,s,f.D+2*jamb,.03,skin,'steel')
        a = -f.end
        for i,b in enumerate([z-f.D/2 for z in doors]+[f.end]):
            y = f.F-.18
            # Fold the extrusion under the floor above the truck frames.
            for u,v in (((.002,.018),(.002,-.008)),((.002,-.008),(.038,-.035)),
                        ((.038,-.035),(.128,-.035))):
                def p(t,z):
                    return s*(f.x-t[0]),y+t[1],z
                m.quad(p(u,a),p(u,b),p(v,b),p(v,a),0x899092)
            for j in range(1,int((b-a)/.083)):
                stud(m,s*(f.x-.012),f.F+.019,a+j*.083,s,.005,0x878E91,4)
            if i in (0,len(doors)):
                mark = b-.32 if i==0 else a+.32
                patch(m,x,f.F-.119,mark,s,.471,.053,0xDADBD2)
                patch(m,s*f.x,f.F-.109,mark,s,.274,.019,0x96332D)
            a = b+f.D


def ceiling(m,f):
    roof(m,f)
    bodyside(m,f)
    lining(m,f)
    displays(m,f)


class Blind(IntermediateEnd,End):
    """Swept intermediate end for an A or B car, with or without a cab."""


class Cab(CabEnd):
    """Artwork, fittings and pilot for the formed B-division cab shell."""
    def __init__(self,m,f,direction):
        super().__init__(m,f,direction)
        self.r143 = f.code == 'R143'
        self.r179 = f.code == 'R179'

    def roundel(self,x,y,radius):
        # White NYCT transfer on the black access cover, distinct from
        # the blue disc in the upper left of the transfer itself.
        # The mark sits only a couple of millimetres off the hatch.
        # Vertical strips sample all 48 stations of the round edge.
        last = None
        for k in range(25):
            u = x-radius*cos(k*pi/24)
            v = radius*sin(k*pi/24)
            row = [self.p(u,y+s*v,self.d+.002) for s in SIDES]
            if last:
                self.m.quad(*last,*reversed(row),0xFFFEF7,'paint')
            last = row
        scale = radius/.220
        # The UV insert spans a chord through the bowed mounting face.
        # Lift its four corners enough to clear the centre of the curve.
        self.m.card('mta_roundel',[self.p(x+(.062-u*.084)*scale,y+(.085+v*.084)*scale,
                                          self.d+.005)
                                   for u,v in ((-1,-1),(1,-1),(1,1),(-1,1))],
                    color=0x0055AA)
        # Follow the casting across the full wordmark. A single long chord
        # cuts through the white transfer near the centre of the label.
        transit_lettering(self.m,lambda u,v:self.p(x-scale*u,y+scale*v,self.d+.004),segments=4)

    def box(self,x,y,d,w,h,t,color,mat='steel'):
        # The brackets and clips sit tangent to the rolled face. Split
        # only the attachments crossing the storm-door jamb.
        a,b = x-w/2,x+w/2
        edges = [a]+[u for u in (-self.jamb,self.jamb) if a<u<b]+[b]
        for l,r in zip(edges,edges[1:]):
            if r-l < 1e-8:
                continue
            v = [self.p(u,y+dy,d+dd) for u in (l,r) for dy in (-h/2,h/2) for dd in (t/2,-t/2)]
            for i,j,k,q in ((0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)):
                self.m.quad(v[i],v[j],v[k],v[q],color,mat)

    def underframe(self):
        # Keep the sill-mounted pilot clear of the moving coupler and
        # trainline loops modelled separately in equipment.coupler.
        bottom = -.642 if self.r179 else -.581
        center = .892 if self.r179 else .846
        half = .154 if self.r179 else .142
        for x in (center-half,center+half):
            self.box(x,(bottom-.182)/2,.026,.021,-.138-bottom,.086,0x505354)
            self.box(x,-.212,.029,.065,.061,.087,DULL)
            self.bolt(x,-.21,.075,.012,EDGE)
        for y in ((bottom-.15)/2,bottom):
            self.box(center,y,.031,2*half+.035,.029,.129,DULL)
            self.box(center,y-.006,.095,2*half,.017,.009,0x5F6465)
            for i in range(-5,6):
                # Raised non-slip bars. Only the two faces above the
                # punched steel tread are exposed.
                u = center+i*.024
                for a,b in ((-.005,0),(0,.005)):
                    def point(t,z):
                        return self.p(u+t,y+.020-abs(t),z)
                    self.m.quad(point(a,-.019),point(a,.083),point(b,.083),point(b,-.019),EDGE)
        # Offset jumper heads, cable boots and ferrules. The paths are
        # approximate routings visible on the particular cars pictured.
        rack = {'R143':-.91,'R160B':-.894,'R179':-.841}.get(self.f.code,-.859)
        self.box(rack,-.27,.012,.446,.152,.128,0x323536)
        self.box(rack,-.209,.071,.453,.015,.057,DULL)
        for s in SIDES:
            self.bolt(rack+s*.208,-.251,.079,.012,DULL)
            self.box(s*1.183,-.222,-.04,.124,.112,.165,0x4A4D50)
            self.tube([(s*1.168,-.199,.041),(s*1.168,-.287,.053),
                       (s*1.11,-.341,.02),(s*1.11,-.309,-.109)],.018,TRIM,'rubber',6)
        for i in range(4):
            x = rack+(i-1.5)*.096
            self.box(x,-.271,.081,.077,.084,.037,0x555B5C)
            self.box(x,-.259,.105,.064,.031,.015,ALLOY)
            self.box(x,-.301,.095,.044,.056,.045,TRIM,'rubber')
            self.box(x,-.321,.098,.051,.017,.048,0x898B87)
            end = x-(.084 if self.r179 else .051)
            self.tube([(x,-.322,.092),(x,-.384,.085),(end,-.46,.036),
                       (end,-.49,-.029),(end,-.43,-.133)],.017,INK,'rubber',7)


def ends(m,f):
    # Build driving ends after forming, so the rigid components of the
    # casting have their own independent sweeps and mounting planes.
    for direction in ((1,) if f.cab else SIDES):
        Blind(m,f,direction).build()
