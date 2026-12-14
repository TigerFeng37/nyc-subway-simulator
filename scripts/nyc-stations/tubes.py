"""Measure distances to each river bank from the preceding station.

Use the simulator's published-direction stationing and NYC hydrography.
Offline design aid for src/nyc-tubes.ts. Same dependencies as hydrography.py.
"""
import json

import numpy as np
import shapely as sh

from hydrography import CACHE, DATA, WINDOWS, survey

REGIONS = {
    'harlem': ((-73.948, -73.915, 40.800, 40.838, .8),
               ['2:222/224', '4:416/621', '6:619/621', 'B:D11/D12']),
    'midtown': ((-73.982, -73.927, 40.725, 40.775, .8),
                ['7:721/723', 'E:F09/F11', 'G:G24/G26', 'N:R09/R11',
                 'R:G21/R11', 'M:B04/B06', 'M:B06/B08']),
    'manhattan': (WINDOWS['manhattan'], ['2:230/231', '4:420/423',
                                         'A:A38/A40', 'F:F16/F18', 'R:R27/R28']),
    'williamsburg': (WINDOWS['williamsburg'], ['L:L06/L08']),
}


def measure(paths, water, leg):
    route, key = leg.split(':')
    a, b = key.split('/')
    row = paths[route]
    origin, end = [dict(row['marks'])[id] for id in (a, b)]
    path = np.array(row['path'])
    at = np.r_[origin, path[(path[:, 2] > origin) & (path[:, 2] < end), 2], end]
    points = np.stack([np.interp(at, path[:, 2], path[:, i]) for i in [0, 1]], axis=1)
    line = sh.LineString(points)
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(points, axis=0).T))]
    segments = []
    for g in sh.get_parts(line.intersection(water)):
        if g.length <= 10:
            continue
        x = [line.project(sh.Point(g.coords[i])) for i in [0, -1]]
        segments.append([float(v) for v in np.round(np.interp(x, d, at)-origin, 1)])
    print(f'{leg:12}  {end-origin:5.0f} m    {segments}')


if __name__ == '__main__':
    CACHE.mkdir(exist_ok=True, parents=True)
    paths = json.loads((DATA/'nyc-paths.json').read_text())
    for region, (window, pairs) in REGIONS.items():
        water, box, tolerance = survey(region, window)
        for leg in pairs:
            measure(paths, water, leg)
