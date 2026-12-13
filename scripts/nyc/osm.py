"""OpenFreeMap vector tiles (OpenMapTiles schema, OSM data under ODbL) for the
NYC build scripts. Tiles are cached under .cache/nyc/ofm.

Overpass and Geofabrik are not needed: the z14 tiles carry subway and rail
centrelines with their tunnel/bridge state and layer, platforms, water and
building footprints with heights.
"""
from __future__ import annotations
import math, os, time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import requests
import mapbox_vector_tile

ROOT = Path(__file__).resolve().parents[2]
CACHE = Path(os.getenv('RAIL_CACHE', ROOT / '.cache' / 'nyc')) / 'ofm'
EXTENT = 4096

# Local Mercator origin. Keep in sync with build_network.py and src/city.ts.
LON0, LAT0 = -73.94, 40.72
R = 6378137.0
SCALE = R * math.cos(math.radians(LAT0))
OX = SCALE * (math.pi + math.radians(LON0))
OY = SCALE * (math.pi - math.asinh(math.tan(math.radians(LAT0))))

_template: str | None = None
def template() -> str:
    global _template
    if _template is None:
        _template = os.getenv('OFM_TILES') or requests.get('https://tiles.openfreemap.org/planet', timeout=30).json()['tiles'][0]
    return _template

def tile_size(z: int) -> float:
    return 2 * math.pi * SCALE / (1 << z)

def tile_of(x: float, y: float, z: int) -> tuple[int, int]:
    """Tile containing local metres (x east, y south)."""
    s = tile_size(z)
    return int((x + OX) // s), int((y + OY) // s)

def to_local(z: int, tx: int, ty: int, px: float, py: float) -> tuple[float, float]:
    s = tile_size(z)
    return (tx + px / EXTENT) * s - OX, (ty + py / EXTENT) * s - OY

def download(t: tuple[int, int, int]) -> Path:
    z, x, y = t
    name = CACHE / f'{z}_{x}_{y}.pbf'
    if name.exists(): return name
    name.parent.mkdir(parents=True, exist_ok=True)
    for i in range(5):
        try:
            r = requests.get(template().format(z=z, x=x, y=y), timeout=40)
            if r.status_code == 429:
                time.sleep(int(r.headers.get('Retry-After', 20))); continue
            if r.status_code == 404:
                name.write_bytes(b''); break
            r.raise_for_status()
            tmp = name.with_suffix('.tmp'); tmp.write_bytes(r.content); tmp.replace(name)
            break
        except requests.RequestException:
            if i == 4: raise
            time.sleep((i + 1) * 3)
    return name

def fetch_all(tiles, workers=6, label='tiles'):
    tiles = sorted(set(tiles))
    todo = [t for t in tiles if not (CACHE / f'{t[0]}_{t[1]}_{t[2]}.pbf').exists()]
    if todo:
        print(f'Downloading {len(todo)} of {len(tiles)} {label}', flush=True)
        with ThreadPoolExecutor(workers) as pool:
            for i, _ in enumerate(pool.map(download, todo)):
                if i % 100 == 99: print(' ', i + 1, flush=True)
    return tiles

def decode(t: tuple[int, int, int]) -> dict:
    data = download(t).read_bytes()
    if not data: return {}
    return mapbox_vector_tile.decode(data, default_options={'y_coord_down': True})

def rings(geom) -> list[list[tuple[float, float]]]:
    """Outer and inner rings of a (Multi)Polygon, or the parts of a (Multi)LineString."""
    t, c = geom['type'], geom['coordinates']
    if t == 'LineString': return [c]
    if t in ('MultiLineString', 'Polygon'): return c
    if t == 'MultiPolygon': return [r for poly in c for r in poly]
    return []

def polygons(geom) -> list[list[list[tuple[float, float]]]]:
    t, c = geom['type'], geom['coordinates']
    if t == 'Polygon': return [c]
    if t == 'MultiPolygon': return c
    return []
