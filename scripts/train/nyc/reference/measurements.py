"""Export both mesh walls and the visible side of each source drawing."""
from hashlib import sha256
from catalog import ART, FLEET, NOTES
from layouts import MANIFEST, layout, geometry, combined_photos, side_photo
import json

OUT=ART/'NYC-Door-Window-Comparison.json'
REVISED=ART/'NYC-Revised-Measurements.json'

def model_row(code,kind):
    path=FLEET/MANIFEST[code][kind]
    measurements={}
    for side in ['L','R']:
        m=geometry(code,kind,side)
        assert m['side']==side
        # Fixed pane extents are taken from the triangulated glass, not the
        # full trim ring and not the available free area below a rollsign.
        centers=m['centers']
        measurements[side]=dict(
            door_center_z_m=centers,opening_width_m=m['opening'],
            door_intervals_m=[round(b-a,6) for a,b in zip(centers,centers[1:])],
            door_pane_width_height_m=m['leaf'],fixed_glass_z_intervals_m=m['windows'],
            fixed_glass_widths_m=m['widths'],sign_center_z_m=m['sign'])
    return dict(file=MANIFEST[code][kind],sha256=sha256(path.read_bytes()).hexdigest(),
                pitch_m=m['length'],body_width_m=m['width'],threshold_width_m=m['thresholdWidth'],
                walls=measurements)

def comparison(code):
    data=layout(code)
    cars={}
    for i,kind in enumerate(['cab','coach']):
        m=data[kind]
        ref=data['reference'][kind]
        door=data['doorSpec']
        step=data['coachPitch' if i else 'pitch']
        assert len(m['centers'])==door['pairs'] and abs(m['opening']*1000-door['mm'])<.5
        model=model_row(code,kind)
        for wall in model['walls'].values():
            assert len(wall['door_center_z_m'])==door['pairs']
            assert abs(wall['opening_width_m']*1000-door['mm'])<.5
        def u(z):
            return round(.5+(1 if m['side']=='L' else -1)*z/m['length'],5)
        projected=sorted(u(z) for z in m['centers'])
        glass=sorted(u(.5*(a+b)) for a,b in m['windows'])
        sign=u(m['sign'])
        diff=None
        if ref:
            def offsets(values,targets):
                return [round(a-b,5) for a,b in zip(values,targets,strict=True)]
            diff=dict(extra_body_windows=len(glass)-len(ref['windows']),
                      door_center_delta_fraction=offsets(projected,ref['doors']),
                      window_center_delta_fraction=offsets(glass,ref['windows']) if len(glass)==len(ref['windows']) else None,
                      sign_center_delta_fraction=round(sign-ref['sign'],5) if ref['sign'] is not None else None)
        cars[kind]=dict(model=model,reference_scan=ref,
            model_projection=dict(side=m['side'],doors=projected,windows=glass,sign=sign),
            door_spacing=step,model_minus_drawing=diff,
            count_from_photo=4 if code=='R179' and kind=='cab' else None,
            observation=data['notes'][i])
    return dict(door_specification=data['doorSpec'],cars=cars,
                photo_note=data['notes'][2],key_photo=side_photo(code)['url'],
                photos=[p['url'] for p in combined_photos(code)])

def build(path=OUT):
    export=dict(
        project='NYC Subway Sim',date='2026-12-13',
        definitions={
            'door_specification':'Door count in pairs per side. Width is the clear opening in inches and millimeters.',
            'origin':'Local model midpoint. Negative Z points toward the cab. L and R face negative Z. Units are meters unless marked otherwise.',
            'model':'Pitch is the spacing between car centers. Body width and width over the thresholds are separate dimensions. An older export may omit the threshold width.',
            'door_spacing':'Door centers retain their exported precision. Each interval runs from one seam to the next. Printed comparisons use the first interval from the No. 1 end. Scaled comparisons use the mean interval for the selected car role.',
            'glass':'One fixed opening per side frame, including a cab sash. Intervals exclude end-wall and door-leaf glass. The modeled pane can be partly covered by a sign. Door pane height follows the slope of the glass.',
            'reference_scan':'NYCT Revenue and Non-Revenue Car Drawings via nycsubway.org. Rect is [left, top, right, bottom] in original pixels. Shared indicates a single sheet elevation used for both models.',
            'projection':'Normalized horizontal fractions, left to right in the unmirrored drawing. Doors are pair seams, windows are body-glass centers and sign is the signed window center. The model spans one car pitch.',
            'limits':'Fractional offsets compare visible positions only. A scan may show a different length datum or vertical scale. Do not convert normalized offsets directly to manufacturing coordinates.',
            'evidence':'Printed uses dimension labels. Scaled uses the span between the first and last door seams and the labeled length. Proxy is the R142A sheet shown for R188. Null indicates no matching drawing or no marked sign.',
            'model_minus_drawing':'Positive deltas mean farther right in the displayed view. Window centers are paired only when counts agree. A shared sheet does not certify coach-specific details.'
        },
        fleet={code:comparison(code) for code in NOTES})
    path.write_text(json.dumps(export,indent=2,ensure_ascii=False)+'\n')
    print(path,len(export['fleet']),'configurations, 64 side walls')

if __name__=='__main__':
    import argparse
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--revised',action='store_true',help='Keep the original measurements alongside the revision')
    build(REVISED if parser.parse_args().revised else OUT)
