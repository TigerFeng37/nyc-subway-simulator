"""Canarsie Yard, including the diagonal spur surviving in the old fan.

© OpenStreetMap contributors, ODbL 1.0. Run with the platforms.py
environment and its cached city extract. The through tracks and scissors
are drawn by the simulator. Store yard geometry in local decimetres.
"""
import json
import numpy as np
from platforms import DATA, scan
from hydrography import project


def survey():
    ways = {}
    for number, tags, points in scan():
        if tags.get('service') != 'yard' or len(points) < 2:
            continue
        xy = project(np.array(points)) - [7435.5, 9828.1]
        # u toward Rockaway Parkway, w east of the terminal axis.
        uw = xy @ np.array([[-.416, .90937], [.90937, .416]])
        if np.all((-540 < uw[:, 0]) & (uw[:, 0] < 90) &
                  (-2 < uw[:, 1]) & (uw[:, 1] < 172)):
            ways[number] = np.rint(uw * 10).astype(int).tolist()

    # Stop at the points adjoining the station approach. Two through
    # crossovers are reproduced in nyc-station-points.ts.
    del ways[51864958], ways[51864959]
    toe = ways[51864938][0]
    trunk = ways[51864949]
    ways[51864949] = trunk[:trunk.index(toe) + 1]
    for road in [797157485, 797157486]:
        # The middle track is split into three OSM ways.
        first = ways[51864947]
        next_part = ways.pop(road)
        assert next_part[-1] == first[0]
        ways[51864947] = next_part[:-1] + first

    result = []
    for number, points in sorted(ways.items()):
        if points[0][0] > points[-1][0]:
            points.reverse()
        result.append([number] + [n for p in points for n in p])
    return result


if __name__ == '__main__':
    (DATA / 'nyc-canarsie-yard.json').write_text(
        '[\n' + ',\n'.join(json.dumps(road, separators=(',', ':')) for road in survey()) + '\n]\n')
