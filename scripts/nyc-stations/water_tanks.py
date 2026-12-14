"""Match OTI's 2022 rooftop polygons to the reduced building inventory.

Source: New York City planimetrics, WATER_TANK layer 27. Sizes,
elevations and areas in this service are US survey feet and square feet.
"""
import gzip
import json
from urllib.parse import urlencode
from urllib.request import urlopen

import numpy as np
from scipy.spatial import cKDTree
from hydrography import project

URL = 'https://services6.arcgis.com/yG5s3afENB5iO9fj/ArcGIS/rest/services/Water_Tank_2022/FeatureServer/27/query'
FT = 1200/3937


def observations(folder):
    offset = 0
    while True:
        path = folder/f'tanks-{offset}.json.gz'
        if not path.exists():
            q = urlencode(dict(where='1=1', outFields='OBJECTID,BASE_ELEVATION,TOP_ELEVATION,Shape__Area',
                               outSR=4326, orderByFields='OBJECTID', resultRecordCount=2000,
                               resultOffset=offset, f='json'))
            with urlopen(URL+'?'+q, timeout=180) as r:
                raw = r.read()
            if 'features' not in json.loads(raw):
                raise ValueError('Unexpected response from the 2022 water tank survey')
            path.write_bytes(gzip.compress(raw))
        with gzip.open(path) as f:
            page = json.load(f)
        for feature in page['features']:
            attr = feature['attributes']
            # Rings are densified circles. Exclude the repeated endpoint.
            lon, lat = np.mean(feature['geometry']['rings'][0][:-1], axis=0)
            diameter = 2*np.sqrt(attr['Shape__Area']/np.pi)*FT
            yield lon, lat, attr['BASE_ELEVATION']*FT, attr['TOP_ELEVATION']*FT, diameter
        if not page.get('exceededTransferLimit') or not page['features']:
            return
        offset += len(page['features'])


def rooftop_inventory(blocks, folder):
    rows = np.array(list(observations(folder)))
    centres = project(rows[:, :2])
    base, top, diameter = rows[:, 2:].T
    pts = blocks[:, :2]*.25
    distance, index = cKDTree(pts).query(centres, k=35)
    w, length, angle, h, ground = (blocks[index, 2:7]*[.1, .1, .001, .1, .1]).transpose(2, 0, 1)
    x, z = (centres[:, None, :]-pts[index]).transpose(2, 0, 1)
    u, v = x*np.cos(angle)+z*np.sin(angle), z*np.cos(angle)-x*np.sin(angle)
    edge = np.maximum(abs(u)-w*.5, abs(v)-length*.5)+diameter[:, None]*.44
    delta = base[:, None]-ground-h
    # A reduced rectangle can miss a real wing of the building. The
    # renderer checks the final setback and support height a second time.
    score = distance*.084 + np.maximum(0, edge)*3.25 + abs(delta-.5)
    eligible = (edge < 1.6) & (delta > -2.2) & (delta < 8.) & (distance < 143)
    eligible &= (top-base > 1.6)[:, None] & (diameter < 8.5)[:, None]
    best = np.argmin(np.where(eligible, score, np.inf), axis=1)
    valid = np.nonzero(eligible.any(axis=1))[0]
    selected = index[valid, best[valid]]
    print('Rooftop tank polygons', len(rows), 'plausible matches', len(valid), flush=True)
    dims = np.column_stack([centres[valid]-pts[selected], base[valid], top[valid], diameter[valid]])
    return list(zip(selected, np.rint(dims*10).astype('<i2')))
