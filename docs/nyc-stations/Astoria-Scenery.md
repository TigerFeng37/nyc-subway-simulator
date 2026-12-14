# Astoria Boulevard, the RFK Bridge and Hell Gate

On the Manhattan-bound N or W platform, walk about 46 metres toward Ditmars Boulevard from the midpoint and look northwest along the Grand Central Parkway. Both towers of the Robert F. Kennedy Bridge stand to the right of the road's vanishing point. The curve up to the suspension span passes above the trees of Astoria Park. A separate view west toward Midtown opens between the nearer buildings about 23 metres south of the platform midpoint. From the north end, look down to the basketball courts beside Hoyt Avenue North.

Look farther right, almost due north, for the red arch of the Hell Gate railroad bridge. The crown appears above the roofs and trees near the Ditmars end of either island. A stopped southbound train blocks the view from its own platform. At Astoria–Ditmars Boulevard, the railway crosses overhead and the main arch appears almost end-on beyond the approach.

## Survey and elevation

The roadway uses local Mercator metres in the same east and south axes as the city tiles. The crossing below 31 Street sets distance zero. Distance increases toward Wards Island. A cubic curve through the survey points gives the deck position, pitch and bearing. The vehicle poses and lane markings use that same curve. The rail simulation moves the entire model into the track frame at Astoria Boulevard, so changing the direction of service preserves the view.

The elevations below are model values in metres above NAVD88. The vertical reference for the scenery group is the street. At the crossing, the underpass elevation is interpolated between visible sections on either side of the subway.

| Feature | Elevation |
| --- | ---: |
| Parkway low point southeast of the station | 4.8 |
| Parkway below 31 Street | 5.1 |
| 31 Street at the station | 10.9 |
| Railhead | 19.1 |
| Platform surface | 20.2 |
| Player eye on the platform | 21.8 |
| Bridge roadway at either tower | 43.6 |
| Bridge roadway at midspan | 47.9 |
| Upper lattice band | 90.5–96.1 |
| Tower cap | 105.4 |

The 2014 New York City point cloud from [USGS 3DEP](https://registry.opendata.aws/usgs-lidar/) supplied the observed grade changes, steel crosshead elevations, tower spacing and approximate cable curves. To inspect the source, use the [NY_NewYorkCity point-cloud index](https://s3-us-west-2.amazonaws.com/usgs-lidar-public/NY_NewYorkCity/ept.json). Compare roadway and bridge-deck returns with the upper envelope over each tower. Cross streets and the subway interrupt the road surface in a top-down survey. The 1,380-foot main span in the [New York City Board of Education guide, page 32](https://files.eric.ed.gov/fulltext/ED027221.pdf#page=32) is 420.6 metres on the ground. The tower centers are approximately 421.6 metres apart in the simulator's projected grid.

## Street and bridge references

The [NYC street centerline](https://data.cityofnewyork.us/d/inkn-q76z) and [New York State orthophotography](https://orthos.its.ny.gov/arcgis/rest/services/wms/Latest/MapServer) informed the curve through Astoria, frontage roads, cross streets, tower positions and playground layout. Compare the sign portals, lighting poles, retaining walls and bridge silhouette with [Famartin's May 2024 platform photograph](https://commons.wikimedia.org/wiki/File:2024-05-24_14_29_58_View_west_along_the_Grand_Central_Parkway_and_east_along_Interstate_278_from_the_Astoria_Boulevard_BMT_station_in_Queens,_New_York_City,_New_York.jpg). The [MTA capital assessment](https://future.mta.info/documents/20-YearNeedsAssessment_ReportandAppendix.pdf#page=163) shows the illuminated suspension cables. [NYC Parks](https://nycgovparks.org/parks/hoyt-playground) identifies the recreation area, and the [MTA Q19 schedule](https://www.mta.info/schedules/bus/q19#page=9) lists the Hoyt Avenue stop.

## Hell Gate Bridge and the Ditmars crossing

The center of the East River arch lies 1,412 metres from the Astoria Boulevard station midpoint at a true bearing of 345.6°. From Ditmars it is 1,186 metres away at 314.8°. The same USGS survey places the top of the arch at 92.6 metres NAVD88, the corner caps of the stone portals at 73.2 metres and the track deck at about 44.8 metres. Foreground returns above the 21.8-metre player eye show only a small clearance for the crown, often under one degree. The model leaves the lower deck partly screened by trees and buildings.

The [engineering history of Hell Gate Bridge](https://www.structuremag.org/article/engineering-history-gustav-lindenthals-new-york-city-hell-gate-bridge-1917/) describes the two ribs, 23 panels and 60-foot spacing between truss centers. The upper chord follows a sampled profile. The lower chord follows a parabola. Compare the [bracing seen from Astoria Park](https://commons.wikimedia.org/wiki/File:Hell_Gate_Bridge_2026_01.jpg) and the [relative positions of both bridges](https://commons.wikimedia.org/wiki/File:Hell_Gate_and_Triborough_Bridges_New_York_City_Queens.jpg).

The Queens approach curves through the [concrete arches at 29, 31 and 33 Streets](https://forgotten-ny.com/2009/11/hells-arches-concrete-supports-of-the-hell-gate-bridge-approach/). Both the state orthophotography and the USGS point cloud put the 31 Street crossing about 44 metres **south** of the Ditmars station midpoint. The modeled offset is 44.5 metres. The existing station arch retains its original deck and soffit heights. Its deck is about 2.7 metres higher than the surveyed railway surface there. The last section of the embankment blends to that local crossing and accounts for the difference in track offsets between stations. The wall, railing and overhead wires follow this [platform photograph of the abutment](https://commons.wikimedia.org/wiki/File:Astoria%E2%80%93Ditmars_BMT_td_(2019-08-21)_11_-_Hell_Gate_Bridge.jpg). The model includes short sections past Ditmars and onto Wards Island. The remainder of the railroad lies outside this scene.

## George T. Douris Tower

The red brick building on the left of the bridge view is [HANAC’s George T. Douris Tower at 27-40 Hoyt Avenue South](https://hanac.org/affordable-housing/george-t-douris-tower/). The owner’s project photograph informed the charcoal corner glazing, pale floor bands, alternating brick and masonry bays, and green entrance canopies. [NYC building footprint 18690](https://data.cityofnewyork.us/d/5zhs-2jue) encloses an L-shaped base. A separate check of the USGS height returns places the long residential wing on the street side with a much lower community-center wing behind it. The end roofs are around 49.6 m NAVD88, the raised center reaches 52.4 m and the tallest service rooms reach about 55.2 m. The apartment lights are generated independently by room from a fixed seed.

## Hoyt Avenue and traffic

The 29 Street split, turn arrows, stop bars and curbside delivery court follow the state orthophotography. Small roadside fixtures and saplings are representative. The nearby vehicles use rounded body panels, glazing, alloy wheels and separate headlight and brake clusters. Sedans and SUVs beyond 168 metres along the roadway switch to simpler meshes. Both levels keep the same paint and lamp state. Each vehicle shares its pose with a soft contact shadow, a short projection opposite the sunlight and its light pools at night. Shadow length is capped on the sloping road.

## Scope

The roadway, vehicle bodies, bracing, signs and painted courts are generated locally. The application needs no online maps or imagery to display them. The smaller steel members, curb transitions, signs, bus shelter, plantings and light intensities are approximations. Traffic follows seeded, repeating lane paths. The bus stays at the curb. The parkway and playground are scenery outside the walkable station.

## Verification

Run `node --test tests/astoria-parkway.test.mjs` from the repository root. The tests check sightlines on both routes and directions, road grades, the deck crest, tower caps, traffic motion and detail changes, the HANAC roof profile, window and bridge lighting changes, and disposal of geometry. They also check the Hell Gate crown and truss spacing, the orientation of the Ditmars arch, and walking and train clearances underneath it.

For a renderer check on the Manhattan-bound platform, use the following poses. The first two columns are distances in metres relative to the station center and track centerline. Angles are degrees. These poses use the normal platform eye height.

| Along the route | Lateral | True bearing | Tilt | Vertical field of view | Subject |
| ---: | ---: | ---: | ---: | ---: | --- |
| −46 | −2.26 | 316 | −4 | 35 | RFK Bridge and Grand Central Parkway |
| +23 | −2.26 | 256 | +1 | 26 | Midtown skyline between rooftops |
| −85 | −2.26 | 256 | +1 | 26 | Midtown above Hoyt Avenue |
| −83 | −2.26 | 351 | −9 | 48 | Hoyt Playground and the bus bay |
| −85 | −2.26 | 330 | −2 | 28 | RFK and Hell Gate together |
| −85 | −2.26 | 342.7 | +1.3 | 16 | Hell Gate arch above the treetops |

On the Ditmars-bound platform, use an along-route offset of +46 metres, lateral offset −2.26 metres, bearing 128°, tilt −9° and vertical field of view 42° for the eastbound approach and 32 Street. For the Hell Gate arch, use +85 metres along the route, −6.49 metres laterally, bearing 342.4°, tilt +1.42° and a 16° field of view.
