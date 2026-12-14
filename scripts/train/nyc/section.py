"""Form the B Division section after assembling the shell and its fittings.

The upper sheet leans inward. The R211 also narrows below the waist.
Split faces at their intersection before rotating the window band. Long
triangles spanning the bend otherwise bridge the crease and hide the trim.
"""
from math import atan, cos, sin, tan
from mesh import Primitive, unit
from r211_section import roof_weight


def projector(f):
    """Map a shell point and its normal into the finished car section."""
    angle = atan(f.slope)
    c, b = cos(angle), sin(angle)
    belt = f.F + f.waist
    outer = f.x
    if f.new and f.cab:
        from r211 import JAMB, RAKE
        sweep = tan(RAKE)

    def place(p, n, upper):
        x,y,z = p
        u = abs(x)
        if u <= .67 or (y < f.F-.180001 if f.new else y <= f.F):
            return p,n
        side = 1 if x > 0 else -1
        # The R211's rounded eave starts just above the clear door opening.
        # Keep the face of the door, the cove and the liner at full height.
        if f.new and y>f.F+2.02 and u>f.inner:
            drop = .080*min(1., (u-f.inner)/.10)*min(1., (y-f.F-2.02)/.122)
            y -= drop
        dx,dy = u-outer, y-belt
        # Rotate the complete recess, glass, sliding leaves and cove as
        # a unit. Fade at the liner and the roof deck toward the aisle.
        inner,full = outer-.54, outer-.34
        k = max(0., min(1., (u-inner)/(full-inner)))
        # Spread the roof transition over the curve of the shoulder.
        if f.old and y>f.F+2.16:
            r = min(1.,(u-.67)/(outer-.67))
            k += min(1.,(y-f.F-2.16)/.085)*(r*r*(3-2*r)-k)
        elif y > f.F+2.25:
            if f.new:
                roof = min(1.,(y-f.F-2.25)/.018)
                roll = roof_weight(u)
            else:
                roof = min(1.,(y-f.F-2.25)/.025)
                r = min(1.,(u-.67)/(outer-.815))
                roll = r*r*(3-2*r)
            k += roof*(roll-k)
        # The hard-shell passage has two rigid, full-depth cabinets.
        # Keep their faces and number plates flat all the way to the jamb.
        passage = f.code=='R211T' and (not f.cab or z>0) and abs(z)>=f.end-.630
        if (passage or abs(z) >= f.end-.09 or (f.new and f.cab and z < -f.end+.26)
                or (f.old and f.cab and z <= -f.end+.17)):
            # Keep the roll and window flat, then return to the usual roof
            # section above the glass. The liner ends inside the corner.
            inner = 1.23 if f.old or f.new else 1.08
            corner = max(0.,min(1.,(u-inner)/(outer-.045-inner)))
            if f.new and f.cab and z<0:
                # Follow the swept seam in plan. Blending by height across
                # the bright eyebrow pinches the arch above each windshield.
                behind = z+f.end-max(0.,u-JAMB)*sweep
                # The glass and route disk remain in their common plane.
                head = max(0.,min(1.,(y-f.F-1.98)/.155))
                t = head*max(0.,min(1.,(behind+.09)/.09))
            else:
                t = max(0.,min(1.,(y-f.F-1.98)/.155))
            k = corner+(k-corner)*t*t*(3-2*t)
        elif f.cab and abs(z-f.start)<.065 and y < f.F+1.85:
            # The transverse partition carries two rigid poster frames.
            k = max(0.,min(1.,(u-outer+.19)/.10))
        if k == 0:
            return p,n
        nx,ny,nz = n
        if upper:
            # True rotation preserves sign and window aspect ratios.
            du,dv = (c-1)*dx-b*dy, b*dx+(c-1)*dy
            nx,ny = nx+k*((c-1)*nx-side*b*ny),ny+k*((c-1)*ny+side*b*nx)
        else:
            # Meet the upper sheet at the belt. Carry the lower pitch down
            # through the valance, then attach the horizontal steps separately.
            t = (y-f.F)/f.waist
            du,dv = t*(c-1)*dx + f.lower_slope*dy,t*b*dx
            nx,ny = nx-side*k*t*b*ny,ny-side*k*f.lower_slope*nx
        return (x+side*k*du,y+k*dv,z),unit((nx,ny,nz))

    return place


def form(m, f):
    belt,outer = f.F+f.waist,f.x
    place = projector(f)
    for name, parts in m.nodes.items():
        # A sliding leaf translates only in Z. Keep its calibrated pivot
        # independent of the cross-section, and move attached signs with it.
        if name in m.pivots and not name.startswith('door_'):
            p = m.pivots[name]
            m.pivots[name] = place(p,(0,1,0),p[1]>=belt)[0]
        split = name=='body' or name.startswith(('door_', 'indicator_inner_', 'indicator_edge_'))
        for mat,source in parts.items():
            out = Primitive()
            verts = list(source.vertices)
            heights = [p[1]-belt for p,n,color,uv in verts]
            remap = []
            for i,(p,n,color,uv) in enumerate(verts):
                pos,norm = place(p,n,heights[i]>=0)
                remap.append(out.vertex(pos,norm,color,uv))
            if not split:
                out.indices = [remap[j] for j in source.indices]
                parts[mat] = out
                continue

            def cut(i,j,upper):
                if heights[i]>0:
                    i,j = j,i
                t = -heights[i]/(heights[j]-heights[i])
                p,n,col,uv = verts[i]
                q,o,_,_ = verts[j]
                cross = (p[0]+t*(q[0]-p[0]),belt,p[2]+t*(q[2]-p[2]))
                normal = unit(tuple(a+t*(d-a) for a,d in zip(n,o)))
                return out.vertex(*place(cross,normal,upper),col,uv)

            for start in range(0,len(source.indices),3):
                ids = source.indices[start:start+3]
                a,d,e = ids
                lo,hi = min(heights[a],heights[d],heights[e]),max(heights[a],heights[d],heights[e])
                if not (lo < -1e-8 and hi > 1e-8) or all(abs(verts[i][0][0])<=outer-.54 for i in ids) or verts[a][3] is not None:
                    out.indices.extend((remap[a],remap[d],remap[e]))
                    continue
                for upper in (False,True):
                    poly = []
                    prev = ids[-1]
                    for i in ids:
                        if heights[i]*heights[prev]<0:
                            poly.append(cut(prev,i,upper))
                        if heights[i]==0 or (heights[i]>0)==upper:
                            poly.append(remap[i])
                        prev = i
                    for j in range(2,len(poly)):
                        out.indices.extend((poly[0],poly[j-1],poly[j]))
            m.count += (len(out.indices)-len(source.indices))//3
            parts[mat] = out
