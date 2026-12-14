"""Passenger side of the R46 and R68/A end walls. See INTERIOR-SMEE.md."""

SIDES = (-1,1)
INOX, SATIN, EDGE, BLACK = 0xbdbdb6, 0x929593, 0xd5d6d1, 0x161917
RED = 0xb52822
PRINT = 21*.0254


class Wall:
    """Local right, up and distance towards a passenger facing this wall."""

    def __init__(self,m,f,sign,z):
        self.m,self.f,self.sign,self.z = m,f,sign,z
        self.pullman = f.code=='R46'

    def p(self,u,y,d):
        return -self.sign*u,self.f.F+y,self.z-self.sign*d

    def box(self,u,y,d,w,h,t,c=INOX,mat='steel'):
        self.m.box(self.p(u,y,d),(w,h,t),c,mat)

    def rect(self,u,y,d,w,h):
        return [self.p(u+a*w/2,y+b*h/2,d) for a,b in ((-1,-1),(1,-1),(1,1),(-1,1))]

    def sheet(self,u,y,d,w,h,c,mat='steel'):
        self.m.quad(*self.rect(u,y,d,w,h),c,mat)

    def stud(self,u,y,d,r=.006):
        self.m.rod(self.p(u,y,d),self.p(u,y,d+.003),r,SATIN,'steel',6)

    def number(self,u,y,d):
        self.sheet(u,y,d,.229,.085,EDGE)
        self.m.card('rider_notices',self.rect(u,y,d+.001,.222,.074),2,(1,4),color=BLACK)
        # A second, much smaller digit marks the No. 1 or No. 2 end.
        u,y = u-.080,y-.084
        self.sheet(u,y,d,.047,.047,BLACK,'paint')
        if self.sign<0:
            self.sheet(u,y,d+.001,.007,.034,EDGE,'paint')
            self.sheet(u-.004,y+.011,d+.001,.007,.006,EDGE,'paint')
        else:
            for j in (-1,0,1):
                self.sheet(u,y+.014*j,d+.001,.023,.006,EDGE,'paint')
            for j in SIDES:
                self.sheet(u+.009*j,y+.007*j,d+.001,.005,.008,EDGE,'paint')

    def campaign(self,u,y,d,tile):
        """A narrow metal clip at either edge of the 21 by 22 inch stock."""
        self.box(u,y,d+.002,PRINT+.029,PRINT+.061,.008,SATIN)
        self.sheet(u,y,d+.007,PRINT+.017,PRINT+.046,BLACK,'rubber')
        self.sheet(u,y,d+.008,PRINT+.004,PRINT+.028,0xfff6e8,'paint')
        corners = self.rect(u,y,d+.009,PRINT,PRINT)
        if tile is None:
            self.m.card('rider_guide',corners)
        else:
            self.m.card('ad_poster',corners,tile,(2,2))
        for s in SIDES:
            self.box(u,y+s*(PRINT/2+.017),d+.010,PRINT+.030,.016,.008,EDGE)
            self.stud(u+s*.222,y+PRINT/2+.017,d+.014)

    def cover(self,side,tile,cab=False):
        # The edge of the Pullman laminate rises behind the top of the
        # hinged panel. Metal clips and hinges remain clear of its mitres.
        w = self.f.inner-.418
        u = side*(.403+w/2)
        colour,mat = (0xffffff,'laminate') if self.pullman else (INOX,'steel')
        self.sheet(u,1.106,.003,w,1.914,colour,mat)
        if not cab:  # The full cab already has a kickplate and return.
            self.box(u,.081,.004,w,.139,.012,SATIN)
            self.box(u,.155,.009,w,.014,.012,EDGE,'chrome')
        self.box(side*.397,1.028,.011,.018,2.054,.016,EDGE)
        self.box(u,1.294,.008,w-.072,.868,.009,SATIN)
        self.sheet(u,1.294,.013,w-.095,.844,BLACK,'rubber')
        self.sheet(u,1.294,.014,w-.104,.834,colour,mat)
        for s in SIDES:
            self.box(u,1.294+s*.430,.014,w-.078,.025,.008,EDGE,'chrome')
            self.box(u+s*(w/2-.047),1.294,.014,.021,.842,.008,INOX)
            self.box(u-side*.364,1.294+s*.299,.018,.028,.051,.010,SATIN)
            self.stud(u-side*.364,1.294+s*.299,.023,.008)
            self.sheet(u-side*.364,1.294+s*.299,.027,.003,.012,BLACK,'paint')
            self.box(u+side*.394,1.294+s*.254,.019,.012,.078,.013,EDGE)
        self.campaign(u,1.294,.015,tile)
        # Keep a clear return behind the priority seats.
        if not self.pullman and not cab and self.sign>0:
            return
        self.sheet(u,.782,.005,w-.096,.006,BLACK,'rubber')
        self.stud(u,.727,.005,.015)
        if not self.pullman:
            self.sheet(u,.432,.005,w-.153,.213,BLACK,'rubber')
            for j in range(7):
                self.box(u,.346+j*.029,.009,w-.180,.014,.007,INOX)

    def cord(self,u,y,d):
        """Short red drop beside the end number on 5634 and 2626."""
        self.m.rod(self.p(u,y,d),self.p(u,y,d+.019),.023,EDGE,'steel',6)
        self.m.rod(self.p(u,y,d+.019),self.p(u,y,d+.038),.012,BLACK,'rubber',8)
        last = self.p(u,y,d+.038)
        for drop,r in ((.144,.004),(.175,.012),(.208,.018),(.226,.018)):
            point = self.p(u,y-drop,d+.044+drop*.028)
            self.m.rod(last,point,r,RED,'paint',8)
            last = point
        label = u+.153
        self.sheet(label,y-.134,d+.002,.203,.079,BLACK,'paint')
        self.m.card('rider_notices',self.rect(label,y-.134,d+.003,.195,.065),
                    3,(1,4),color=BLACK)

    def corner(self):
        """Retained R68/A half cab to the right of the end door."""
        depth = .693
        width = self.f.inner-.424
        u = .407+width/2
        self.box(.405,1.023,depth/2,.034,2.046,depth,INOX)
        self.box(.395,.105,depth/2,.022,.189,depth,SATIN)
        self.box(u,1.024,depth-.016,width,2.048,.032,SATIN)
        self.sheet(u,1.026,depth+.001,width-.043,1.964,INOX)
        self.box(u,.082,depth+.005,width-.039,.139,.007,SATIN)
        for side in SIDES:
            self.box(u+side*(width/2-.026),1.031,depth+.003,.015,1.992,.008,EDGE)
        for y in (.254,1.016,1.804):
            self.box(1.313,y,depth+.011,.023,.105,.017,SATIN)
        self.box(.493,.984,depth+.003,.062,.163,.009,SATIN)
        self.m.tube([self.p(.493,.992,depth+.004),self.p(.493,.992,depth+.055),
                     self.p(.511,.992,depth+.066),self.p(.620,.992,depth+.066)],.013,EDGE)
        for j in range(7):
            self.sheet(.759,1.613+j*.020,depth+.002,.449,.009,0x6f7473)
        # All four corners of each sign stay inboard of the side rake.
        self.number(.820,1.927,depth+.003)
        self.cord(.464,1.956,depth+.003)
        self.sheet(.736,1.417,depth+.003,.404,.260,BLACK)
        self.m.card('end_decals',self.rect(.736,1.417,depth+.004,.384,.240),14,(4,4),color=BLACK)
        # The grab iron is on the aisle side of the partition.
        self.m.tube([self.p(.391,.619,.36),self.p(.336,.619,.36),
                     self.p(.317,.638,.36),self.p(.317,1.482,.36),
                     self.p(.336,1.501,.36),self.p(.391,1.501,.36)],.015,EDGE)


def partition(m,f):
    """The passenger-facing lockers on a full-width 75-foot driving cab."""
    wall = Wall(m,f,-1,f.start)
    wall.cover(-1,None,True)
    wall.cover(1,3 if wall.pullman else 1,True)
    wall.number(.715 if wall.pullman else .587,1.892,.005)
    if not wall.pullman:
        wall.m.card('end_decals',wall.rect(-.736,1.887,.006,.384,.240),14,(4,4),color=BLACK)


def bulkhead(end):
    """Passenger fittings on a coupled end, inboard of the steel casting."""
    wall = Wall(end.m,end.f,end.s,end.s*end.f.end)
    if wall.pullman:
        wall.cover(-1,None)
        wall.cover(1,2 if end.s>0 else 0)
        wall.number(.572,1.948,.006)
        wall.cord(.793,1.985,.006)
    else:
        # The rear wall has an ad above the transverse pair. Its companion
        # courtesy notice is mounted across the corner over the side seats.
        wall.cover(-1,2 if end.s>0 else None)
        wall.corner()
    # Passenger transfer on the inside of the glass, with a plain adhesive
    # back visible through it from the adjacent car.
    wall.sheet(.166,1.296,-.041,.142,.142,0xe9e6dc,'paint')
    end.m.card('end_decals',wall.rect(.166,1.296,-.040,.142,.142),0,(2,2),color=RED)
