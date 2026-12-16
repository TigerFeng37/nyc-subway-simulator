# Queens Boulevard from 67 Avenue to Elmhurst

Ride an R or M toward Manhattan from Forest Hills. Use **Views** or press **O** on a platform to see the wall mosaics and the route between platforms. On an E or F, watch the same five stations go by on the inside tracks. The [gallery](../../artifacts/Station-Walks/index.html#ind67-aisle) shows the playable interiors.

| Station | Stairs per platform | What to look for |
| --- | ---: | --- |
| 67 Avenue · G09 | 6 | The curved platform edges, 67 Drive arrows under the tablet, blue steel columns and full-height turnstiles at the far end. |
| 63 Drive–Rego Park · G10 | 5 | The small Rego Park sign above the tile, the separated 63 Road controls and the fenced public passage. |
| Woodhaven Boulevard · G11 | 4 | The Slattery Plaza inscription and nine piers carrying steel and coloured glass in the mezzanine. |
| Grand Avenue–Newtown · G12 | 4 | The low screen between the tracks, two disused stairs on the Manhattan side and the paid crossing at the east end. |
| Elmhurst Avenue · G13 | 7 | Amber columns, the faded City Hospital lettering, Britton Avenue arrows and a public corridor between the fare lines. |

## Track layout and geometry

The [full track map by Andrew Lynch](https://www.vanshnookenraggen.com/_index/docs/NYC_full_trackmap.pdf) shows two side platforms and four through tracks at all five stops. The [spacing and bend model](../../src/nyc-rego.ts) uses the four [MTA DOS track alignments](https://catalog.data.gov/dataset/mta-dos-track-linear-referencing-system-lrs) in D1, D3, D4, D2 order. At 90 m from the platform midpoint, the track centre departs from its tangent by approximately 3.24 m at 67 Avenue, 3.73 m at Woodhaven and 2.56 m at Elmhurst. Grand Avenue and 63 Drive are represented as straight. These fits preserve through running and clear the overhang of the longer cars. The [track notes](Track-Map.md) continue east to Jamaica.

## Design references and limits

The visible details follow [67 Avenue](https://commons.wikimedia.org/wiki/File:IND_Queens_Boulevard_67th_Avenue_Mosaic.jpg), [63 Drive](https://commons.wikimedia.org/wiki/File:IND_Queens_Boulevard_63rd_Drive_Northbound_Platform.jpg), [Woodhaven Boulevard](https://commons.wikimedia.org/wiki/File:IND_Queens_Boulevard_Woodhaven_Boulevard-Slattery_Plaza_Southbound_Platform.jpg), [Grand Avenue](https://commons.wikimedia.org/wiki/File:IND_Queens_Boulevard_Grand_Avenue-Newton_Northbound_Platform.jpg) and [Elmhurst mezzanine](https://commons.wikimedia.org/wiki/File:IND_Queens_Boulevard_Elmhurst_Avenue_Mezzanine.jpg) photographs. The [City Hospital lettering](https://commons.wikimedia.org/wiki/File:Elmhurst_Avenue_-_City_Hospital_Mosaic-2.jpg) and Pablo Tauler’s [Woodhaven installation](https://www.nycsubway.org/perl/artwork_show?54=) informed the hand-built tile and pier details. The simulator draws its own patterns, glass and metalwork.

[Platform outlines and mapped footways](https://www.openstreetmap.org/copyright) by OpenStreetMap contributors, the [MTA entrance inventory](https://data.ny.gov/d/i9wp-a4ja), [turnstile records](https://data.ny.gov/d/uu7b-3kff) and [station amenities](https://data.ny.gov/d/6yjv-fk7g) inform the [mezzanines](../../src/scene/rego-park.ts) and [fare controls](../../src/scene/rego-control.ts). Turnstile records include historical layouts. Gate types, the split between banks, room heights, stair dimensions and placement where there was no survey are estimates. Two platforms at one stop can have different usable sightlines.

The [nearby blocks](../../scripts/nyc-stations/street_blocks.py) use [NYC building footprints](https://data.cityofnewyork.us/d/5zhs-2jue) around these locations. The model uses [Queens Center](https://commons.wikimedia.org/wiki/File:Woodhaven_Bl_Qns_Bl_td_06_-_Queens_Center.jpg) and the [Queens Boulevard corridor design](https://www.nyc.gov/html/dot/downloads/pdf/queens-blvd-74th-eliot-ave-mar2016.pdf#page=26) for context. Playable paths end within the station scene.

## Verification

`ATLAS_RAYS=1 node --test tests/nyc-rego.test.mjs tests/nyc-rego-walks.test.mjs tests/nyc-queens-views.test.mjs` checks curve and rail spacing, door access, paid crossovers, stair landings and camera clearance. The five stations have 52 platform stairs and 24 connecting flights to the entrances. Each route is checked from both travel directions.
