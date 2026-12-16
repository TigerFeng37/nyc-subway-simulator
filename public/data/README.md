# New York City subway map

`nyc11.bin`, `nyc12.bin` and `nyc13.bin` contain simplified street, land and water geometry generated with `scripts/basemap.py`. The adapted databases are distributed under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), via [OpenFreeMap](https://openfreemap.org/) and © [OpenMapTiles](https://openmaptiles.org/).

The outdoor renderer shares the zoom 12 street and park paths with the map. Layer 12 contains above-ground heavy rail centrelines for the ballast and track markings visible from elevated lines. These are simplified scenery, with no effect on train routing.

## City scenery

`nyc-roofscape.bin` summarizes the [NYC Building Footprints](https://data.cityofnewyork.us/d/5zhs-2jue) survey under the [City’s terms](https://www.nyc.gov/home/terms-of-use.page). Run `scripts/nyc-stations/roofscape.py` on the same extract as `footprints.py`. Each gzip-compressed record has five little-endian signed 16-bit values describing a 72 m cell. The weighted east and south coordinates are in metres, the ground and low roof heights in decimetres and the estimated width of development in metres. Small house roof shapes, finishes, window placement and landscaping are illustrative.

`nyc-parcels.bin` contains lawns, woods, lots, marked parking bays and recreation areas near the outdoor railway. © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Run `scripts/nyc-stations/parcels.py` on the New York extract used for platforms. Each gzip-compressed file contains little-endian signed 16-bit records with a class, point count, east and south origin in metres, then quarter-metre coordinate pairs relative to that origin. The renderer estimates rows where a lot has no mapped bays. Vehicle type, occupancy and paint are simulated.

`nyc-buildings.bin` contains oriented, area-adjusted rectangles from [NYC Building Footprints](https://data.cityofnewyork.us/d/5zhs-2jue). In the decompressed stream, each group of eight little-endian signed 32-bit values gives east and south in quarter metres, width and length in decimetres, clockwise angle in milliradians, height and grade in decimetres and a construction year. The origin is 40.735° N, 73.99° W.

`nyc-districts.bin` adds buildings, floor and use estimates, stepped roof outlines, tree positions and rooftop water tanks. The header checks the original footprint bytes. Both files are gzip compressed and should be updated as a pair. Run `scripts/nyc-stations/districts.py` after `footprints.py`. See [Scenery.md](../../docs/nyc-stations/Scenery.md) for source links, matching rules and the binary layout.

The City provides these data under [NYC terms of use](https://www.nyc.gov/home/terms-of-use.page). Buildings, foliage, equipment, shadows and lighting are approximations for the simulator. The geography and imagery do not imply endorsement of this game by the City or the MTA.

## Jamaica Bay

`nyc-tidal.bin` supplements the rail corridor with low-rise buildings near the water. It uses the [NYC Building Footprints](https://data.cityofnewyork.us/d/5zhs-2jue) and [NYC Planimetric Hydrography](https://data.cityofnewyork.us/d/pjs3-c3z5) surveys under the [City’s terms](https://www.nyc.gov/home/terms-of-use.page). Run `scripts/nyc-stations/tidal.py` after generating the base buildings, districts and shoreline. Each gzip-compressed record has seven little-endian signed 16-bit values. East and south are quarter metres relative to (14000, 12000), then width and length in decimetres, rotation in milliradians, roof height and ground elevation in decimetres.

The Cross Bay Boulevard and Cross Bay Veterans Memorial Bridge axes and airport alignment are simplified from © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The profiles, foliage, lighting and vehicle positions are illustrative.

## Street and platform detail

At street scale the map loads nearby regions from `blocks/*.bin`. These use the same NYC Office of Technology and Innovation [Building Footprints](https://data.cityofnewyork.us/d/5zhs-2jue) and [Street Centerline](https://data.cityofnewyork.us/d/inkn-q76z) extracts as the 3D city. See the [City's terms](https://www.nyc.gov/home/terms-of-use.page). Small structures under 24 square metres are omitted. Four roof-height bands shade the remaining outlines. Street names follow local centerline bearings.

`scripts/nyc-stations/streets.py` matches Street Centerline crossings to nearby traffic signal and stop nodes from the same OpenStreetMap extract used for platforms. In `src/data/nyc-streets.json` each route lists distance in metres, street name, width in metres, lane count, skew in radians, traffic direction and control. Relative to the published route direction, −1 means traffic travels left, +1 means right and 0 means two-way or unknown. Stop sides identify the incoming approaches. A null control means no match. Locations are approximate and signal timings are simulated.

Run `python scripts/nyc-stations/map_detail.py` with NumPy and Shapely 2 to generate the region files and `src/data/nyc-blocks.json`. The script uses the paginated source caches in `artifacts/station-work` and downloads missing pages. The map's Mercator origin is 40.735° N, 73.99° W. Each 8,192 m region uses a grid of 512 m cells. At neighbourhood scale, `blocks/city.bin` covers the central 16,384 m square around Union Square and `blocks/outer.bin` covers the remaining cells. Both select footprints of at least 900 square metres or roofs above 26 m. The short shadow offsets are illustrative.

The gzip payload begins with a 32-bit little-endian byte count and a padded UTF-8 JSON array. Each cell records its two grid indices, the number of 16-bit words in its geometry and a list of candidate street labels. Each label contains a name, east and south coordinates, rotation in degrees, length and width in metres. The remaining words are little-endian polygon rings. The low two header bits give the height band and the upper bits give the vertex count. Signed coordinate pairs are in half metres, starting relative to the cell origin and then relative to the previous point. Rings close implicitly.

`src/data/nyc-sunnyside.json` contains simplified track alignments and the outer limits of the rail yard in Queens. © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), distributed under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Run `scripts/nyc-stations/sunnyside.py` with the extract and packages described below. Scenery placement and lighting are illustrative.

`src/data/nyc-map-platforms.json` contains simplified platform outlines in quarter metres, keyed by OpenStreetMap way ID. © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), distributed under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). To rebuild from the [BBBike New York extract](https://data.bbbike.org/osm/bbbike/NewYork/), put `NewYork.osm.pbf` in `artifacts/station-work/osm`. Run `scripts/nyc-stations/platforms.py` with pyosmium, NumPy and Shapely 2, then `scripts/nyc-stations/map_platforms.py` against the resulting station assignments and cached features.

The map uses the station atlas's [MTA 2024 entrance inventory](https://data.ny.gov/d/i9wp-a4ja). Exit-only and withheld entries are excluded. Overlapping symbols are suppressed. Dashed lines connect stops in a transfer complex schematically. A street elevator symbol does not imply step-free access to every platform.

## Platform measurements and rail yards

The following machine-readable JSON files are available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) via [BBBike](https://data.bbbike.org/osm/bbbike/NewYork/). Source files are in `src/data/`. The build copies them to `data/` next to this file. The standalone simulator includes downloads of its layers in **Controls & credits**.

| Data | Contents |
| --- | --- |
| [nyc-platforms.json](nyc-platforms.json) | By GTFS record, physical level and platform. Dimensions, distances along and across the station axis in metres, level tag, source way IDs and optional access locations. A missing outline is null. |
| [nyc-remnants.json](nyc-remnants.json) | Former platform measurements at four stations, with source way IDs. |
| [nyc-map-platforms.json](nyc-map-platforms.json) | Platform rings for the map. |
| [nyc-streets.json](nyc-streets.json) | Cross streets and traffic controls, also using [NYC Street Centerline](https://data.cityofnewyork.us/d/inkn-q76z) under the [City's terms](https://www.nyc.gov/home/terms-of-use.page). |
| [nyc-sunnyside.json](nyc-sunnyside.json) | Simplified track axes for Sunnyside Yard. |
| [nyc-canarsie-yard.json](nyc-canarsie-yard.json) | Canarsie Yard tracks, including the diagonal through the former AY site. New York extract dated 2026-12-12. Each row gives the principal way ID followed by pairs of local decimetres, first toward Rockaway Parkway, then east of the terminal axis. The survey joins connected segments and trims the common approach at the points. |
| [nyc-coney.json](nyc-coney.json) | Coney Island track axes including yard and shop leads. |
| [nyc-coney-coast.json](nyc-coney-coast.json) | Park and shore geometry, also using [NYC Planimetric Hydrography](https://data.cityofnewyork.us/d/pjs3-c3z5) under the [City's terms](https://www.nyc.gov/home/terms-of-use.page). |
