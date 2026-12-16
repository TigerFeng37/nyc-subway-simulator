"""Station all routes on their own GTFS shapes in local Mercator metres.

Keep the small set of independently traced Manhattan track distances,
including the crossing to Williamsburg. Map points retain GTFS positions.
"""
import bisect, math
from itertools import accumulate

lex=dict(zip('629 630 631 632 633 634 635 636 637 638 639 640'.split(),
             [-1430,-742,0,808,1162,1556,2210,2838,3376,3834,4266,5010]))
bmt=dict(zip('R11 R13 R14 R15 R16 R17 R18 R19 R20 R21 R22'.split(),
             [-3218,-2642,-1810,-1204,-578,0,458,926,1554,2188,2980]))
canarsie=dict(zip('L01 L02 L03 L05 L06 L08 L10'.split(),[-560,0,584,1030,1464,4054,4740]))
# Active local platforms alongside a non-stopping track. Exclude crossings,
# hidden levels and parallel stations beyond a continuous tunnel wall.
passes={}
def passing(routes,ids):
    for r in routes.split():passes.setdefault(r,[]).extend(ids.split())
passing('2 3','121 122 124 125 126 129 130 131 133 134 135 136')
passing('4 5','623 624 632 633 634 636 637 638 639 233 236')
passing('4','248 249')
passing('6X','609 610 611 612 614 615 616 617 618')
passing('7X','706 708 709')
passing('A A2','A14 A16 A17 A18 A19 A20 A21 A22 A25 A30 A33 A43 A44 A45 A47 A49 A50 A52 A53 A54')
passing('B','D27 D29 D30 D32 D33 D34 D37 D38')
passing('D','A14 A16 A17 A18 A19 A20 A21 A22 R30 R32 R33 R34 R35')
passing('E F FX','G09 G10 G11 G12 G13 G15 G20')
passing('E','F05 F07')
passing('FX','F21 F22 F23')
passing('Z','J13 J16 J19 J22 J29 J31 M12 M13 M14')
passing('N Q','R18 R19 R21 R22')
passing('N','R30 R32 R33 R34 R35 R39 R40')
passing('Q','R15')

def project(x,y):
    radius=6378137*math.cos(math.radians(40.735))
    return radius*math.radians(x+73.99),radius*(math.asinh(math.tan(math.radians(40.735)))-math.asinh(math.tan(math.radians(y))))

def nearest(pts,dist,p):
    best=float('inf')
    for i,(a,b) in enumerate(zip(pts,pts[1:])):
        length=math.dist(a,b)
        if length<.001:continue
        x,y=b[0]-a[0],b[1]-a[1]
        t=max(0,min(1,((p[0]-a[0])*x+(p[1]-a[1])*y)/(length*length)))
        error=math.hypot(p[0]-a[0]-x*t,p[1]-a[1]-y*t)
        if error<best:
            result=dist[i]+length*t
            best=error
    return result,best

def compile_geometry(stops,routes,shapes):
    result={}
    for route,ids in routes.items():
        pts=[project(*p) for p in shapes[route]]
        xy=lambda i:project(stops[i]['lon'],stops[i]['lat'])
        if math.dist(pts[0],xy(ids[0]))>30:pts.insert(0,xy(ids[0]))
        if math.dist(pts[-1],xy(ids[-1]))>30:pts.append(xy(ids[-1]))
        dist=list(accumulate((math.dist(a,b) for a,b in zip(pts,pts[1:])),initial=0))
        pos={k:nearest(pts,dist,xy(k)) for k in ids+passes.get(route,[])}
        keys=sorted(pos,key=lambda k:pos[k][0])
        assert list(filter(lambda k:k in ids,keys))==ids,(route,keys)
        # Reconcile schematic platform-centre markers with the nearer rail.
        ref=lex if route in ['4','5','6','6X'] else canarsie if route=='L' else (
            {**bmt,'Q01':3778,'R23':3612} if route in ['R','W','N','Q'] else {})
        anchors=[k for k in keys if k in ref]
        origin=ref[anchors[0]]-round(pos[anchors[0]][0]/2)*2 if anchors else None
        marks=[]
        for i,k in enumerate(keys):
            d,e=pos[k]
            if anchors and k in ref:
                at=ref[k]-origin
            elif anchors and i>keys.index(anchors[-1]):
                at=ref[anchors[-1]]-origin+round((d-pos[anchors[-1]][0])/2)*2
            else:at=round(d/2)*2
            if i==0:at=0
            if marks and at-marks[-1][1]<246:print('Review short link',route,k,at-marks[-1][1])
            if e>97:print('Review offset',route,k,round(e))
            marks.append([k,at])
        # Preserve every bend. Distance remapping keeps the dot on the map
        # at the platform while the cab follows the fitted tangent profile.
        base=[pos[k][0] for k in keys]
        def station(d):
            i=min(len(marks)-2,max(0,bisect.bisect_right(base,d)-1))
            return marks[i][1]+(marks[i+1][1]-marks[i][1])*(d-base[i])/(base[i+1]-base[i])
        path=[]
        for (x,y),d in zip(pts,dist):
            t=station(d)
            if (path and t<=path[-1][2]+.005) or t<-.01 or t>marks[-1][1]+.01:continue
            path.append([round(x,2),round(y,2),round(t,2)])
        assert len(path)>=2
        result[route]=dict(marks=marks,path=path,origin=origin)
    return result
