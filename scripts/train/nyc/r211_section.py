"""R211 transverse mould line in metres, before the side panels are pitched."""
from functools import lru_cache
from math import sqrt
from mesh import unit


def roof_weight(x):
    """Ease the upper panel rotation into the ribbed centre sheet."""
    r = min(1., max(0., (x-.88)/.42))
    return r*r*(3-2*r)


def crown_drop(f, x):
    return _fall(x, f.x, f.H-f.F-f.waist, f.slope)


@lru_cache(maxsize=512)
def _fall(x, outer, rise, slope):
    """Invert the upper sheet rotation for the drawn transverse arch.

    The curve in the elevation is measured at the finished horizontal
    position. Solve for the corresponding height on the unfolded sheet.
    Each iteration changes the correction by less than a tenth of the last.
    """
    if x<=.88:
        return .169*x*x + .020*x**4
    if x>outer-.10:
        # Short cantrail roll into the top of the side sheet.
        drop = _fall(outer-.10,outer,rise,slope)
        t = min(1.,(x-outer+.10)/.10)
        return drop + (.370-drop)*(1-sqrt(max(0.,1-t)))
    w = roof_weight(x)
    c = 1/sqrt(1+slope*slope)
    b = c*slope
    drop = .2
    for _ in range(5):
        dx,dy = x-outer,rise-drop
        u = x+w*((c-1)*dx-b*dy)
        drop = .169*u*u + .020*u**4 + w*(b*dx+(c-1)*dy)
    return drop


def roof_point(f, point, normal):
    """Carry the deck grooves and hatch recesses around the new crown.

    The roof blank is a quarter ellipse joined to a level centre sheet.
    Remove only its original rise. Preserve the local rib and cover depths.
    Both end castings have their own lofts outside the two deck seams.
    """
    x,y,z = point
    u = abs(x)
    spring = f.H-.37
    if y<=spring or abs(z)>f.end+1e-7:
        return point,normal
    a = max(0., (u-f.x+.38)/.38)
    rise = .37*sqrt(max(0., 1-a*a))
    # Ignore lights, the headliner and other fittings below the skin.
    if y < spring+rise-.056:
        return point,normal
    delta = .37-crown_drop(f,u)-rise
    nx,ny,nz = normal
    if abs(ny)>.01:
        # Transform the old normal by the change in local roof gradient.
        old = .37**2*a/(.38*max(.001,rise))
        slope = (crown_drop(f,u+.0001)-crown_drop(f,u-.0001))/.0002
        nx += (1 if x>0 else -1)*ny*(slope-old)
    return (x,y+delta,z),unit((nx,ny,nz))


def thresholds(m, f):
    """Provide a level step between the inset lower wall and platform edge."""
    for side in (-1,1):
        edge = f.threshold/2
        inset = f.waist*f.lower_slope
        for z in f.door_centres(side):
            m.box((side*(edge-inset/2),f.F-.034,z),(inset,.068,f.D),0x9DA4A9)
            m.box((side*(edge-inset*.52),f.F+.001,z),(inset*.48,.002,f.D-.012),
                  0x72787C,'steel')
