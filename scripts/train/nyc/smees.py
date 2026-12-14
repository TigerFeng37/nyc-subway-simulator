"""75-foot NYCT end mouldings, flush Pullman door and recessed R68 door.

See SMEE.md. All stations are metres from the floor and longitudinal deck end.
The face owns the whole casting up to the transverse seam in legacy.sheet_limits.
"""
from math import cos, sin, pi
from ends import CabEnd, ALLOY, BRIGHT, DULL, EDGE, INK, TRIM, SIDES
from mesh import add, sub, scale, cross, rounded, unit


def cab_setback(f):
    """Distance from the nominal deck end to the cab's mounting plane."""
    if not f.cab:
        return 0
    return .052 if f.code=='R46' else .064 if f.code in ('R68','R68A') else 0


def anticlimber(end):
    """Compact three-rib anti-climber between the two skirt panels."""
    outer = .60 if end.f.code=='R46' else .625
    tip = end.f.L/2-end.f.end-.045
    # A slightly bowed tread has full projection only on the centreline.
    # On the cab the tread continues all the way into the storm-door reveal.
    # Engage both corners of the tread under the swept cheeks. The
    # flush Pullman door otherwise leaves a thin slot near the ends.
    rear = end.door_depth-end.mount-.017 if end.front else end.d
    cuts = 16 if end.front else 4
    sweep = (.074 if end.pullman else .092) if end.front else .028
    previous = None
    for i in range(cuts+1):
        t = i*2/cuts-1
        nose = tip-sweep*t*t
        gap = .024
        def point(y,d):
            return t*outer,end.f.F+y,end.s*(end.f.end+d)
        row = [point(y,nose-offset if offset is not None else rear) for y,offset in (
            (-.178,None),(-.178,.004),(-.161,.002),(-.161,gap),(-.101,gap),
            (-.101,.002),(-.083,.002),(-.083,gap),(-.024,gap),(-.024,.003),
            (-.016,0),(.002,0),(.002,None))]
        if previous:
            for k,c in enumerate((TRIM,0x857D78,EDGE,0x45403D,0x998C81,0x928981,EDGE,
                                  0x433E3B,0xA29487,0xAB9F92,0x938D84,0x81756B)):
                quad = [previous[k],row[k],row[k+1],previous[k+1]]
                end.m.quad(*(quad if end.s>0 else reversed(quad)),c)
        if i in (0,cuts):
            end.m.quad(row[0],row[3],row[8],row[-1],EDGE)
            for a,b in ((0,3),(4,7),(8,12)):
                for k in range(a+2,b+1):
                    end.m.tri(row[a],row[k-1],row[k],0x625B55)
        previous=row
    if end.front:
        # Checkered steel, with a lip along the door.
        for i in range(25):
            x = (i-12)*.044
            for j in range(2 if end.pullman else 4):
                z = tip-.039-.039*j-sweep*(x/outer)**2
                if z<rear+.015:
                    break
                u = .012 if (i+j)%2 else -.012
                v = -.003 if u>0 else .003
                end.m.quad(*((x+dx,end.f.F+.0035,
                           end.s*(end.f.end+z+dz))
                           for dx,dz in ((-.014,-u),(.003,v),(.014,u),(-.003,-v))),
                           0x9C8F81)


class LongCab(CabEnd):
    """The operating ends are three planes, two bevels and a compound dome.

    The sheet profile is still unfolded here. section.form later leans the
    shoulder and the outer posts in with the adjoining stainless bodywork.
    """
    def __init__(self,m,f,direction):
        super().__init__(m,f,direction)
        self.pullman = f.code=='R46'
        self.kawasaki = f.code=='R68A'
        self.base = 0xB4B3AD if self.pullman else 0x80888F if self.kawasaki else 0x878D8F
        self.cap = 0xBAB9B4 if self.pullman else 0x8D949A if self.kawasaki else 0x999B9C
        self.lining = 0xD2C9B0
        self.finish = 'enamel'
        self.mount = cab_setback(f)
        self.d = .114 if self.pullman else .133
        self.w = 1.360
        self.jamb = .434
        self.sweep = .109 if self.pullman else .118
        self.rake = .025 if self.pullman else .039
        self.header = 2.044 if self.pullman else 2.062
        self.door_depth = self.d-(.003 if self.pullman else .276)
        self.levels = (.245,.750)
        self.eyes = (.182,.638,1.220)

    def p(self,x,y,d):
        # A shallow fold starts at the storm jamb. The route blind is a
        # rigid rectangle in the offside plane, under the quarter glass.
        setback = self.sweep*max(0,abs(x)-self.jamb)+self.rake*max(0,y-.75)
        return x,self.f.F+y,-self.f.end+self.mount-d+setback

    def stud(self,x,y,d,r=.006,c=EDGE):
        # Flat heads, generally smaller than a pixel in the external camera.
        ring=[self.p(x+r*cos(i*pi/3),y+r*sin(i*pi/3),d) for i in range(6)]
        for i in range(2,6):
            self.m.tri(ring[0],ring[i],ring[i-1],c)

    def pipe(self,path,r,c=ALLOY,mat='chrome',n=6,caps=False):
        self.m.tube([self.p(*v) for v in path],r,c,mat,n,caps)

    def corner(self,s,y):
        """Bevel from the flat quarter panel to the vertical body joint."""
        from legacy import sheet_limits
        f = self.f
        x = f.x-.014
        seam = sheet_limits(f)[0]
        start = self.p(s*self.w,y,self.d)
        back = (s*x,f.F+y,seam)
        # A narrow arris runs down the full-height outside post. The broad
        # panel behind it is angled, ending with a roll into the side sheet.
        return [add(start,(s*(x-self.w)*u,0,(seam-start[2])*v))
                for u,v in ((0,0),(.113,.007),(.267,.031),(.704,.255),(.964,.70))]+[back]

    def join(self,lower,upper,axis,s=1):
        """Stitch dissimilar station spacings. Every change of angle,
        including the two storm-door corners, must share an exact edge.
        """
        i = j = 0
        while i+1<len(lower) or j+1<len(upper):
            a,b = lower[i],upper[j]
            if j+1==len(upper) or (i+1<len(lower) and lower[i+1][axis]<upper[j+1][axis]):
                i += 1
                c = lower[i]
            else:
                j += 1
                c = upper[j]
            self.m.tri(a if s>0 else b,b if s>0 else a,c,self.base,'enamel')

    def dome(self):
        """Loft the arch between two contours in the finished body section.

        A compound cap built BEFORE leaning the sides develops a sharp
        crease where the slope of the roof meets the flat quarter glass.
        Work from the actual seam and windscreen vertices instead.
        """
        from legacy import _section, sheet_limits
        from section import projector
        f,m = self.f,self.m
        seam = sheet_limits(f)[0]
        form = projector(f)
        def finished(p):
            return form(p,(0,0,-1),True)[0]

        arc = list(_section(f))
        half = [(arc[-1][0]*i/6,f.H+(arc[-1][1]-f.H)*(i/6)**2) for i in range(6)]
        half.extend((x,y) for x,y,*_ in reversed(arc))
        stations = [finished((x,y,seam)) for x,y in
                    [(-x,y) for x,y in half[:0:-1]]+half]
        header = [finished(self.p(x,self.header,self.d))
                  for x in (-self.w,-self.jamb,self.jamb,self.w)]
        peak = f.F+self.header+(.158 if self.pullman else .143)
        breadth,y0,z0 = header[-1]
        # The transverse seam curves down and away as it approaches
        # the outer posts. Start with the rake of the central door.
        crest = []
        for x,y,z in stations:
            k = x/stations[-1][0]
            y = peak-(peak-y0-.028)*(.75*k*k+.25*k**4)
            u = (breadth-.007)*k
            depth = self.p(0,y-f.F,self.d)[2]
            v = max(0,(abs(u)-self.jamb)/(breadth-self.jamb))
            crest.append((u,y,depth+v*(z0-header[-2][2])))

        roof = []
        for t in (0,.009,.032,.092,.16,.24,.32,.40,.48,.56,.64,.72,.79,.85,.91,.96,1):
            row = []
            depth = sin(t*pi/2)
            fall = .76*(1-cos(t*pi/2))+.24*depth**2
            for a,b in zip(stations,crest):
                k = a[0]/stations[-1][0]
                # A round crown above the door fades into a shorter
                # return at each outer post. Ease away from the flat tray.
                u = fall+(depth-fall)*k**4
                sag = .036*k*k*(1-k*k)*sin(pi*t)**2
                row.append((a[0]+(b[0]-a[0])*u,
                            a[1]+(b[1]-a[1])*fall-sag,
                            a[2]+(b[2]-a[2])*depth))
            roof.append(row)
        # Continuous radial normals on the casting and a thin dark bond at
        # the roof joint. Water run-off is strongest above the wiper pivot.
        paint = m._prim('enamel')
        previous = None
        for k,row in enumerate(roof):
            ids = []
            for i,pt in enumerate(row):
                if k==0:
                    continue
                u = sub(row[min(i+1,len(row)-1)],row[max(i-1,0)])
                v = sub(roof[min(k+1,len(roof)-1)][i],roof[k-1][i])
                n = unit(cross(u,v))
                x = pt[0]
                grime = max(0,1-abs(x-.922)/.138)+.89*max(0,1-abs(x+.072)/.252)
                runs = 2+.9*cos(43*x)+.66*sin(76*x)+.6*sin(105*x)
                g = (5*grime+1.2*runs)*k/(len(roof)-1)
                ids.append(paint.vertex(pt,n,self.soil(self.cap,g)))
            if k==1:
                self.band(roof[0],row,0x5C5654,'rubber',True,False)
            elif previous:
                for i in range(1,len(ids)):
                    a,b = previous[i-1],previous[i]
                    c,d = ids[i],ids[i-1]
                    paint.indices.extend((a,b,c,a,c,d))
                    m.count+=2
            previous=ids

        self.join(header,roof[-1],0)
        for s in SIDES:
            top = [header[0 if s<0 else -1]]
            top.extend(row[0 if s<0 else -1] for row in reversed(roof))
            self.join([finished(p) for p in self.corner(s,.895)],top,2,s)

    def bonnet(self):
        from legacy import sheet_limits
        f,m = self.f,self.m
        seam = sheet_limits(f)[0]
        for s in SIDES:
            skirt,waist,belt = (self.corner(s,y) for y in (-.18,.245,.895))
            last=skirt
            for t in self.splash_rows[1:]:
                h=self.splash_level(s*self.w,-.18,.245,t)
                row=waist if t==1 else self.corner(s,h)
                self.band(last,row,self.base,'enamel',s<0,False)
                last=row
            self.band(waist,belt,self.base,'enamel',s<0,False)
            for a,b in zip(skirt,skirt[1:]):
                m.quad(a,b,(0,b[1],b[2]),(0,a[1],a[2]),EDGE)
            if self.pullman:
                self.apron(s,skirt)
            # Continue the side lining from the sheet joint to the post.
            for y0,y1 in ((0,.895),(.895,self.header),(self.header,2.105)):
                def wall(y):
                    return [(s*f.inner,f.F+y,seam),(s*(self.w-.022),f.F+y,self.mount+.102-f.end),
                            self.p(s*self.w,y,.028)]
                self.band(wall(y0),wall(y1),self.lining,'paint',s>0,False)
            a,b = sorted((s*self.jamb,s*self.w))
            self.panel(a,b,self.header,2.105,.028,self.lining,'paint',True)
            self.panel(a,b,-.18,.895,.028,self.lining,'paint',True)
        self.headliner()
        # Keep the backing plate inside the swept cheeks. Its only
        # exposed portion is behind the storm-door step.
        self.box(0,-.09,.015,1.40,.18,.030,EDGE)

    def headliner(self):
        """Close the cab ceiling at the end of the fluorescent diffuser."""
        from smee_ceiling import high, CAB_RETURN
        f,m = self.f,self.m
        h = high(f)
        for s in SIDES:
            previous=None
            for x,y in ((0,h),(self.jamb,h),(.94,h),(1.01,h),(1.10,h-.024),
                        (1.17,h-.052),(1.28,2.096),(self.w,2.105)):
                depth = self.door_depth-.031 if x<=self.jamb else .028
                row = [self.p(s*x,y,depth), (s*x,f.F+y,-f.end+CAB_RETURN)]
                if previous:
                    m.quad(previous[0],previous[1],row[1],row[0],self.lining,'paint')
                previous=row
        self.panel(-self.jamb,self.jamb,self.header,h,self.door_depth-.031,
                   self.lining,'paint',True)

    def apron(self,s,edge):
        """Small dropped skirt at either corner of the R46 casting."""
        lip = [self.p(s*u,-.18,self.d) for u in (1.097,1.122,1.157,1.176)]+edge
        lower = [add(p,(0,h,0)) for p,h in zip(lip,
                 (0,-.008,-.062,-.072,-.072,-.072,-.072,-.048,-.016,0))]
        self.band(lip,lower,self.base,'enamel',s<0,False)
        self.band(lower,[add(p,(-s*.017,0,.009)) for p in lower],EDGE,'steel',s<0,False)

    @staticmethod
    def soil(color,strength):
        """Warm oxidised brake dust, specified as a loss of sRGB counts."""
        return color-(round(.72*strength)<<16)-(round(.93*strength)<<8)-round(1.20*strength)

    splash_rows = (0,.046,.17,.46,1)

    @staticmethod
    def splash_level(x,base,top,t):
        return base+(top-base)*t*(1+.15*(1-t)*sin(86*x))

    def splash(self,start,end,bottom,top,depth,color,material,side=0,lip=()):
        """Lower panels above the rail. Close-set stations pick up dark
        vertical run-off at the sill and spray coming up past the tread.
        """
        surface = self.m._prim(material)
        normal = unit((side*self.sweep,0,-1))
        # Preserve the radiused lower corners of the storm door.
        mid = len(lip)//2
        span = lip[mid][0] if mid else end
        a,b = (-span,span) if mid else (start,end)
        cuts = [(p[0],p[1]-self.f.F) for p in lip[:mid]]
        cuts.extend((a+(b-a)*i/35,bottom) for i in range(1 if mid else 0,35 if mid else 36))
        cuts.extend((p[0],p[1]-self.f.F) for p in lip[mid:])
        if side and self.pullman:
            cuts.append((side*.916,bottom))
            cuts.sort()
        old = None
        for t in self.splash_rows:
            row = []
            for x,y0 in cuts:
                y = self.splash_level(x,y0,top,t)
                if side:
                    edge = min(1,(self.w-abs(x))/.16)
                    joint = max(0,1-abs(abs(x)-.625)/.105)
                else:
                    edge = 1
                    joint = max(0,1-(end-abs(x))/.059)
                trail = 1+.24*sin(91*x)+.21*cos(61*x)+.29*sin(38*x)
                g = edge*(trail*(7+10*(1-t)**7)+9*joint)*(1-t)**2
                row.append(surface.vertex(self.p(x,y,depth),normal,self.soil(color,g)))
            if old:
                for a,b,c,d in zip(old,old[1:],row,row[1:]):
                    surface.indices.extend((a,c,d,a,d,b))
                    self.m.count+=2
            old = row
        return [x for x,y in cuts]

    def window(self,s):
        """Gasketed, tapered quarter light. The face and its lining both
        have true openings. A deep top rebate shades the Westinghouse sash.
        """
        d = self.d
        x,y,w,h = (.922,1.453,.686,.974) if self.pullman else (.932,1.446,.650,.950)
        n = 9
        def ring(r,depth):
            pts = []
            for u,v in rounded(s*x,y,w+2*r,h+2*r,.078+r,n):
                # The storm-side stile stays vertical. The far stile follows
                # the body's upper slope partway back to the roof.
                tilt = max(0,(abs(u)-x)*2/w)
                u -= s*tilt*(v-y+h/2)*.042
                pts.append(self.p(u,v,depth))
            return pts
        left,right=sorted((s*self.jamb,s*self.w))
        def corners(depth):
            return [self.p(u,v,depth) for u,v in (
                (right,self.header),(left,self.header),(left,.895),(right,.895))
                for _ in range(n+1)]
        previous=corners(d)
        outer = .062 if self.pullman else .070
        inset = .009 if self.pullman else .024
        pane = d-inset-.017
        for margin,z,c,material in (
            (outer,d,self.base,'enamel'),(.050,d-inset,0x83817B if self.pullman else 0x424344,'paint'),
            (.040,d-inset+.007,DULL,'steel'),(.027,d-inset+.010,BRIGHT,'chrome'),
            (.020,d-inset+.008,0xC5C2BC,'steel'),(.012,d-inset+.007,TRIM,'rubber'),
            (.001,d-inset+.004,INK,'rubber'),(0,pane,0x464544,'rubber')):
            new = ring(margin,z)
            if margin==outer and self.pullman:
                # The two cups share a vertical seam below the glass.
                # Match its top vertex after forming the section.
                cut=3*(n+1)
                previous.insert(cut,self.p(s*.916,.895,d))
                edge=new[:]
                edge.insert(cut,edge[cut-1])
                self.band(previous,edge,c,material)
            else:
                self.band(previous,new,c,material)
            previous = new
        self.band([self.p(s*x,y,pane)]*len(new),new,0xFFFFFF,'glass',True)
        previous = corners(.028)
        for margin,z,c,m in ((.055,.028,self.lining,'paint'),(.051,.025,0x9E967F,'paint'),
                             (.022,.025,self.lining,'paint'),(.015,.029,0xB3AA94,'paint'),
                             (.010,.030,ALLOY,'steel'),(0,pane,TRIM,'rubber')):
            new = ring(margin,z)
            self.band(previous,new,c,m,True)
            previous = new
        for i in range(4):
            v = y-.37+.24*i
            for side in SIDES:
                u = s*(x+side*(w/2+.031)-(.045*(v-y+h/2) if side>0 else 0))
                self.stud(u,v,d-inset+.0107,.0045,0x454442)
                if s>0:
                    self.bolt(u,v,.023,.008,0x9B9486)
                    self.stud(u,v,.018,.003,TRIM)
        if self.pullman:
            # Fine joint at the head of the two quarter panels, continuous
            # with the top edge of the flush storm-door seal.
            for left,right in ((.346,self.jamb),(self.jamb,1.157)):
                a,b=sorted((s*left,s*right))
                self.panel(a,b,2.010,2.015,d+.003,0x6F6D6A,'rubber')
        if s>0:
            self.wiper(x,y,pane)
        else:
            self.blind(x,y,pane)

    def blind(self,x,y,pane):
        """Dark roll cloth behind the pane with a shallow folded cassette."""
        cx = -x+.016
        size = .499 if self.pullman else .493
        depth = pane-.010
        w,h = (.620,.648) if self.pullman else (.558,.599)
        self.panel(-x-.365,-x+.374,.94,1.958,depth-.018,0x353638,'rubber')
        self.plate(cx,y,w+.026,h+.026,.064,depth-.008,.010,0x292B2C,0x151618,'rubber')
        self.plate(cx,y,w,h,.051,depth-.003,.005,0x0B0C0F,0x101213,'rubber')
        for side in SIDES:
            v = y+side*h/2
            self.panel(cx-w/2+.051,cx+w/2-.051,v-.006,v+.006,depth-.002,0x343434)
        self.m.sign('sign_front_route',self.p(cx,y,depth),size,size,(-self.sweep,self.rake,-1))

    def wiper(self,x,y,pane):
        # Twin stainless pantograph arms carry a single narrow blade. The
        # Westinghouse example parks inboard and the others outboard.
        hub = .904 if self.pullman else .951
        blade = x+(-.221 if self.f.code=='R68' else .218)
        d = self.d
        self.plate(hub,2.028,.128,.040,.018,d+.011,.009,TRIM,EDGE)
        for t in SIDES:
            a,b = hub+t*.021,blade+t*.017
            self.pipe([(a,2.028,d),(a,2.028,d+.032),(a,1.985,d+.037),
                       (b,y,d+.021)],.007,0xA6A398)
            self.bolt(a,2.028,d+.029,.011,EDGE)
            self.pipe([(blade,y,d+.018),(blade,y+t*.145,pane+.037),
                       (blade,y+t*.267,pane+.016)],.006,0x514E47,'steel',5)
        self.box(blade,y,d+.021,.059,.033,.014,0x423F3D)
        self.bolt(blade,y,d+.030,.009,ALLOY)
        self.panel(blade-.027,blade+.027,y-.012,y+.012,d+.013,0x787771)
        self.pipe([(blade,y-.378,pane+.009),(blade,y+.378,pane+.009)],.007,INK,'rubber')
        self.pipe([(blade,y-.372,pane+.017),(blade,y+.372,pane+.017)],.005,0x858481,'steel')
        for t in SIDES:
            self.box(blade,y+t*.267,pane+.017,.022,.033,.014,0x66645C)
            self.stud(blade,y+t*.267,pane+.025,.004,ALLOY)

    def eye(self,x,y,depth,marker):
        """Circular pressed-steel retainer, chrome reflector and curved lens.
        Only the prismatic lens switches at runtime.
        """
        count = 40
        radius = .068 if marker else .076
        def ring(r,z):
            return [self.p(x+r*cos(i*2*pi/count),y+r*sin(i*2*pi/count),depth+z)
                    for i in range(count)]
        last = ring(.124 if self.pullman else .122,.000)
        for r,z,c,mat in ((.119,.010,0x433D39,'rubber'),(.114,.014,DULL,'steel'),
                          (.105,.017,BRIGHT,'chrome'),(radius+.012,.016,0xBEBAB2,'steel'),
                          (radius+.006,.013,TRIM,'rubber'),(radius,.015,BRIGHT,'chrome')):
            part=ring(r,z)
            self.band(last,part,c,mat)
            last=part
        for k in range(3):
            a = (1 if marker else -1)*pi/2+k*2*pi/3
            u,v=x+.097*cos(a),y+.097*sin(a)
            self.bolt(u,v,depth+.017,.007,0x6E655C)
            self.stud(u,v,depth+.021,.0035,0x392F2A)
        with self.m.node('lamp_marker' if marker else 'lamp_head'):
            mat = 'gel' if marker else 'light'
            dome = ring(radius*.67,.028)
            self.band(last,dome,0x431018 if marker else 0xE7C89F,mat)
            # Raised flutes share the lens material. Switching the lights
            # changes every prism, without changing the steel reflector.
            palette = (0x761B25,0x57141C) if marker else (0xFFF1D6,0xF9E8CA)
            previous = None
            for i in range(count//2+1):
                a = 2*pi*i/count
                rise = (.004 if i%2 else .002)*sin(a)**2
                centre = self.p(x+radius*.67*cos(a),y,depth+.028+rise)
                row = [dome[-i],centre,dome[i]]
                if previous:
                    self.band(previous,row,palette[i%2],mat,False,False)
                previous=row

    def lamp_well(self,s):
        """Separate deep cups on the Pullman, one slim paired oval on the R68.
        The wells cut straight through the outer skin, down to the lens plate.
        """
        lo,hi = sorted((s*self.jamb,s*self.w))
        stations=self.splash(lo,hi,-.18,.245,self.d,self.base,'enamel',s)
        def shell(left,right,x,y,w,h,profile):
            a,b = sorted((s*left,s*right))
            previous = [self.p(u,v,self.d) for u,v in
                        ((b,.895),(a,.895),(a,.245),(b,.245)) for _ in range(11)]
            for inset,z,col,mat in profile:
                ring = self.rim(s*x,y,w-2*inset,h-2*inset,w/2-inset-.0005,self.d+z,10)
                if inset==0:
                    # Preserve the same edge stations as the skirt below.
                    # The side taper would otherwise separate the skins.
                    points=[self.p(u,.245,self.d) for u in stations if a<u<b]
                    previous[33:33]=points
                    self.band(previous,ring[:33]+[ring[32]]*len(points)+ring[33:],col,mat)
                else:
                    self.band(previous,ring,col,mat)
                previous=ring
            plate = 0x77716B if self.pullman else 0x9B9993
            self.band([self.p(s*x,y,self.d+z)]*len(ring),ring,plate,'steel',True)
        if self.pullman:
            profile=((0,0,self.base,'enamel'),(.006,-.001,0xA9AAA8,'paint'),
                     (.012,-.009,0x867E76,'steel'),(.021,-.034,0x777068,'steel'),
                     (.027,-.036,0x423F3B,'steel'))
            for x,a,b,marker in ((.749,self.jamb,.916,False),(1.083,.916,self.w,True)):
                shell(a,b,x,.516,.301,.301,profile)
                self.eye(s*x,.516,self.d-.036,marker)
        else:
            profile=((0,0,self.base,'enamel'),(.005,.002,0xAAACAC,'paint'),
                     (.011,-.001,0x706D68,'steel'),(.014,-.015,TRIM,'rubber'))
            shell(self.jamb,self.w,.736,.588,.279,.555,profile)
            self.eye(s*.736,.450,self.d-.015,False)
            self.eye(s*.736,.726,self.d-.015,True)

    def beads(self,s):
        """Return the moulded waist seams to the stainless side sheet."""
        for y in self.levels:
            spans = ((self.jamb,self.w),) if self.pullman or y<.3 else (
                (self.jamb,.598),(.874,self.w))
            for a,b in spans:
                for h0,h1,d0,d1,c in ((-.015,-.007,0,.008,0x706E69),
                                       (-.007,.006,.008,.008,self.base),
                                       (.006,.014,.008,0,0xCCD0CF)):
                    self.m.quad(self.p(s*a,y+h0,self.d+d0),self.p(s*b,y+h0,self.d+d0),
                                self.p(s*b,y+h1,self.d+d1),self.p(s*a,y+h1,self.d+d1),c,'enamel')
            previous = None
            for h,depth,c in ((-.015,0,None),(-.007,.008,0x706E69),
                              (.006,.008,self.base),(.014,0,0xCCD0CF)):
                row = [add(pt,(s*depth*min(i/2,1),0,-depth*max(0,1-i/3)))
                       for i,pt in enumerate(self.corner(s,y+h))]
                if previous:
                    self.band(previous,row,c,'enamel',s<0,False)
                previous=row

    def mounts(self,s):
        """Eyes for the end chains span the corner on the Pullman. Smaller
        pads are bolted to the angled post on the later cars.
        """
        for y in self.eyes:
            d = self.d
            w,h = ((.044 if y>1 else .085),.076) if self.pullman else (.035,.034)
            lift = .010 if y<.2 else .006
            def strip(v,e=lift):
                row=self.corner(s,y+v)
                plate = [self.p(s*(self.w-w),y+v,d+e)]
                plate.extend(add(p,(s*e*i/2,0,-e*(1-i/3))) for i,p in enumerate(row[:3]))
                return plate+[add(plate[-1],scale(sub(row[3],row[2]),.30))]
            c = 0x918A81 if self.pullman else 0x858787
            self.band(strip(-h),strip(h),c,'steel',s<0,False)
            for v in (-h,h):
                self.band(strip(v,-.001),strip(v),EDGE,'steel',s*v>0,False)
            for i in (0,-1):
                self.m.quad(strip(-h,-.001)[i],strip(h,-.001)[i],strip(h)[i],strip(-h)[i],EDGE)
            for v in (-h*.61,h*.61):
                u = s*(self.w-w+.014)
                self.bolt(u,y+v,d+lift+.002,.009,0xB3ADA2)
                self.stud(u,y+v,d+lift+.006,.004,0x504B46)
                # Two pairs of bolt heads on the back of each folded plate.
                a,b = strip(v)[-2:]
                for t in (.245,.795):
                    p = add(a,scale(sub(b,a),t))
                    self.m.rod(p,add(p,(s*.006,0,-.002)),.008,0xADA99F,'steel',6)
            self.pipe([(s*1.339,y-.024,d+.001),(s*1.351,y-.023,d+.028),
                       (s*1.36,y-.014,d+.039),(s*1.36,y+.014,d+.039),
                       (s*1.351,y+.023,d+.028),(s*1.339,y+.024,d+.001)],
                      .007,0x726A62,'steel',5)
        # The empty sockets on the left are visible at the head of a train.
        if s<0:
            for height in ((.310,.376,.885) if self.pullman else (.252,.884)):
                x = -.530 if self.pullman else -.546
                self.box(x,height,d+.007,.059,.065,.014,0x837E77)
                self.stud(x,height+.022,d+.015,.006,0x514B46)
                self.stud(x,height-.022,d+.015,.006,0x514B46)
                self.pipe([(x-.018,height,d+.008),(x-.018,height,d+.036),
                           (x+.018,height,d+.036),(x+.018,height,d+.008)],
                          .007,ALLOY,'steel',5)

    def safety_chains(self):
        """The unconnected cables hang on the route side. Rubber bumpers,
        crimp bands, short bare ends and one keeper tie the bottom pair.
        """
        # At a coupled driving end the runtime replaces the stowed lengths
        # with moving cables. Record the centres of the actual corner eyes,
        # after the compound roll and lean, in the GLB beside the mesh.
        from section import projector
        form = projector(self.f)
        pins = []
        for y in self.eyes:
            p = self.p(1.360,y,self.d+.039)
            x,h,z = form(p,(0,0,-1),y>self.f.waist)[0]
            pins.extend((x,h-self.f.F,self.f.L/2+z))
        self.m.node_extras['guard_stowed'] = {'cableEyes':pins}
        low,mid,high = self.eyes
        paths = ((.885,high,.138),(.376,mid,.219),(.310,low,.152)) if self.pullman else (
                 (.884,high,.127),(.252,mid,.087),(.252,low,.130))
        x0 = .530 if self.pullman else .546
        for k,(a,b,sag) in enumerate(paths):
            def at(t):
                return (-(x0+(1.36-x0)*t),a+(b-a)*t-4*sag*t*(1-t),
                        self.d+.032+.038*sin(t*pi))
            # Spring snap and terminal link at the two mounting eyes.
            for start,step in ((0,.032),(1,-.032)):
                x,y,z=at(start)
                u,v,w=at(start+step)
                self.pipe([(x,y,z-.012),(x,y,z+.013),(u,v,w+.015),
                           (u,v,w-.010),(x,y,z-.012)],.005,ALLOY,'steel',5)
                self.pipe([at(start+step),at(start+step*2.7)],.007,ALLOY,'steel')
            c = 0xA6A19A if self.kawasaki and not k else 0x887566 if self.pullman else 0x978C81
            self.pipe([at(i/12) for i in range(1,12)],.022,c,'rubber',7)
            for t in (1/12,11/12):
                self.pipe([at(t-.012),at(t+.012)],.023,0x8E8880,'steel',caps=True)
                self.pipe([at(t-.004),at(t+.004)],.024,0xC1C1BC,'steel')
            if self.kawasaki and not k:
                continue
            for t in ((.23,.61) if not k else (.38,.65)):
                self.pipe([at(t-.036),at(t+.036)],.035,0x453D38,'rubber',caps=True)
                self.pipe([at(t-.012),at(t+.012)],.036,0x776E68 if k else 0x8A8885,'steel')
            if k==1:
                keeper=at(.62)
        x,y,d=at(.56)
        self.pipe([keeper,(x-.037,y+.081,d+.011),(x,y,d)],.011,0x383636,'rubber')

    def handles(self,s):
        """The storm jamb has unequal handholds on the two sides."""
        d = self.d
        if s>0:
            y = .689 if self.pullman else .819
            left = .626 if self.pullman else .929
            right = 1.230 if self.pullman else 1.280
            self.pipe([(left,y,d),(left+.016,y,d+.032),(left+.039,y,d+.044),
                       (right-.039,y,d+.044),(right-.016,y,d+.032),(right,y,d)],
                      .010,0xB0ABA4)
            for u in (left,right):
                self.box(u,y,d+.005,.047,.027,.010,0x8D8B83)
                self.stud(u,y,d+.011,.006,0x504F49)
        spans = ((.824,1.357),) if self.pullman and s>0 else () if self.pullman else (
            ((.091,.580),(1.580,1.910)) if s>0 else ((1.580,1.910),))
        for bottom,top in spans:
            x = s*.491
            self.pipe([(x,bottom,d),(x,bottom+.015,d+.051),(x,bottom+.036,d+.060),
                       (x,top-.036,d+.060),(x,top-.015,d+.051),(x,top,d)],.010,0xBBB9AD)
            for v in (bottom,top):
                self.box(x,v,d+.003,.027,.057,.006,0x99978D)
                self.stud(x,v,d+.007)

    def flank(self,s):
        self.window(s)
        self.lamp_well(s)
        self.beads(s)
        self.mounts(s)
        self.handles(s)
        if s<0:
            with self.m.node('guard_stowed'):
                self.safety_chains()

    def storm(self):
        """Flush cast Pullman leaf or bare stainless leaf at the back of the
        deep R68 tunnel. Four continuous curved corners seal the aperture.
        """
        d,z,j = self.d,self.door_depth,self.jamb
        pullman = self.pullman
        n = 5
        def rim(half,bottom,top,r,depth):
            return self.rim(0,(bottom+top)/2,2*half,top-bottom,r,depth,n)
        front = [self.p(u,v,d) for u,v in ((j,self.header),(-j,self.header),
                  (-j,-.18),(j,-.18)) for _ in range(n+1)]
        # Cast lip, radiused return, gasket and door in that order.
        if pullman:
            steps = ((.414,.030,2.016,.073,d,self.base),(.410,.034,2.012,.068,d-.007,0x797570),
                     (.400,.043,2.003,.064,d-.007,0x232222),(.396,.047,1.999,.062,z,self.base))
        else:
            steps = ((.408,-.060,2.003,.084,d,self.base),(.401,-.056,1.996,.078,d-.004,0x7D7F7F),
                     (.395,-.050,1.990,.075,d-.018,0x585B5A),(.378,-.037,1.984,.070,z+.046,0x696B6B),
                     (.375,-.031,1.974,.061,z+.016,0x414241),(.371,-.025,1.963,.057,z,0x252626))
        for i,(width,bot,top,r,depth,c) in enumerate(steps):
            edge=rim(width,bot,top,r,depth)
            if i==0:
                # Match the lamp and glazing stations where the jamb turns
                # upwards. A single edge would cut across the upper rake.
                backing=edge[:]
                for j0,s,ys in ((4*(n+1),1,(.245,.895)),(2*(n+1),-1,(.895,.245))):
                    front[j0:j0]=[self.p(s*j,v,d) for v in ys]
                    backing[j0:j0]=[backing[j0-1]]*2
                self.band(front,backing,c,'enamel')
            elif i==len(steps)-1:
                # The door panel follows the rake above its waist. Share
                # both midpoints with the gasket instead of spanning each
                # kink by a chord from the head to the sill.
                join=edge[:]
                for j0,s in ((4*(n+1),1),(2*(n+1),-1)):
                    join.insert(j0,self.p(s*width,.750,depth))
                    front.insert(j0,front[j0-1])
                self.band(front,join,c,'enamel')
            else:
                self.band(front,edge,c,'enamel')
            front=edge
        x,y,w,h = (0,1.446,.624,.959) if pullman else (-.029,1.426,.522,.910)
        mat = 'enamel' if pullman else 'steel'
        color = self.base if pullman else 0xAEA99F
        m = 2*(n+1)
        self.splash(-width,width,bot,.750,z,color,mat,lip=front[m:])
        front[m:] = [self.p(u,.750,z) for u in (-width,width) for _ in range(n+1)]
        def seal(offset,depth):
            return self.rim(x,y,w+2*offset,h+2*offset,.075+offset,depth,n)
        for margin,depth,c,kind in ((.035,z,color,mat),(.028,z+.002,0x6F6C69,'steel'),
                                    (.021,z+.007,TRIM,'rubber'),(.005,z+.007,INK,'rubber'),
                                    (0,z-.013,0x4C4946,'rubber')):
            part=seal(margin,depth)
            self.band(front,part,c,kind)
            front=part
        self.band([self.p(x,y,z-.013)]*len(front),front,0xFFFFFF,'glass',True)
        inner=seal(.021,z-.031)
        self.band(inner,front,TRIM,'rubber',True)
        lining = [self.p(u,v,z-.031) for u,v in (
            (j,self.header),(-j,self.header),(-j,.002),(j,.002)) for _ in range(n+1)]
        self.band(lining,inner,0xA8A7A0,'steel',True)
        for s in SIDES:
            a,b = sorted((s*.416,s*.432))
            self.panel(a,b,.005,2.019,z-.033,EDGE,'steel',True)
            self.m.quad(*(self.p(s*j,v,e) for v,e in (
                (.002,z-.031),(.002,.028),(self.header,.028),(self.header,z-.031))),self.lining)
        # Recessed inside pull at the right edge of the storm leaf.
        u = .355 if pullman else .302
        # Riding-between-cars prohibition on the narrow stile between
        # the operating window and the inner pull (see R68 car 2513).
        notice = .375 if pullman else .324
        radius = .038 if pullman else .057
        self.m.card('smee_placards',[self.p(notice+a*radius,1.443+b*radius*1.80,z-.033)
                   for a,b in ((-1,-1),(1,-1),(1,1),(-1,1))],5,(3,2),color=0x302e2d)
        self.box(u,.927,z-.034,.074,.215,.006,0x847E70)
        self.panel(u-.028,u+.028,.875,.991,z-.038,0x383634,'rubber',True)
        self.pipe([(u,.892,z-.038),(u,.906,z-.061),(u,.968,z-.061),
                   (u,.981,z-.038)],.009,0xACA593)
        for dx in (-.025,.025):
            for v in (.833,1.021):
                self.stud(u+dx,v,z-.038,.005,TRIM)
        if pullman:
            for v in self.levels:
                self.panel(-.396,.396,v-.013,v+.013,z+.002,0x92918C,'enamel')
                self.panel(-.396,.396,v-.006,v+.009,z+.005,0xCFCEC7,'enamel')
            # Two separate latch levers on the left stile.
            for v in (.660,.902):
                self.box(.349,v,z+.006,.060,.084,.011,DULL)
                self.pipe([(.350,v,z+.010),(.350,v,z+.040),(.238,v,z+.044)],.010,ALLOY)
        else:
            self.box(.298,.958,z+.006,.078,.202,.012,TRIM)
            self.box(.298,.958,z+.012,.064,.190,.006,0x655F58)
            self.pipe([(.298,.906,z+.013),(.298,.915,z+.053),
                       (.298,.993,z+.053),(.298,1.005,z+.012)],.010,ALLOY)
            self.box(0,.019,z+.014,.731,.033,.028,EDGE)
        # Keep unused sign slots in the closed sandwich of the door skin.
        self.m.sign('sign_front_service',self.p(-.215,.445,z-.017),.160,.120,(0,0,-1))
        self.m.sign('sign_front_destination',self.p(.086,.403,z-.017),.36,.09,(0,0,-1))
        self.keeper()

    def chain(self,at,count):
        """Alternating planes through each welded link of the Pullman chain."""
        for k in range(count):
            a,b = at(k/count),at((k+1)/count)
            axis = unit(sub(b,a))
            side = unit(cross(axis,(0,0,1)))
            up = cross(side,axis)
            across = scale(add(side,scale(up,1 if k%2 else -1)),.006)
            inset = scale(axis,.004)
            i,j = add(a,inset),sub(b,inset)
            start = sub(a,inset)
            self.pipe([start,add(i,across),add(j,across),add(b,inset),
                       sub(j,across),sub(i,across),start],.0036,
                      0x998E80 if k%2 else 0x72685E,'steel',4)

    def keeper(self):
        """Barriers pivot on horizontal clevises. The short middle straps are
        stainless on both types, even on the black sheathed R68 barriers.
        """
        d = self.d
        peg = .493
        if self.pullman:
            rows=((1.447,.983,.025),(.672,.647,.117))
        else:
            rows=((1.473,1.246,.019),(1.155,.915,.041),(.838,.591,.028))
        for i,(y,centre,sag) in enumerate(rows):
            for side in SIDES:
                x=side*peg
                self.box(x,y,d+.006,.070,.084,.012,0x87837C)
                self.box(x,y,d+.023,.055,.026,.032,0x635F58)
                self.pipe([(x-side*.045,y,d+.037),(x+side*.040,y,d+.037)],.008,ALLOY,caps=True)
                for v in (y-.030,y+.030):
                    self.bolt(x,v,d+.013,.007,0x4F4D43)
                def at(t):
                    return (x*(1-t),y+(centre-y)*t-4*sag*t*(1-t),
                            d+.040+.029*min(1,3*t))
                if self.pullman:
                    self.chain(at,14 if i else 17)
                else:
                    self.pipe([at(t) for t in (.065,.24,.36,.5,.76,.925)],.013,
                              0x2E2C29,'rubber')
                    for a,b in ((0,.073),(.920,1)):
                        self.pipe([at(a),at(b)],.007,ALLOY,'steel')
                        t = .065 if not a else .926
                        self.pipe([at(t-.013),at(t+.013)],.014,0x9F9A92,'steel')
            self.box(0,centre,d+.070,.037,.037,.020,0x777269)
            self.bolt(0,centre,d+.081,.008,ALLOY)
        self.box(0,(rows[0][1]+rows[-1][1])/2,d+.067,.027,
                 rows[0][1]-rows[-1][1],.008,0x9F9990)

    def underframe(self):
        # A single open stirrup on the driving side in the head-on photos.
        self.pipe([(.878,-.157,.001),(.878,-.445,.001),(.888,-.456,.001),
                   (1.124,-.456,.001),(1.134,-.445,.001),(1.134,-.157,.001)],
                  .012,0x544F46,'steel')
        self.box(1.006,-.455,.001,.271,.014,.063,0x746E61)
        self.box(-.897,-.252,.016,.386,.128,.091,0x282828)
        for i in range(4):
            x=-.897+(i-1.5)*.085
            self.box(x,-.270,.062,.062,.043,.029,0x666157)
            self.pipe([(x,-.290,.070),(x,-.324,.05),(x,-.394,-.048),
                       (x,-.409,-.148)],.014,TRIM,'rubber',5)

    def build(self):
        self.bonnet()
        self.storm()
        for s in SIDES:
            self.flank(s)
        anticlimber(self)
        self.underframe()


def refine(m,f):
    """Short Kawasaki rain lips, in place of the continuous gutter."""
    if f.code=='R68A':
        from walls import FIXED_LIGHT, end_sash_offset, gutter
        sash=FIXED_LIGHT[f.code][2]
        for s in SIDES:
            lips=[(z,f.D+.181) for z in f.door_centres(s)]
            for end in SIDES:
                lips.append((end*(f.end-end_sash_offset(f,end<0)),sash+.181))
            for z,length in lips:
                for y,width,height,color in ((-.017,.022,.022,0x868B8C),(-.002,.023,.008,BRIGHT)):
                    m.box((s*(f.x-.012),gutter(f)+y,z),(width,height,length),color)
