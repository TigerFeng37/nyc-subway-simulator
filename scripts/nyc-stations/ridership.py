"""Collect NYC paid entries by station complex and New York local hour.

Use the same 21 autumn days for every complex. Keep mobile-friendly
hourly profiles in the app and the three raw aggregates in ignored cache.
No route or passenger trajectory is inferred from a single fare payment.
"""
from collections import defaultdict
from datetime import date, timedelta
import json
from urllib.parse import urlencode
from atlas import CACHE, DATA, fetch, write

SOURCE = 'https://data.ny.gov/resource/5wq4-mkjj.json'
# Skip Columbus Day week. Whole weeks before the end of daylight saving time.
WEEKS = ['2026-09-26', '2026-10-03', '2026-10-17']


def week(start):
    end = date.fromisoformat(start) + timedelta(days=7)
    hour = 'date_extract_hh(transit_timestamp)'
    dow = 'date_extract_dow(transit_timestamp)'
    query = urlencode({
        '$select': f'station_complex_id as id,{hour} as hour,{dow} as dow,sum(ridership) as riders',
        '$where': f"transit_timestamp >= '{start}T00:00:00' and transit_timestamp < '{end}T00:00:00'",
        '$group': f'station_complex_id,{hour},{dow}',
        '$order': 'station_complex_id,hour,dow',
        '$limit': '90000',
    })
    path = fetch(CACHE / f'entries-{start}.json', SOURCE + '?' + query)
    rows = json.loads(path.read_text())
    assert 65000 < len(rows) < 90000, (path, len(rows))
    return rows


def aggregate():
    stops = json.loads((DATA / 'nyc-atlas.json').read_text())['stops']
    valid = {s['complexId'] for s in stops.values()}
    sums = defaultdict(lambda: [0] * 48)
    for start in WEEKS:
        for row in week(start):
            # The Roosevelt Island tram uses the fare system too.
            if row['id'] in valid:
                slot = int(row['hour']) + (24 if int(row['dow']) in (0, 6) else 0)
                sums[row['id']][slot] += float(row['riders'])
    # An absent hour contributes zero, e.g. during station work. St George
    # and Tompkinsville are the only SIR stations with turnstiles.
    assert valid - sums.keys() == {s['complexId'] for s in stops.values()
                                    if s['division'] == 'SIR' and s['gtfs'] not in ('S30', 'S31')}
    return {k: [round(n / (len(WEEKS) * (5 if i < 24 else 2))) for i, n in enumerate(sums[k])]
            for k in sorted(sums, key=int)}


if __name__ == '__main__':
    write('nyc-ridership', aggregate())
