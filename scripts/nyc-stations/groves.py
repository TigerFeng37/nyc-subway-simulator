"""Place groups of trees beyond the street inventory, from NYC land cover.

Work directly on the public 2017 OTI archive, not an aerial photograph.
No source rasters are shipped. Rebuilding needs NumPy, scipy and pyproj.
"""
from pathlib import Path
from zipfile import ZipFile
import argparse
import gzip
import math
import shutil
import struct
from urllib.request import urlopen

import numpy as np
from pyproj import Transformer
from scipy import ndimage

ROOT = Path(__file__).resolve().parents[2]
COVER = 'https://data.cityofnewyork.us/api/views/he6d-2qns/files/64c49dc7-c17f-43db-a4e3-669a28f73234?download=true'
CACHE = ROOT/'artifacts/station-work/districts'
WIDTH, HEIGHT = 310844, 314414
# Single-band, 8 bit HFA with 64x64 blocks. The original six-inch grid is
# in Long Island US survey feet, EPSG 2263. Aggregate to four-foot cells.
NX, NY = math.ceil(WIDTH/64), math.ceil(HEIGHT/64)
LEFT, TOP, FEET = 912286.93, 273618.3, 4
STEP = FEET*1200/3937


def aggregate(folder):
    path = folder/'canopy-grid.npy'
    if path.exists():
        return np.load(path, mmap_mode='r')
    cover = folder/'Land_Cover.zip'
    if not cover.exists():
        tmp = cover.with_suffix('.part')
        with urlopen(COVER, timeout=120) as response, tmp.open('wb') as f:
            shutil.copyfileobj(response, f, 1048576)
        tmp.replace(cover)
    # Read the raster in scan order. Avoid expanding the 130 GB archive
    # to disk, including the unneeded overview and sidecar files.
    with ZipFile(cover) as archive:
        record = archive.getinfo('Land_Cover/NYC_2017_LiDAR_LandCover.ige')
        with archive.open(record) as raster:
            header = raster.read(69+NY*math.ceil(NX/8))
            assert header.startswith(b'ERDAS_IMG_EXTERNAL_RASTER')
            assert struct.unpack_from('<5i', header, 27) == (1, WIDTH, HEIGHT, 64, 64)
            assert record.file_size == len(header)+NX*NY*4096
            temp = path.with_suffix('.tmp')
            dest = np.lib.format.open_memmap(temp, mode='w+', dtype='u1', shape=(NY*8, NX*8))
            for j in range(NY):
                row = np.frombuffer(raster.read(NX*4096), 'u1').reshape(NX, 64, 64)
                # Class 1 is tree canopy. Count four interior samples in
                # each aggregate cell before finding crown interiors.
                count = sum((row[:, y::8, x::8] == 1).astype('u1') for y in (2, 6) for x in (2, 6))
                dest[j*8:j*8+8] = count.transpose(1, 0, 2).reshape(8, -1)
                if j % 500 == 0:
                    print('Reading canopy', j, '/', NY, flush=True)
            del dest
            temp.replace(path)
    return np.load(path, mmap_mode='r')


def rail_samples():
    """Samples for the canopy crop, including parks without buildings."""
    import json
    atlas = json.loads((ROOT/'src/data/nyc-atlas.json').read_text())['stops']
    paths = json.loads((ROOT/'src/data/nyc-paths.json').read_text())
    samples = []
    for route in paths.values():
        xy = np.asarray(route['path'])
        for (a, d), (b, z) in zip(route['marks'], route['marks'][1:]):
            if (all(atlas[i]['structure'] == 'Subway' for i in (a, b)) and
                    (a, b) not in (('D22', 'R30'), ('Q01', 'R30'))):
                continue
            u = np.arange(d-80, z+80, 42)
            samples.append(np.stack([np.interp(u, xy[:, 2], xy[:, i]) for i in (0, 1)], axis=1))
    return np.unique(np.rint(np.concatenate(samples)), axis=0)


def crowns(grid):
    """Bounded-memory medial peaks in the canopy near outdoor rights of way."""
    from scipy.spatial import cKDTree
    rail = cKDTree(rail_samples())
    scale = math.cos(math.radians(40.735))
    longitude = 6378137*math.radians(-73.99)
    latitude = 6378137*math.asinh(math.tan(math.radians(40.735)))
    web = Transformer.from_crs(2263, 3857, always_xy=True)

    def project(col, row):
        x, y = web.transform(LEFT+(col+.5)*FEET, TOP-(row+.5)*FEET)
        return (x-longitude)*scale, (latitude-y)*scale

    # Work on overlapping 624 m tiles with a fixed owner for every
    # interior point. A large, continuous stand has several local maxima.
    side, rind, radius = 512, 24, 646
    chunks = []
    for j in range(0, len(grid), side):
        for i in range(0, grid.shape[1], side):
            if rail.query(project(i+side/2, j+side/2))[0] > radius+side*STEP*.72:
                continue
            a, b = max(0, j-rind), max(0, i-rind)
            pixels = grid[a:j+side+rind, b:i+side+rind]
            if not np.any(pixels):
                continue
            mask = ndimage.gaussian_filter(pixels.astype('f4'), 1.12) >= 1.84
            dist = ndimage.distance_transform_edt(mask)
            # Resolve plateaus deterministically. Varying the upper bound
            # also finds several canopy tops in extensive woodland.
            rr, cc = np.indices(dist.shape, dtype='int32')
            phase = ((cc+b)*2237 ^ (rr+a)*27011) % 997
            rank = np.minimum(dist, 5.62)+phase*.00013
            keep = (rank == ndimage.maximum_filter(rank, 9)) & (dist > 2.02)
            row, col = np.where(keep)
            keep = (row+a >= j) & (row+a < j+side) & (col+b >= i) & (col+b < i+side)
            row, col = row[keep], col[keep]
            if not len(row):
                continue
            x, z = project(col+b, row+a)
            diameter = np.clip((dist[row, col]+.54)*STEP*2, 4.1, 20.)
            points = np.column_stack([x, z])
            d = rail.query(points)[0]
            ok = (d > 21) & (d < radius) & np.all(abs(points) < 32766, axis=1)
            # Thin small trees farther from the train. Keep the broader
            # crowns varied, including those among Brooklyn back gardens.
            ok &= (diameter > 6.05+(d/150)) | (d < 163)
            chunks.append(np.column_stack([x, z, -10*diameter])[ok])
    return np.rint(np.vstack(chunks)).astype('<i2')


def grove_inventory(folder, blocks, trees):
    from scipy.spatial import cKDTree
    dst = folder/'crown-points.npy'
    if not dst.exists():
        np.save(dst, crowns(aggregate(folder)))
    candidates = np.load(dst)
    # A mapped street tree takes priority over a land-cover estimate.
    clear = cKDTree(trees[:, :2]).query(candidates[:, :2])[0] > 4.2
    extra = candidates[clear]
    # Overhanging crowns can put the centre inside a newer building.
    # Cull using the same oriented area-corrected rectangles as the game.
    tree = cKDTree(extra[:, :2])
    for start in range(0, len(blocks), 8192):
        sites = blocks[start:start+8192]
        centers = sites[:, :2]*.25
        hits = tree.query_ball_point(centers, np.hypot(sites[:, 2], sites[:, 3])*.05+1.2)
        sizes = np.fromiter(map(len, hits), 'i4')
        if not np.sum(sizes):
            continue
        i = np.repeat(np.arange(len(sites)), sizes)
        p = np.concatenate(hits).astype(int)
        x, z = (extra[p, :2]-centers[i]).T
        w, l, yaw = (sites[i, 2:5]*[.05, .05, .001]).T
        covered = (abs(x*np.cos(yaw)+z*np.sin(yaw)) < w+.64) & (abs(z*np.cos(yaw)-x*np.sin(yaw)) < l+.64)
        extra[p[covered], 2] = 0
    extra = extra[extra[:, 2] < 0]
    extra = extra[np.lexsort((extra[:, 0], extra[:, 1]))]
    print('Land cover peaks', len(candidates), 'additional crowns', len(extra), flush=True)
    return extra


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--cache', type=Path, default=CACHE)
    folder = parser.parse_args().cache
    folder.mkdir(exist_ok=True, parents=True)
    candidates = crowns(aggregate(folder))
    print('Found', len(candidates), 'candidate crowns')
    np.save(folder/'crown-points.npy', candidates)
