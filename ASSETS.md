# Code, media and data

The MIT license in the repository root covers the original source code and accompanying software documentation. This includes the game logic, rendering code, procedural geometry, audio engine, server, tests and tools. Third-party software and the data and artwork described below have separate terms. Any rights already available under the original licenses remain in effect.

This is an unofficial, non-commercial fan project. Not affiliated with the MTA. Route bullets are drawn by the game from GTFS route colours and letters; no official logo or artwork is included.

## Project media

The game includes original artwork and AI-assisted visuals. Advertisers shown in the game are fictional.

- Game artwork and rendered train covers in `public/art/`
- The game icon in `public/mark.svg` and the designs drawn by the renderer
- The project's edits and arrangement of the sound bank in `public/audio/field.wav` and `public/audio/regions.json`

These items accompany the project so you can run it, inspect it and develop contributions. The MIT license on the code does not grant permission to reuse or redistribute these items as standalone assets or in a separate product. This reservation applies only to rights held by the project authors. It places no restrictions on the original CC0 recordings, public domain material or other third-party rights. The audio engine in `public/audio/rail.js` is MIT licensed.

## Data and materials

| Files or service | Source and terms |
| --- | --- |
| `public/data/city11.bin`, `city13.bin`, `courses.json`, `buildings.bin`, `sky.bin`, `riverside.bin` | Adapted databases from © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Tiles from [OpenFreeMap](https://openfreemap.org/), © [OpenMapTiles](https://openmaptiles.org/). Ground heights from [Terrain Tiles on AWS](https://registry.opendata.aws/terrain-tiles/). Machine-readable files and format notes are provided in `public/data/`. |
| `public/data/rail.json` | Processed from the public static subway GTFS feed (`rrgtfsfeeds.s3.amazonaws.com/gtfs_subway.zip`), used under the publisher's developer terms. The project chose stopping patterns, clipped shapes and matched stations. Grades and platform layouts are estimates. |
| Live trains and timetable in `server/` | Public GTFS-realtime feeds and the static GTFS, used under the publisher's developer terms with no endorsement. Only derived stopping patterns and times are bundled. See `public/licenses/live.md`. |
| `public/materials/` | [Poly Haven](https://polyhaven.com/license) CC0 textures and HDR environments. |
| Original audio recordings | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) by [manuke](https://freesound.org/people/manuke/sounds/315896/), [RutgerMuller](https://freesound.org/people/RutgerMuller/sounds/364894/) ([second recording](https://freesound.org/people/RutgerMuller/sounds/364883/)) and [LamaMakesMusic](https://freesound.org/people/LamaMakesMusic/sounds/420655/). The project selected, filtered, looped and mixed excerpts. See `public/licenses/audio.md`. |

## Dependencies

The distribution includes notices under `public/licenses/` in source and `licenses/` in the built client. Three.js uses MIT. Lucide includes ISC and MIT notices. Inter, Noto Sans JP and Barlow Condensed use the SIL Open Font License.
