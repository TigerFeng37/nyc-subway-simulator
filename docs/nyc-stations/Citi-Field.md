# Citi Field from Mets–Willets Point

Walk west along the Manhattan-bound local 7 platform. Near the end of the windscreen the Jackie Robinson Rotunda faces the station across the parking plaza and garden. Looking back from the east end shows the long first-base side. A train coming from Flushing passes the Seaver Way side, the two scoreboard structures and then the ticket windows. The view from the west includes the longer third-base roof and the western parking lots.

Gary Dunaier's [platform photograph](https://www.flickr.com/photos/gary_dunaier/48669141347/in/album-72157710665715253) provided the primary guide for the framing, spacing of arches, relative height of the roof and gaps in the trusses. His [eastern approach](https://www.flickr.com/photos/gary_dunaier/48668624488/in/album-72157710665715253) and [closer train view](https://www.flickr.com/photos/gary_dunaier/48668628543/in/album-72157710665715253) show how the light gantry and scoreboards separate as the train moves.

## Survey and elevation

The exterior uses the game's east and south axes in metres. Heights are metres above NAVD88. The stadium attaches to station 702 once. Each child batch subtracts the 3 m street elevation to place its absolute heights correctly on both directions of the 7 and 7 Express. The local railhead sits at 11.50 m. The platform surface is another 1.097 m higher and the walking eye is at about 14.21 m.

The geometry follows [New York State orthophotography](https://orthos.its.ny.gov/arcgis/rest/services/wms/Latest/MapServer) and the [USGS NY_NewYorkCity lidar point cloud](https://s3-us-west-2.amazonaws.com/usgs-lidar-public/NY_NewYorkCity/ept.json). The survey fits below are approximate. The decimals keep adjoining mesh sections aligned.

| Feature | East | South | Height or radius |
| --- | ---: | ---: | --- |
| Rotunda masonry center | 12124.05 | −2316.81 | 25.24 m outer radius, 32.5 m parapet |
| Center of curved roof | 12148.38 | −2416.71 | 81.81 m radius, 43.5 m roof |
| Western light bank | 12066.31 | −2406.56 | 60.86 m top chord |
| Eastern light bank | 12215.95 | −2370.21 | 60.86 m top chord |
| Left-field light bank | 12119.58 | −2543.46 | 60.86 m top chord |
| Right-field light bank | 12241.44 | −2524.47 | 60.86 m top chord |
| Center-field board axis | 12188.77 | −2541.46 | Bearing fitted to the earlier board |
| Home Run Apple | 12124.83 | −2246.36 | About 8.3 m crown |

The [Mets' rotunda description](https://www.mlb.com/mets/ballpark/hospitality/spaces/rotunda) gives a 160 ft interior floor diameter and 70 ft brick archways. The masonry runs outside that floor. The forecourt descends from about 3.8 m at the doors to 3.014 m at the garden edge. Both stadium wings run on tangents to the smaller curve. The offset canopy and the opening above the upper deck use the larger curve.

## What the model includes

- The nine curved entrance bays, tangent ticket wings, projecting piers, arch returns, recessed glass, entry canopy, lettering, flag and four lattice light banks are separate geometry. The finish and colors follow the [entrance](https://commons.wikimedia.org/wiki/File:Citi_Field_main_entrance.jpg), [2024 exterior](https://commons.wikimedia.org/wiki/File:Citi_Field_baseball_stadium_-_July_2024.jpg) and [nighttime lighting](https://commons.wikimedia.org/wiki/File:CitiFieldNight2016.jpg).
- The entrance plaza has radial pavers, a curved drop-off lane, lamps, banners, planters and a turned profile for the [Shea Home Run Apple](https://commons.wikimedia.org/wiki/File:Citi_Field_and_Apple.JPG). Foliage can partly hide the Apple from the platform.
- The [Mets and Samsung announcement](https://www.mlb.com/press-release/press-release-samsung-electronics-and-the-new-york-mets-hit-a-home-run-unveiling) reports 17,400 and 6,900 square feet of screen on the 2023 center-field board. Its two faces approximate those areas on the earlier surveyed axis. The proportions, mounting height and static screen graphics are estimates. Lights follow the scene's sunlight cycle.
- The repeated brick, glass and night finishes come from shared procedural textures. Reference photographs and lidar tiles are used only to study the structure. No source images, map tiles or event feeds load at runtime. This exterior model omits a playable ballpark interior, event crowds and individual statues.

## Verification

Run `node --test tests/willets-citi.test.mjs`. The tests check the survey anchor on all four paths, the join to the garden, all four top chords, the mesh and draw budgets, the day/night cycle, disposal and a walk to the west end. At 83 m west of the stop mark and 7.3 m from the local track axis, the rotunda lettering is about 10.2° east of north and 7.54° above the horizon. The station sightline test casts from passenger eye height.
