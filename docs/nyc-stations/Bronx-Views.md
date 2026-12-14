# 161 Street–Yankee Stadium

## Where to stand

On the elevated 4, look from the **Manhattan-bound platform**. An apron projects past the two southern stair openings on the stadium side. Its open railing gives the clearest view of the entrance and the three tall arches. The [Yankees' gate map](https://www.mlb.com/yankees/ballpark/information/gate-locations-and-openings) places Gate 6 at East 161st Street and River Avenue. [Gary Dunaier's photographs from the platform](https://www.flickr.com/photos/gary_dunaier/albums/72157620833569081/page1) show the gate and the approaches from above.

Near the transfer hall, the windscreen frames a closer diagonal view of the same gate. The [IRT Woodlawn Line account](https://www.nycsubway.org/wiki/IRT_Woodlawn_Line#161st_Street-River_Avenue_(Yankee_Stadium)) notes the effect of these screens on visibility. A fourth position at the southern end puts the station name and green canopy in the foreground.

From the **Woodlawn-bound platform**, the view crosses all three tracks. Compare [Bernard Chatreau's 2014 photograph](https://images.cf.nycsubway.org/images/i149000/img_149592.jpg) and the [sunset photograph published by MLB](https://www.mlb.com/yankees/news/new-york-yankees-team-name-origin). The opposite roof cuts across the lower facade. The exact framing depends on the canopy length, train position and time of day. The southern view looks back toward Manhattan along the elevated tracks.

## Measurements and interpretation

The [platform presets](../../src/scene/bronx-lookouts.ts) use the [surveyed station profile](Station-Elevations.md). Both boarding sides use a railhead at 18.1 m NAVD88 and a walking surface 1.097 m higher. An eye height of 1.61 m puts the camera at 20.807 m NAVD88, 11.407 m above the modeled intersection. The two platforms are staggered. The first position is on the wider exit apron, outside the straight platform edge, facing 3.4° clockwise from north.

The [stadium geometry](../../src/scene/outdoor-stadium.ts) uses [NYC Buildings](https://data.cityofnewyork.us/d/5zhs-2jue) BIN 2114490. The 6.4 m building base is below the street at Gate 6. The [2017 NOAA point cloud](https://www.fisheries.noaa.gov/inport/item/64728) resolves a walk near 9.77 m, canopy returns near 14 m and a parapet near 34.2 m. To compare returns, convert the survey into the game's east and south coordinates and inspect one-metre strips from east 5374 to 5390 and south −10406 to −10400. The entrance and two adjacent bays rise 3.37 m above the building datum. The shortened arch openings preserve the upper inscription and roofline. The [Gate 6 street photograph](https://img.mlbstatic.com/mlb-images/image/private/t_w2208/mlb/ely3epctgwfwvtnuak7m.jpg) informed the pavement, lamps and bollards.

The [East 161st Street model](../../src/scene/yankee-plaza.ts) follows the [NYC roadbed outlines](https://data.cityofnewyork.us/d/i36f-5ih7), [state orthophotography](https://orthos.its.ny.gov/arcgis/rest/services/wms/Latest/MapServer) and [city's 161st Street and River Avenue study](https://www.nyc.gov/assets/planning/download/pdf/applicants/env-review/161street/03_03_feis.pdf#page=4). The three roadway strips, parking aisles, bus lane and crosswalk are simplified near the viaduct. Lamp spacing, planting, paving, vehicle occupancy and the transition to the street are estimates. No reference photograph is shipped with the game.

Run `node --test tests/bronx-lookouts.test.mjs` to verify walking clearances on both sides, sightlines to the two inscriptions, stopped-train clearances, plaza elevation, parked cars and resource disposal.
