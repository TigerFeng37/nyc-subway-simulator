# New York City subway simulator: geographic data

Sources and processing for the network, tracks and scenery. The map and the 3D tracks come from different data. This project is not affiliated with the MTA and is non-commercial.

## Lines and distances

One game line is one stopping pattern of one service. Branches such as the A to Far Rockaway get their own pattern.

| Bullet | Service | Between | Stops | 3D forward km | 3D reverse km | Open track km |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| 1 | Broadway - 7 Avenue Local | South Ferry – Van Cortlandt Park-242 St | 38 | 23.57 | 23.57 | 5.2 |
| 2 | 7 Avenue Express | Flatbush Av-Brooklyn College – Wakefield-241 St | 49 | 40.95 | 40.96 | 12.5 |
| 3 | 7 Avenue Express | New Lots Av – Harlem-148 St | 34 | 29.26 | 29.26 | 3.9 |
| 4 | Lexington Avenue Express | Crown Hts-Utica Av – Woodlawn | 28 | 32.31 | 32.32 | 8.1 |
| 5 | Lexington Avenue Express | Flatbush Av-Brooklyn College – Eastchester-Dyre Av | 36 | 38.83 | 38.84 | 10.5 |
| 6 | Lexington Avenue Local | Brooklyn Bridge-City Hall – Pelham Bay Park | 38 | 24.15 | 24.15 | 6.4 |
| 6 | Pelham Express | Brooklyn Bridge-City Hall – Pelham Bay Park | 29 | 24.15 | 24.15 | 6.4 |
| 7 | Flushing Local | 34 St-Hudson Yards – Flushing-Main St | 22 | 16.57 | 16.57 | 10.8 |
| 7 | Flushing Express | 34 St-Hudson Yards – Flushing-Main St | 15 | 16.57 | 16.57 | 10.8 |
| A | 8 Avenue Express | Ozone Park-Lefferts Blvd – Inwood-207 St | 30 | 37.93 | 37.95 | 3.4 |
| A | 8 Avenue Express | Far Rockaway-Mott Av – Inwood-207 St | 36 | 51.86 | 51.87 | 17.3 |
| C | 8 Avenue Local | Euclid Av – 168 St | 40 | 29.96 | 29.96 | 0.0 |
| E | 8 Avenue Local | World Trade Center – Jamaica Center-York College | 20 | 24.92 | 24.93 | 0.0 |
| B | 6 Avenue Express | Brighton Beach – Bedford Park Blvd | 37 | 38.88 | 38.87 | 11.0 |
| D | 6 Avenue Express | Coney Island-Stillwell Av – Norwood-205 St | 36 | 41.31 | 41.32 | 10.7 |
| F | Queens Blvd Express/6 Av Local | Coney Island-Stillwell Av – Jamaica-179 St | 45 | 43.50 | 43.49 | 9.3 |
| F | Culver Express | Coney Island-Stillwell Av – Jamaica-179 St | 39 | 43.30 | 43.29 | 9.3 |
| M | Queens Blvd Local/6 Av Local | Middle Village-Metropolitan Av – Forest Hills-71 Av | 36 | 29.61 | 29.63 | 9.3 |
| G | Brooklyn-Queens Crosstown | Church Av – Court Sq | 21 | 16.91 | 16.91 | 1.5 |
| J | Nassau St Local | Broad St – Jamaica Center-York College | 30 | 21.42 | 21.42 | 16.6 |
| Z | Nassau St Express | Broad St – Jamaica Center-York College | 21 | 21.42 | 21.42 | 16.6 |
| L | 14 St-Canarsie Local | Canarsie-Rockaway Pkwy – 8 Av | 24 | 16.31 | 16.30 | 4.5 |
| N | Broadway Local | Coney Island-Stillwell Av – Astoria-Ditmars Blvd | 28 | 32.65 | 32.65 | 14.5 |
| Q | Broadway Express | Coney Island-Stillwell Av – 96 St | 29 | 28.82 | 28.81 | 12.7 |
| R | Broadway Local | Bay Ridge-95 St – Forest Hills-71 Av | 45 | 34.79 | 34.80 | 0.2 |
| W | Broadway Local | Whitehall St-South Ferry – Astoria-Ditmars Blvd | 23 | 15.63 | 15.63 | 4.5 |
| S | 42 St Shuttle | Grand Central-42 St – Times Sq-42 St | 2 | 0.70 | 0.70 | 0.0 |
| S | Franklin Av Shuttle | Prospect Park – Franklin Av | 4 | 2.19 | 2.19 | 1.7 |
| S | Rockaway Park Shuttle | Rockaway Park-Beach 116 St – Broad Channel | 5 | 4.54 | 4.53 | 4.5 |
| SIR | Staten Island Railway | Tottenville – St George | 21 | 23.03 | 23.03 | 22.7 |
| A | 8 Avenue Express | Far Rockaway-Mott Av – Inwood-207 St | 37 | 51.86 | 51.87 | 17.3 |

"Forward" follows GTFS direction 0 (stop ids ending in N). Open track is forward-direction track outside tunnels: viaducts, bridges, embankments, open cuts and at-grade sections.

## Plan position and scale

- Lines, stops and stop order come from the public static subway GTFS feed (`rrgtfsfeeds.s3.amazonaws.com/gtfs_subway.zip`). The busiest weekday pattern of each route is kept, with branches that reach other terminals, plus patterns needed so every one of the 496 stations can be boarded. Station complexes come from GTFS transfers. See `scripts/nyc/build_network.py`.
- The 3D track of each direction is the GTFS shape, clipped to the first and last stop, resampled and offset 1.93 m to the right of travel (3.86 m between track centres).
- Coordinates are a local Mercator projection around lon -73.94, lat 40.72, scaled for that latitude. East is +X, north is −Z, up is +Y. One unit is one metre and one second of normal playback is one simulated second. Distances are not shortened.

## Heights, stations and tunnels

- Ground heights come from [Terrain Tiles on AWS](https://registry.opendata.aws/terrain-tiles/) (Terrarium encoding, zoom 12), which combine USGS 3DEP, SRTM and other public sources. Water reads as sea level.
- Tunnel, bridge and open sections come from © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) `railway=subway` centrelines (`railway=rail` for the Staten Island Railway) in [OpenFreeMap](https://openfreemap.org/) tiles. Every 10 m of track is matched to the nearest parallel centreline. The tiles keep `tunnel`, `bridge` and `layer`, but not `embankment` or `cutting`. See `scripts/nyc/structures.py`.
- Rail heights are a model, not surveyed values: 9 m below ground in tunnels, about 20 m below sea level under rivers, 9 m or more above ground on viaducts, at ground level on open track, and rising towards mid-river on bridges. Platforms are level and grades are limited to 3 %.
- Door sides come from the OSM platform beside the track. Underground platforms are mostly missing from the tiles, so stations where express and local services both stop get island platforms (locals open on the left, expresses on the right) and other stations side platforms. Platforms with more tracks are simplified to the two tracks of the chosen service.
- Platforms, columns, stairs, signals and tunnel sections are generic 3D reconstructions, not architectural models of each station.
- Near open track, OSM building footprints are approximated by rectangles, with heights from OSM `height` or `building:levels`. Tall buildings further away form the skyline. Facades are generic, not photographs of each building.

## Map and data terms

The map uses [OpenFreeMap](https://openfreemap.org/) vector tiles in the [OpenMapTiles](https://openmaptiles.org/) schema: streets, parks, water and building outlines, converted for the game's own drawing. © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The OSM-derived databases `city11.bin`, `city13.bin`, `courses.json`, `buildings.bin`, `sky.bin` and `riverside.bin` are available under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). They are included in machine-readable form in `public/data` and in `dist/client/data` of a build. Each .bin is gzipped: buildings are JSON and map tiles are the little-endian 16-bit stream described in [the data format notes](../data/README.md).

## Graphics and sound

Textures use [Poly Haven CC0 materials](https://polyhaven.com/license).

| Material | Authors |
| --- | --- |
| [concrete_floor_03](https://polyhaven.com/a/concrete_floor_03) | Rob Tuytel, Matterfield |
| [concrete_slab_wall_02](https://polyhaven.com/a/concrete_slab_wall_02) | Amal Kumar |
| [concrete_wall_009](https://polyhaven.com/a/concrete_wall_009) | Charlotte Baglioni |
| [dresden_station_night](https://polyhaven.com/a/dresden_station_night) | Greg Zaal |
| [granite_tile_03](https://polyhaven.com/a/granite_tile_03) | Charlotte Baglioni |
| [gravel_floor](https://polyhaven.com/a/gravel_floor) | Jenelle van Heerden, Matterfield |
| [interior_tiles](https://polyhaven.com/a/interior_tiles) | Charlotte Baglioni |
| [kloofendal_38d_partly_cloudy_puresky](https://polyhaven.com/a/kloofendal_38d_partly_cloudy_puresky) | Greg Zaal, Jarod Guest |
| [long_white_tiles](https://polyhaven.com/a/long_white_tiles) | Jenelle van Heerden, Sergej Majboroda |
| [metal_plate_02](https://polyhaven.com/a/metal_plate_02) | Rob Tuytel |
| [qwantani_dusk_1_puresky](https://polyhaven.com/a/qwantani_dusk_1_puresky) | Greg Zaal, Jarod Guest |

Train shapes and displays are original work. See [train data and sources](trains.md), [audio credits](audio.md), [service data](live.md) and [art notes](art.md). Library and font licences are included in [this folder](./).
