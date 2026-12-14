"""Cabinet banks and air equipment on R142 through R211.

u increases to the right looking at either side of a car. Distances are
from the car centre, with the cab to the left on the -X side. See the
side photographs and NYCT A/B car drawings in BDIVISION.md.
"""
from mesh import circle, unit

BOTH = (-1, 1)
SOOT, RUBBER, CAST = 0x242425, 0x17181A, 0x404044
IRON, LIP, STRAP = 0x656362, 0xA39F93, 0x88867F
BLUE, SLATE, ASH = 0x647780, 0x505D63, 0x737777


class Face:
    """Local frame on the outside skin of an enclosure, in metres."""
    def __init__(self, m, f, side, u, drop, inset):
        self.m, self.s = m, side
        self.drop = drop
        self.x, self.y, self.u = f.x-inset, f.F-.194-drop, u
        self.cell = 3 if f.L < 16 else 0

    def p(self, u, v, d):
        return self.s*(self.x+d), self.y+v, -self.s*(self.u+u)

    def box(self, u, v, d, w, h, depth, color):
        # d is the front, so hinges and pressed lips can share a datum.
        self.m.box(self.p(u,v,d-depth/2),(depth,h,w),color)

    def rect(self, u, v, d, w, h, color):
        self.m.quad(*[self.p(u+a*w/2,v+b*h/2,d) for a,b in
                      ((-1,-1),(1,-1),(1,1),(-1,1))],color)

    def tag(self, u, v, w, h, kind, d=.003):
        # The switch covers and equipment legends occupy two atlas cells.
        if kind in ('red','orange'):
            t = .51 if kind=='red' else .01
            cell, x, y, width, height = self.cell,.01,t,.98,.48
            color = 0x9E3528 if kind=='red' else 0xB4652D
        elif kind=='warning':
            cell, x, y, width, height = self.cell+1,.01,.51,.98,.48
            color = 0x465573
        else:
            cell, x, y, width, height = self.cell+1,.01 if kind=='aux' else .51,.01,.48,.48
            color = 0x9F9C8F
        self.label(u,v,w,h,d,cell,x,y,width,height,color)

    def label(self, u, v, w, h, d, cell, x, y, width, height, color):
        self.m.card('ntt_placards',[self.p(u+a*w/2,v+b*h/2,d) for a,b in
                    ((-1,-1),(1,-1),(1,1),(-1,1))],cell,(3,2),y+height,y,color,left=x,right=x+width)

    def shell(self, w, h, depth):
        self.box(0,0,-.029,w,h,depth,CAST)
        self.box(0,0,-.019,w-.010,h-.012,.013,RUBBER)
        self.box(0,-h/2,-.025,w+.011,.017,depth*.59,IRON)
        hanger = self.drop-h/2+.052
        for side in BOTH:
            self.box(side*(w/2-.087),self.drop-hanger/2,-.048,.073,hanger,.34,IRON)

    def plug(self, u, v, d=0):
        # Cable gland, retaining nut, rubber boot.
        self.m.rod(self.p(u,v+.020,d),self.p(u,v-.036,d),.034,IRON,'steel',6,False)
        self.m.rod(self.p(u,v-.036,d),self.p(u,v-.073,d),.027,SOOT,'steel',6,False)

    def clip(self, u, v):
        self.rect(u,v,.002,.040,.077,SOOT)
        self.box(u,v-.006,.015,.026,.057,.016,IRON)
        self.rect(u,v+.003,.016,.019,.029,LIP)
        self.box(u,v-.028,.021,.033,.011,.023,STRAP)


def locker(m, f, s, u, w, h, doors, color, kind='tray', inset=.181):
    """Closed door, stepped fuse tray, underfloor converter or toolbox."""
    c = Face(m,f,s,u,.044+h/2,inset)
    c.shell(w,h,.60)
    step = (w-.030)/doors
    for i in range(doors):
        x = step*(i-(doors-1)/2)
        c.box(x,0,0,step-.009,h-.028,.021,color)
        c.rect(x,-h/2+.022,.0018,step-.021,.011,STRAP)
        for t in BOTH:
            a = x+t*(step/2-.056)
            c.clip(a,-h/2+.073)
            c.box(x+t*step*.284,h/2-.014,.008,.085,.025,.050,STRAP)
            c.rect(x+t*step*.284,h/2-.014,.0093,.021,.024,IRON)
        if kind=='power':
            c.tag(x,.008,.181,.165,'aux' if i==0 else 'lv')
            c.rect(x+.157,-.053,.002,.032,.032,LIP)
            c.rect(x+.157,-.053,.003,.017,.017,SOOT)
        elif kind=='bank':
            # R142 fuse doors have louvres and a blue warning plate.
            # The Kawasaki cabinets have gold tags above the small red stencil.
            if f.code=='R142':
                for j in range(5):
                    c.rect(x-step*.307,.148-.026*j,.002,.087,.012,SOOT)
                c.tag(x+.052,.071,.167,.087,'warning')
                c.rect(x+.072,-.110,.002,.077,.029,0xAD9C85)
            else:
                u = x-.05 if f.code=='R143' else x
                c.rect(u,.103,.002,.157,.068,CAST)
                for j in range(3):
                    c.rect(u,.123-j*.019,.003,.112-j*.018,.008,0xAD9C85)
                c.rect(u,.009,.002,.107,.020,0x793A34)
                if i==doors-1:
                    c.rect(x,-.062,.002,.133,.055,SOOT)
                c.rect(x-.064,-h/2+.074,.002,.077,.023,LIP)
        elif kind=='relay':
            c.tag(x,h*.061,.185,.100,'warning')
            for t in BOTH:
                a = x+t*.072
                c.plug(a,-h/2,-.189)
                c.box(a,-h/2-.074,-.141,.052,.046,.093,STRAP)
        elif kind=='press':
            # Four slopes meet the raised rectangular label pad.
            corners = ((-1,-1),(1,-1),(1,1),(-1,1))
            outer = [c.p(x+t*(step/2-.084),k*(h/2-.024),.001) for t,k in corners]
            inner = [c.p(x+t*.121,k*.048,.021) for t,k in corners]
            for j in range(4):
                m.quad(outer[j-1],outer[j],inner[j],inner[j-1],color)
            c.rect(x,0,.021,.242,.096,IRON)
            c.tag(x,0,.183,.092,'warning',.023)
        elif kind=='plain':
            c.rect(x,-h*.31,.002,.188,.029,STRAP)
        else:
            # Split cabinet with a folded pull at one side, tag on the other.
            if i==0:
                c.rect(x,.040,.002,.177,.068,SOOT)
                c.box(x,.043,.021,.158,.022,.027,STRAP)
                c.rect(x,.044,.023,.106,.011,IRON)
                c.rect(x,.086,.002,.132,.012,LIP)
            if i or doors==1:
                c.tag(x if not i else x+.065,-.064 if i==0 else .032,.201,.102,'warning')
                if i and step>.74:
                    c.rect(x-.146,.015,.002,.106,.131,CAST)
                    c.rect(x-.146,.016,.003,.097,.123,color)
                    c.box(x-.138,.032,.017,.019,.057,.020,SOOT)
    if kind in ('bank','power','tray'):
        c.box(0,h/2,-.006,w+.044,.022,.101,IRON)
        for t in BOTH:
            # The dangling eye under each cabinet mounts to the angle.
            a=t*(w/2-.071)
            c.box(a,-h/2,-.113,.058,.062,.185,CAST)
            c.rect(a,-h/2-.014,-.111,.018,.012,STRAP)
    if kind=='power':
        for t in BOTH:
            a=t*w/2
            p = [c.p(a,.5*h,.004),c.p(a-t*.211,.5*h,.004),c.p(a,.5*h-.20,.004)]
            m.tri(*p[::t],color)
            for j in range(6):
                x = a-t*(.036+j*.023)
                v = h/2-.034
                m.quad(c.p(x,v,.010),c.p(x-.009,v-.028,.010),
                       c.p(x,v-.028,.010),c.p(x+.009,v,.010),RUBBER)
    if kind=='tray' and w>1.3:
        c.box(-w/2-.047,-.022,-.059,.10,h*.62,.286,IRON)
        for j in range(5):
            c.rect(-w/2-.047,.043-.032*j,-.057,.053,.015,SOOT)


def switch(m, f, s, u, w, amber=False):
    rise = .040 if f.new else 0
    h = .336+2*rise
    c = Face(m,f,s,u,.282,.282)
    c.shell(w,h,.356)
    col = 0xBF2639 if f.new else 0xC67D38 if amber else 0xAA3628
    c.box(0,0,0,w-.015,h-.015,.032,col)
    if f.new:
        c.label(0,0,w-.145,h-.081,.003,5,.01,.01,.98,.48,col)
        c.box(.042-w/2,-.121-rise,.016,.018,.096,.022,STRAP)
        c.rect(.042-w/2,-.085-rise,.018,.010,.012,LIP)
    else:
        c.rect(0,0,.0015,w-.059,h-.059,0x512A20)
        c.tag(0,0,w-.077,h-.076,'orange' if amber else 'red')
    for t in BOTH:
        c.box(t*w*.277,.158+rise,.013,.122,.042,.052,STRAP if f.new else CAST)
        c.box(t*w*.277,.159+rise,.022,.064,.025,.026,LIP if f.new else IRON)
        m.rod(c.p(t*w*.277-.066,.169+rise,.005),c.p(t*w*.277+.066,.169+rise,.005),
              .012,STRAP,'steel',6,False)
        c.box(t*w*.327,-.149-rise,.017,.064,.036,.041,IRON)
        c.rect(t*w*.327,-.150-rise,.019,.041,.016,LIP)
        # Sheathed cable and split ferrule on each side of the cover.
        a = t*w/2
        m.tube([c.p(a+t*i,v,d) for i,v,d in ((-.043,-.079,-.225),(.057,-.079,-.225),
                (.093,-.051,-.225),(.116,.072,-.233),(.118,.287,-.273))],
               .022,RUBBER,'steel',6,False)
        c.box(a+t*.017,-.079,-.189,.051,.074,.074,IRON)


def screen(m, f, s, u, w, paired=True):
    """Deep grating, square openings on Kawasaki cars or horizontal coils."""
    h = .467 if f.L<16 else .450
    c = Face(m,f,s,u,.036+h/2,.199)
    c.box(0,0,-.064,w,h,.638,SOOT)
    count = 2 if paired else 1
    span = w/count
    for i in range(count):
        a = (i-(count-1)/2)*span
        for t in BOTH:
            c.box(a+t*(span/2-.051),0,0,.063,h,.085,STRAP)
            c.box(a,t*(h/2-.020),.005,span-.008,.040,.101,LIP)
            for k in BOTH:
                x,v = a+t*(span/2-.051),k*h*.361
                c.rect(x,v,.002,.025,.025,SOOT)
                c.rect(x,v,.004,.012,.012,LIP)
        # Set the horizontal webs deeper than the vertical dividers.
        rows = 16 if f.code=='R179' else 4 if f.code=='R142' else 5
        for j in range(rows):
            y = (j/(rows-1)-.5)*(h-(.105 if rows>10 else .194))
            b = (span-.156)/2
            m.quad(c.p(a-b,y-.007,-.014),c.p(a+b,y-.007,-.014),
                   c.p(a+b,y+.010,-.035),c.p(a-b,y+.010,-.035),STRAP)
            c.rect(a,y-.012,-.013,2*b,.009,LIP)
        n = 5 if paired else 26
        for j in range(n):
            x = a+(span-.157)*((j+1)/(n+1)-.5)
            c.rect(x,0,-.011,.012 if paired else .010,h-.081,LIP if paired else IRON)
        if not paired:
            c.box(a,0,-.003,span-.145,.022,.031,LIP)
        for t in BOTH:
            c.box(a+t*(span/2-.051),-.029,.010,.021,.071,.016,IRON)
            c.rect(a+t*(span/2-.051),-.037,.012,.021,.025,LIP)
    for t in BOTH:
        c.box(t*(w/2-.095),h/2,-.030,.061,.109,.376,IRON)


def reservoir(m, f, s, u):
    """Transverse cylinder with a dished end, a centre plug and two straps."""
    c = Face(m,f,s,u,.294,.358)
    m.rod(c.p(0,0,-.897),c.p(0,0,-.063),.200,SLATE,'steel',16)
    shape = [(-.063,.200),(-.028,.195),(-.006,.176),(.009,.129),(.022,.037)]
    p = m._prim('steel')
    rows = []
    for i,(d,r) in enumerate(shape):
        q,hi = shape[max(0,i-1)]
        t,lo = shape[min(len(shape)-1,i+1)]
        ring = []
        for a,b in circle(16):
            n = unit((s*(hi-lo),b*(t-q),-s*a*(t-q)))
            ring.append(p.vertex(c.p(a*r,b*r,d),n,0x76828A))
        if rows:
            prev = rows[-1]
            for j,index in enumerate(ring):
                p.indices.extend((prev[j-1],prev[j],index,prev[j-1],index,ring[j-1]))
                m.count += 2
        rows.append(ring)
    m.rod(c.p(0,0,.014),c.p(0,0,.047),.043,IRON,'steel',8)
    m.rod(c.p(0,0,.038),c.p(0,0,.056),.025,CAST,'steel',6)
    for d in (-.74,-.173):
        m.rod(c.p(0,0,d),c.p(0,0,d+.047),.209,STRAP,'steel',16,False)
        c.box(0,.169,d+.047,.164,.258,.047,IRON)
    # Small lateral drain and guard beneath the barrel.
    c.box(0,-.212,-.103,.067,.060,.097,CAST)
    m.rod(c.p(0,-.222,-.108),c.p(.080,-.222,-.108),.016,STRAP,'steel',6)


def manifold(m, f, s, u):
    c = Face(m,f,s,u,.258,.336)
    c.box(0,.216,-.106,.187,.089,.208,IRON)
    c.box(0,0,-.084,.379,.423,.225,SOOT)
    c.box(-.04,.012,-.028,.213,.226,.099,CAST)
    c.rect(-.04,.020,-.026,.113,.022,STRAP)
    for t in BOTH:
        x = t*.096
        c.plug(x,-.103,-.077)
        c.box(x,-.189,-.043,.075,.058,.120,IRON)
        m.tube([c.p(a,b,d) for a,b,d in ((x,-.188,-.10),(x,-.241,-.11),
                (2*x,-.241,-.158),(2*x,-.134,-.283),(2*x,.248,-.319))],
               .018,SOOT,'steel',5,False)
    c.box(.136,.014,-.018,.095,.074,.070,IRON)
    c.box(.136,.025,-.008,.081,.024,.033,0xB18F36)
    # Return loop, valve spindle and a short stem in front of the frame.
    m.tube([c.p(a,v,d) for a,v,d in ((-.194,.039,-.168),(-.240,.039,-.064),
            (-.243,-.093,-.008),(-.210,-.119,.010),(-.148,-.118,.003),
            (-.131,-.042,-.052))],.016,STRAP,'steel',6,False)
    m.rod(c.p(-.209,.046,-.186),c.p(-.209,.046,-.029),.035,IRON,'steel',8)
    c.box(-.209,.046,-.007,.037,.031,.025,0xBE9A56)
    for x in (-.102,.021):
        c.rect(x,.089,-.024,.017,.017,LIP)


def branch(m, f, s, u):
    """Short pipe branch in the gap between hanging boxes."""
    c = Face(m,f,s,u,.238,.422)
    c.box(0,.162,-.121,.069,.164,.245,CAST)
    c.box(0,.030,-.082,.201,.157,.219,IRON)
    c.rect(0,.064,-.079,.121,.025,STRAP)
    c.plug(-.054,-.046,-.129)
    m.tube([c.p(a,v,d) for a,v,d in ((-.054,-.107,-.129),(-.055,-.165,-.056),
            (-.101,-.176,-.016),(-.151,-.128,.012),(-.139,.042,-.020),(-.084,.043,-.113))],
           .018,RUBBER,'steel',6,False)
    m.rod(c.p(.048,-.141,-.117),c.p(.048,-.013,-.117),.029,STRAP,'steel',8)
    m.rod(c.p(.048,-.066,-.118),c.p(.048,-.067,-.008),.025,IRON,'steel',6)
    c.box(.048,-.067,.002,.119,.020,.035,0xB89B56)


def short_bank(m, f, s):
    """Bombardier's long open grid or the paired Kawasaki screen."""
    if f.code=='R142':
        # The deep zinc-coloured box appears on B cars in place of
        # the small grey compartment and red cover under 6901.
        if f.cab and s>0:
            locker(m,f,s,-2.74,.809,.465,1,SLATE)
            switch(m,f,s,-1.715,.610)
            locker(m,f,s,-.832,.774,.510,1,0x576260,'bank')
        else:
            locker(m,f,s,-2.66,1.10,.396,1,SLATE)
            locker(m,f,s,-1.081,1.494,.450,1,0x92908B if not f.cab else CAST)
        screen(m,f,s,.563,1.329,False)
        locker(m,f,s,2.436,2.046,.492,4,BLUE,'bank')
    else:
        # 7635 and 7275. A compact double grille sits just ahead of
        # the large multi-door blue cabinet. The B car has a wider box.
        flushing = f.code=='R188'
        if f.cab:
            locker(m,f,s,-2.744,1.319,.470,1,0x7B8381 if flushing else ASH)
            switch(m,f,s,-1.534,.794,not flushing)
        else:
            locker(m,f,s,-2.441,2.008,.486,2,SLATE,'power')
        screen(m,f,s,-.234,1.171)
        locker(m,f,s,2.158,2.627,.515,4,
               0x5B707A if flushing else BLUE,'bank')
        branch(m,f,s,.592)


def r160_bank(m, f, s):
    """Alstom and Siemens cabinets, two grids, tank and air fittings."""
    siemens = f.code=='R160B'
    amber = f.code!='R160A'
    if siemens:
        locker(m,f,s,-3.365,2.446,.521,3,0x667075)
    elif f.cab or s>0:
        locker(m,f,s,-3.571,1.985,.437,2,SLATE)
    else:
        locker(m,f,s,-3.893,1.552,.381,2,0x4A5152,'relay')
    if s>0:
        if not siemens:
            locker(m,f,s,-1.947,.606,.325,1,SLATE,'relay',.217)
        switch(m,f,s,-1.473 if siemens else -.963,.707,amber)
        if siemens:
            locker(m,f,s,-.696,.547,.389,1,CAST,'bank',.256)
        locker(m,f,s,.838 if siemens else .691,2.140 if siemens else 2.232,.444,2,BLUE,'power')
    elif f.cab:
        # The second side has a short tagged box and a much deeper
        # clear span under the middle doors.
        locker(m,f,s,-1.056 if siemens else -1.353,1.230,.358,2,CAST,'relay',.309)
        switch(m,f,s,1.172,.681,amber)
        locker(m,f,s,1.964,.566,.316,1,CAST,'relay',.228)
    else:
        locker(m,f,s,-.244,1.328,.385,2,SLATE,'power',.241)
    screen(m,f,s,2.984,1.241)
    reservoir(m,f,s,3.963)
    manifold(m,f,s,4.491)


def long_bank(m, f, s):
    if f.code=='R143':
        # Four broad doors aft of the grating, little switch chest
        # forward. A smaller junction box is visible on B cars.
        locker(m,f,s,-4.106,.913,.390,1,SLATE)
        branch(m,f,s,-3.275)
        locker(m,f,s,-2.090,1.370,.472,1,0x60635F,'tray' if f.cab else 'relay')
        switch(m,f,s,-.740,.725,f.cab)
        screen(m,f,s,.742,1.330)
        locker(m,f,s,3.290,2.735,.491,4,SLATE,'bank')
    elif f.code=='R179':
        # The delivery photos show a pale unmarked access box towards
        # one end and a single long silver mesh guard towards the other.
        locker(m,f,s,-4.090,1.143,.456,1,0xACA9A0,'plain')
        locker(m,f,s,-2.809,1.199,.428,2,SLATE,'relay')
        if s>0 or not f.cab:
            switch(m,f,s,-1.528,.690)
            locker(m,f,s,-.216,.881,.485,1,0x777D7E,'press')
        locker(m,f,s,1.109,1.402,.505,1,ASH,'press')
        screen(m,f,s,2.871,1.373,False)
        reservoir(m,f,s,3.955)
        manifold(m,f,s,4.491)
    else:
        r160_bank(m,f,s)


def r211_case(m, f, s, u, w, kind='access'):
    """Pressed blue equipment covers, from 4049 and the 4060 delivery."""
    inverter = kind=='inverter'
    h = .514 if inverter else .482 if kind=='latch' else .418
    color = 0x526777 if inverter else 0x627A84 if kind=='access' else 0x445561
    c = Face(m,f,s,u,.047+h/2,.174 if inverter else .221)
    c.shell(w,h,.531)
    # Large and small doors on the inverter, one cover on the boxes.
    if inverter:
        split = w*.267
        c.box((split-w/2)/2,0,0,split+w/2-.015,h-.020,.023,color)
        c.box((split+w/2)/2,0,0,w/2-split-.015,h-.020,.023,SLATE)
        c.label(.027,.04,.180,.102,.003,5,.51,.51,.48,.23,STRAP)
        c.rect(w*.376,.055,.002,.192,.057,LIP)
        for i in range(3):
            c.rect(w*.376,.074-i*.019,.003,.155-i*.011,.010,CAST)
        c.rect(-.220,-.064,.002,.059,.059,LIP)
        c.box(.193,-h/2-.046,-.084,.106,.103,.014,LIP)
        c.rect(.193,-h/2-.045,-.082,.076,.036,SLATE)
        tags = (-w*.372,w*.158)
        catches = (-.46,-.26,.016,.23,.30,.46)
        hatch = tags[0]
    elif kind=='split':
        for t in BOTH:
            x = t*w*.25
            c.box(x,0,0,w*.5-.016,h-.024,.023,0x596974)
            c.rect(x,-.026,.002,.194,.081,IRON)
            c.rect(x,-.026,.003,.177,.067,CAST)
            c.box(x,-.027,.014,.130,.016,.017,LIP)
            c.rect(x,.041,.002,.138,.027,LIP)
            c.rect(x,.041,.003,.098,.012,CAST)
            c.box(x,h/2,.008,.212,.023,.052,STRAP)
        tags = ()
        catches = (-.45,-.056,.056,.45)
    else:
        c.box(0,0,0,w-.018,h-.019,.023,color)
        tags = (-w*.303,) if kind=='access' else ()
        catches = (-.423,.423)
        hatch = w*.191
    for a in tags:
        c.label(a,.057,.155,.171,.003,5,.01,.51,.48,.48,0x566788)
    for a in catches:
        x = a*w
        c.box(x,-h/2+.006,.010,.038,.037,.042,STRAP)
        c.rect(x,-h/2+.006,.012,.018,.021,IRON)
    if kind=='latch':
        # The projecting lid has a bright vertical cam, a loop and
        # a rectangular socket beyond the right edge of the cabinet.
        a = w/2-.093
        c.box(a,.015,.054,.151,.363,.065,STRAP)
        c.box(a,.015,.073,.126,.324,.081,CAST)
        m.rod(c.p(a,-.170,.091),c.p(a,.178,.091),.018,LIP,'steel',6)
        for v in (-.102,.108):
            c.box(a,v,.123,.088,.045,.122,STRAP)
            c.rect(a,v,.125,.023,.026,IRON)
        m.tube([c.p(a-.04,v,d) for v,d in ((.128,.061),(.157,.144),(-.052,.144),
                (-.090,.068))],.013,LIP,'steel',6,False)
        c.box(w/2+.037,-.009,.042,.099,.149,.172,IRON)
        c.rect(w/2+.037,-.009,.044,.078,.122,RUBBER)
        c.box(w/2+.037,-.008,.076,.060,.021,.047,STRAP)
        c.label(-.104,-.109,.119,.056,.003,5,.51,.76,.48,.23,IRON)
    elif kind=='relay':
        c.rect(0,.013,.002,.213,.076,RUBBER)
        c.box(0,.029,.029,.181,.019,.033,STRAP)
        for i in range(4):
            c.rect(0,-.058-i*.023,.002,w*.71,.011,SOOT)
    elif kind!='split':
        # Surface hatch and four captive fasteners.
        v = -.112 if inverter else -.022
        c.box(hatch,v,.018,.197,.133,.034,CAST)
        c.rect(hatch,v,.020,.180,.118,color)
        for j in BOTH:
            for k in BOTH:
                c.rect(hatch+j*.078,v+k*.049,.022,.013,.013,LIP)
        if not inverter:
            c.label(-w*.303,-.093,.153,.071,.003,5,.51,.76,.48,.23,CAST)


def r211_steps(m, f, s, u):
    """Folded cheeks and two open, serrated treads under an inner door."""
    c = Face(m,f,s,u,.288,.099)
    for t in BOTH:
        x = t*.188
        c.box(x,0,0,.036,.580,.105,LIP)
        c.box(x,.233,.009,.077,.081,.141,STRAP)
        c.rect(x,.233,.012,.024,.025,IRON)
        c.rect(x,.234,.014,.017,.017,LIP)
        c.box(x,.254,-.058,.042,.083,.253,IRON)
    for y in (.007,-.276):
        c.box(0,y,.006,.340,.033,.109,LIP)
        for j in range(10):
            x = (j-4.5)*.032
            m.quad(*[c.p(x+a,y+.018,d) for a,d in
                     ((-.005,.002),(.005,.002),(.005,-.096),(-.005,-.096))],IRON)


def r211_grid(m, f, s, u):
    """Twin intakes over a solid lower apron, including the exposed ends."""
    c = Face(m,f,s,u,.281,.186)
    c.box(0,0,-.054,1.108,.471,.560,SOOT)
    c.box(0,-.128,0,1.127,.213,.618,0x9C9EA0)
    c.box(0,.217,.002,1.127,.035,.619,STRAP)
    c.box(0,.088,0,.038,.232,.109,STRAP)
    for t in BOTH:
        x = t*.272
        c.box(t*.542,.087,.001,.046,.229,.615,0xAAACA9)
        for j in range(1,9):
            a = x+(j-4.5)*.056
            c.rect(a,.088,-.009,.011,.227,LIP)
            m.quad(c.p(a-.005,-.025,-.009),c.p(a-.005,.201,-.009),
                   c.p(a-.005,.201,-.047),c.p(a-.005,-.025,-.047),IRON)
        for j in range(3):
            c.rect(x,.089+(j-1)*.055,-.012,.505,.012,STRAP)
        c.label(x,-.120,.197,.078,.003,5,.51,.76,.48,.23,IRON)
        for a in (.046,.509):
            for v in (-.078,-.171):
                c.box(t*a,v,.013,.023,.023,.017,LIP)
                c.rect(t*a,v,.014,.010,.011,IRON)
        # The ribs continue round the corner in a short return grille.
        for j in range(4):
            for k in range(3):
                d,v = -.071-j*.095,.147-k*.059
                m.quad(*[c.p(t*.567,v+b,d-t*a) for a,b in
                         ((-.040,-.023),(.040,-.023),(.040,.023),(-.040,.023))],SOOT)
        c.box(x,.236,-.116,.082,.103,.279,IRON)


def r211_air(m, f, s):
    """Inboard tank visible through the open bay on the 4060 and SIR cars."""
    c = Face(m,f,s,-3.850,.276,.611)
    m.rod(c.p(-.720,0,0),c.p(.720,0,0),.183,SLATE,'steel',12)
    for t in BOTH:
        m.rod(c.p(t*.721,0,0),c.p(t*.788,0,0),.137,SLATE,'steel',10)
        m.rod(c.p(t*.421,0,0),c.p(t*.477,0,0),.193,STRAP,'steel',12,False)
        c.box(t*.449,.201,.060,.056,.176,.120,IRON)
        m.tube([c.p(t*a,v,d) for a,v,d in ((.761,0,0),(.812,0,0),
                (.838,.027,0),(.838,.178,.107),(.824,.253,.114))],.019,IRON,'steel',6,False)
    # Small motor tray and downturned connection in front of the tank.
    c.box(.566,-.018,.294,.345,.308,.111,CAST)
    c.box(.566,-.173,.353,.381,.033,.209,STRAP)
    c.box(.691,-.030,.318,.103,.208,.037,IRON)
    c.rect(.691,-.022,.319,.075,.070,LIP)
    c.rect(.691,-.021,.321,.041,.033,0xB3382F)
    m.rod(c.p(.467,-.171,.264),c.p(.467,.190,.264),.053,STRAP,'steel',8)
    c.box(.467,.211,.303,.099,.132,.099,CAST)


def r211_bank(m, f, s):
    """The supplied 4060 side photo, MTA's 4049 and the 4048/49 broadside.

    The two sides and the intermediate cars are quite different. Positions
    are estimates from the door centres. See BDIVISION.md for variations.
    """
    if s>0:
        r211_case(m,f,s,-3.949,1.484,'split')
        if f.cab:
            r211_steps(m,f,s,-2.98)
        r211_case(m,f,s,-.886,1.692,
                  'inverter' if f.cab and f.code!='R211T' else 'split')
        branch(m,f,s,.559)
        r211_grid(m,f,s,2.154)
        r211_case(m,f,s,3.213,.833,'relay')
    elif f.cab:
        if f.code=='R211T':
            r211_case(m,f,s,-3.785,1.696,'inverter')
        else:
            r211_air(m,f,s)
        r211_steps(m,f,s,-2.542)
        r211_case(m,f,s,-1.479,1.144,'latch')
        switch(m,f,s,.488,.842)
        r211_case(m,f,s,1.769,.922)
        r211_grid(m,f,s,3.201)
    else:
        r211_case(m,f,s,-3.660,1.636,'inverter')
        switch(m,f,s,-1.984,.873)
        r211_case(m,f,s,-.790,.886)
        r211_case(m,f,s,.554,.600,'relay')
        r211_case(m,f,s,1.745,1.301,'relay')
        r211_grid(m,f,s,3.206)
    # Paired exposed service lines and a light-coloured valve housing
    # between the grille and the manifold, visible under 4064.
    c = Face(m,f,s,4.029,.199,.327)
    c.box(0,.049,-.069,.281,.241,.148,IRON)
    c.box(-.035,.021,-.018,.175,.162,.06,STRAP)
    m.rod(c.p(-.035,.022,-.022),c.p(-.035,.022,-.006),.057,SOOT,'steel',8)
    c.rect(-.035,.022,-.004,.066,.066,0xBD994A)
    for j in range(2):
        v = -.060-.059*j
        m.rod(c.p(.069,v,-.052),c.p(.329,v,-.052),.012,STRAP,'steel',5,False)
        c.box(.105,v,-.032,.046,.037,.041,0xB8A06C)
    manifold(m,f,s,4.491)


def build(m, f, extent):
    y = f.F-.194
    short = f.L<16
    # Leave space for the brake arms as the trucks yaw, including
    # the shortened chord on the tightest curves in the simulator.
    extent -= .299 if short else .390
    m.box((0,y-.047,0),(.665,.096,2*extent),SOOT)
    for s in BOTH:
        # Longitudinal channel behind the access doors, then a pair
        # of train lines with folded retaining clips and a return elbow.
        x = s*(f.x-.498)
        m.box((x,y-.044,0),(.153,.096,2*extent),CAST)
        m.box((x,y-.087,0),(.186,.020,2*extent),IRON)
        c = Face(m,f,s,0,0,f.x-.287)
        end = extent-(.06 if short or f.code=='R143' or f.new else 1.43)
        for d,v,r,col in ((0,-.133,.028,STRAP),(-.052,-.211,.040,CAST)):
            m.tube([c.p(a,b,d) for a,b in ((-extent+.056,-.025),(-extent+.139,v),
                (end-.166,v),(end-.064,v+.025),(end,-.018))],r,col,'steel',6,False)
        for k in (-2,0,2):
            c.box(k*1.275,-.151,.041,.069,.207,.154,IRON)
        # The two outboard looms are visible between the boxes, with
        # their upper portions behind the suspension channel.
        for j,x in enumerate((.568,.648)):
            p = Face(m,f,s,0,0,f.x-x)
            m.tube([p.p(a,b,d) for a,b,d in ((-extent+.117,-.027,0),
                    (-extent+.191,-.282+.063*j,.031),(-extent+.481,-.365+.065*j,.031),
                    (end-.579,-.365+.065*j,.031),(end-.229,-.265+.063*j,.013),
                    (end-.129,-.038,0))],.026 if j else .023,IRON if j else RUBBER,'steel',6,False)
        # Cable bundle drops below the longitudinal conduit with a
        # bright union at the point where it enters the service box.
        m.tube([c.p(a,b,d) for a,b,d in ((-.988,-.041,.032),(-.843,-.298,.034),
                (-.563,-.438,.036),(.464,-.438,.037),(.681,-.416,.088),
                (.758,-.307,.231),(.758,-.021,.325))],.036,RUBBER,'steel',6,False)
        m.rod(c.p(.308,-.438,.037),c.p(.404,-.438,.037),.045,IRON,'steel',6,False)
        if short:
            short_bank(m,f,s)
        elif f.new:
            r211_bank(m,f,s)
        else:
            long_bank(m,f,s)
    if short or f.code=='R143':
        # Inboard longitudinal reservoir below the spine. Leave the
        # outer space for the wider blue equipment bank.
        z = -1.374
        m.rod((0,y-.335,z-.868),(0,y-.335,z+.868),.174,SLATE,'steel',12)
        for t in BOTH:
            at = z+t*.530
            m.rod((0,y-.335,at-.036),(0,y-.335,at+.036),.184,STRAP,'steel',12,False)
            m.rod((0,y-.335,z+t*.861),(0,y-.335,z+t*.918),.121,IRON,'steel',10)
            m.box((0,y-.144,at),(.186,.233,.071),CAST)
            m.tube([(0,y-.335,z+t*.907),(0,y-.335,z+t*.995),
                    (.035*t,y-.315,z+t*1.043),(.143*t,y-.203,z+t*1.059),
                    (.235*t,y-.211,z+t*1.111)],.021,IRON,'steel',6,False)
