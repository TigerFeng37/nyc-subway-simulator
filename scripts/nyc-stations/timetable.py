"""Typical weekday runs on the same GTFS patterns used for the atlas.

The schedule usually has identical departure and arrival timestamps. The
service simulation takes a short dwell from the stop-to-stop time and
respects the train's speed and acceleration when allocating the rest.
"""
import csv
import io
import itertools
import statistics
import zipfile
from collections import defaultdict
from atlas import CACHE, services, write


def seconds(t):
    h, m, s = map(int, t.split(':'))
    return h*3600 + m*60 + s


def timings():
    gtfs = zipfile.ZipFile(CACHE / 'nyc.zip')
    def read(name):
        f = io.TextIOWrapper(gtfs.open(name+'.txt'), encoding='utf-8-sig')
        return csv.DictReader(f)

    choices = {shape: line for line, shape in services.items()}
    selected = {r['trip_id']: choices[r['shape_id']] for r in read('trips')
                if r['shape_id'] in choices and r['service_id'] == 'Weekday'}
    calls = defaultdict(list)
    elapsed = defaultdict(lambda: defaultdict(list))
    for trip, rows in itertools.groupby(read('stop_times'), lambda row: row['trip_id']):
        if trip not in selected:
            continue
        route = selected[trip]
        events = [(row['stop_id'][:-1], seconds(row['departure_time'])) for row in rows]
        calls[route].append(events[0][1])
        for (a, start), (b, end) in zip(events, events[1:]):
            if end > start:
                elapsed[route][a+'/'+b].append(end-start)
    result = {}
    for route, times in calls.items():
        times.sort()
        typical = [b-a for a,b in zip(times, times[1:])
                   if 6*3600 <= a < 20*3600 and 60 <= b-a <= 2400]
        headway = statistics.median(typical or [b-a for a,b in zip(times, times[1:])])
        result[route] = dict(trips=len(times), headway=round(headway),
            times={k:round(statistics.median(v)) for k,v in elapsed[route].items()})
    assert set(result) == set(services)
    return result


if __name__ == '__main__':
    write('nyc-timetable', timings())
