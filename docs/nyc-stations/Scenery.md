# The city from the platform

Three New York stations have composed views that you can leave at any time. All the real-time scenes use the simulator's ordinary standing eye, walkable platforms, moving road vehicles and adjacent train services. Turn, walk or change the sun angle to see parallax, changing glass and structural shadows. The gallery uses a gap in service with the player's stationary consist hidden. In the simulator the train stays on its track.

## Find a view

At a stop in the game, choose **Platform** and select **Views** or press **O**. Repeat to cycle. In Ride mode, selecting a view while the doors are open holds departure just like walking along the platform. Choose **Board train** or press **E** to continue. The shortcut is available on the platforms below. Drag to turn, scroll or pinch to zoom, and use **W A S D** to move. The **High** graphics setting enables additional reflections and shading between buildings. The regular quality setting keeps the detailed skyline. The low setting favors a simpler city.

| Platform | Where to look | What to expect |
| --- | --- | --- |
| Astoria Blvd, N or W toward Ditmars Blvd | Northwest along the Grand Central Parkway, then west beyond Hoyt Avenue | RFK suspension span, Midtown and the Hell Gate arch. Station columns, signs, passengers and passing trains can obstruct part of the view. |
| Astoria Blvd, N or W toward Manhattan | North end, looking north-northwest | Hell Gate Bridge. The occupied track blocks most views west from this island. The gallery shows this island between trains. |
| Queensboro Plaza, Queens-bound 7 or 7 express and Astoria-bound N or W | Upper level, at the Manhattan end | The railway tower, Silvercup Studios, the upper and lower Queensboro Bridge approaches, Midtown and the East Side. The support steel and the reverse of the sign face the platform. |
| Smith–9 Sts, local F or G | North end, looking northwest | The bend of the Culver Viaduct, Carroll Gardens, Lower Manhattan and part of Jersey City. The southbound island also has a view toward Downtown Brooklyn. Let an express pass if it blocks the view. |

The single-file **NYC Platform Views** gallery needs a WebGL 2 browser. Open the HTML locally. Select a station with **1**, **2** or **3**, cycle perspectives with the arrow buttons, change light with **T** or the time slider, and press **H** to hide the controls. **Space** pauses motion. **R** restores the selected composition. The sun follows a June 21 day in New York. The game uses its own simulation clock.

## Where the eye is

The origin is 40.735° N, 73.99° W in a locally scaled Mercator projection. X increases eastward and Z southward. City and rail heights share metres above NAVD88. The standing eye adds 1.61 m to the platform. Survey and historic dimensions have different endpoints.

| Location | Local street | Railhead over street | Approximate eye above NAVD88 |
| --- | ---: | ---: | ---: |
| Astoria Blvd | 10.9 m | 8.2 m | 21.84 m |
| Queensboro Plaza, upper 7 | 7.3 m | 13.6 m | 23.61 m |
| Queensboro Plaza, upper N/W | 7.3 m | 13.6 m | 23.64 m |
| Smith–9 Sts | 2.1 m | 26.82 m | 31.66 m |

Smith–9 Sts is **87.5 ft (26.67 m) from the street to the rail base**, as recorded in the [transit inventory on page 62](https://www.laguardiawagnerarchive.lagcc.cuny.edu/FILES_DOC/WAGNER_FILES/06.021.0058.060284.11.PDF#page=62) and the [ERA Bulletin](https://erausa.org/pdf/bulletin/2000s/2003/2003-11-bulletin.pdf#page=1). The rail adds 0.15 m and the platform adds 1.134 m. The station uses a level stopping surface through the sloping viaduct. At Queensboro Plaza the railheads are 5.0 m apart vertically.

[Station Elevations](Station-Elevations.md) covers all 213 outdoor stop IDs at 212 physical sites. There are 207 site estimates from exposed track returns, one published rail-base dimension, three interpolations and one value from a visible approach. Platform heights are representative. Resolving every rail joint or every change in sidewalk level would require newer, continuous survey coverage.

## Street signs and curb fixtures

On the 7, look down at Roosevelt Avenue and 78 St for an offset intersection with traffic signals. At 68 St a stop sign faces the incoming side street. Both locations use [NYC Street Centerline](https://data.cityofnewyork.us/d/inkn-q76z) names and traffic directions. [OpenStreetMap](https://www.openstreetmap.org/copyright) supplies nearby signal and stop locations. The renderer estimates missing controls from lane count and road width and uses the neighboring station exits to identify the avenue where possible.

The two-sided green signs follow [NYC DOT drawings SG-124 A–D and SG-215](https://a856-cityrecord.nyc.gov/Search/GetFile?documentId=27932&requestId=20200707101&requestStatus=Archived&sectionId=6#page=50). The 9-inch blades use raised abbreviations on short names and a second line on long names. Barlow Condensed approximates the highway lettering. The cleanup, metered and no-standing panels follow the [city's parking sign photos](https://www.nyc.gov/html/dot/downloads/pdf/parking-regulations-sign-legend.pdf). Parking rules and the 72-second light cycle are illustrative.

## From survey to playable scene

[Building New York City with Agents](https://kyleleey.github.io/city_agent_web/) informed the process of fixing a site's coarse geometry, breaking it into architectural parts and checking the result against photographs and rendered views. This implementation builds exterior scenery in TypeScript and Three.js. It uses an offline data pipeline and deterministic geometric rules, with original models for landmarks. It requires no AI service during play. It does not run the research project's SDK or generate operable interiors.

1. Build the city in survey coordinates. Keep the existing 150,770 oriented building records. Add 56,068 missing records, including towers across the five boroughs and mid-rise streets within about 556 m of exposed rail corridors. A subsequent [Queens Boulevard survey](Rego-Park.md) adds 1,496 footprints near five underground stops. The resulting 208,334 entries represent a selected set of building masses. They can include wings of the same complex.
2. Match older solids only when footprint, age, dimensions, centre and height are plausible. Reduce roof polygons to occupied levels, setbacks and rooftop rooms. The current build has 5,174 matched profiles with 16,165 zones. PLUTO supplied plausible floor counts and use classes for 191,361 sites. Parcel centroids can span multiple buildings. Unmatched sites use size, age and use to choose a floor pitch and façade.
3. Build a common indexed envelope for each district, with window bays pitched in metres. Special cases supply tapered towers, spires, open mechanical storeys and stepped crowns. Nearby streets add parapets, shopfronts, service rooms, chimneys and steelwork. The water-tank survey produced 4,203 plausible building matches from 6,241 polygons. At render time a tank also needs an actual supporting roof at the correct level.
4. Fit each station scene to the integrated rail curve. A fixed offset holds the entire model steady as a player walks on the platform. A smooth transition connects neighboring platform offsets. Train clearance checks and terrain sampling run in the same coordinate system.
5. Stream near detail in 164 m cells. The distant skyline uses 8,020 sites at least 35 m tall and reduces the active height bands with distance. The tallest profiles can appear out to about 18.4 km. The geometry stays in 3D and keeps its normal depth relationship to the station. Visibility still depends on atmospheric scattering and actual intervening structures.
6. Place 117,251 census trees and 196,367 extra crowns identified from land cover into the regional index. The renderer selects nearby candidates, avoiding rails and custom yards. Heights and species appearance are estimated from trunk diameter or canopy width. A smoothed terrain mesh follows ground elevations sampled from the building survey outside the engineered railway cross section.
7. Compute glass and wall color from façade orientation, sky, solar direction, viewing angle and neighboring structures. High quality builds a sparse, five-metre roof map for approximate reflected surroundings and mutual shade. Window bands and working lights are filtered as they become smaller than a pixel. Street and roof details vary with the site seed.

## Geographic and photographic checks

- [Astoria Boulevard](Astoria-Scenery.md) details the RFK Bridge, Hell Gate Bridge, Grand Central Parkway, Hoyt Avenue, the playground and traffic. Compare the [2024 westward view](https://commons.wikimedia.org/wiki/File:2024-05-24_14_29_58_View_west_along_the_Grand_Central_Parkway_and_east_along_Interstate_278_from_the_Astoria_Boulevard_BMT_station_in_Queens,_New_York_City,_New_York.jpg). The nearest RFK suspension tower is about 1.06 km from the gallery eye.
- [Silvercup Studios](Silvercup-Scenery.md) covers the former bakery, letter faces, railway tower and approach ramps. A [June 2026 platform photograph](https://commons.wikimedia.org/wiki/File:R188_7_train_approaching_Queensboro_Plaza_June_2026.jpg) shows the backs of the letters and the relative positions of the Midtown towers. The rack is about 221 m from the upper-level viewpoint. The clipped loft frontage at 23-10 Queens Plaza South follows the [planning report](https://www.nyc.gov/assets/planning/download/pdf/about/cpc/210317.pdf#page=2), [construction views](https://newyorkyimby.com/2015/12/lics-23-10-queens-plaza-south-tops-out-as-the-second-tallest-building-in-queens.html) and the footprint survey.
- The [Smith–9 Sts view from May 2024](https://commons.wikimedia.org/wiki/File:2024-05-22_15_48_09_View_northwest_toward_Lower_Manhattan_from_the_Smith-Ninth_Streets_station_along_the_IND_Culver_Line_in_Brooklyn,_New_York_City,_New_York.jpg) guides the curve, power equipment, rooftops and church. The tip of One World Trade Center is about 4.53 km away at an azimuth of 342.4° and an elevation of 6.4°. The church has one four-gabled belfry, consistent with the [historic resources survey](https://www.nyc.gov/assets/planning/download/pdf/applicants/env-review/gowanus/07-feis.pdf#page=69) and the [Court Street façade](https://commons.wikimedia.org/wiki/File:St._Mary_Star_of_the_Sea_Brooklyn.jpg). Its clock stage reaches about 42.5 m NAVD88. The lower wing of [300 Huntington Street](https://www.nyc.gov/assets/planning/download/pdf/applicants/env-review/eas/20dcp080k-eas.pdf#page=31) leaves the skyline visible above it. See [Jersey City](Jersey-City.md) for the far shore.
- Signature towers use architectural profiles, including [One World Trade Center](https://www.som.com/projects/one-world-trade-center/), [Empire State Building](https://www.esbnyc.com/about/architecture-design), [One Vanderbilt](https://www.kpf.com/news/kpf-designed-one-vanderbilt-tops-out-in-midtown-manhattan), [432 Park Avenue](https://www.structuremag.org/article/432-park/), [53 West 53](https://53w53.com/design/), [Citigroup Center](https://www.nyc.gov/assets/planning/download/pdf/about/cpc/170194.pdf), [28 Liberty](https://www.som.com/projects/28-liberty-landmarks-lpc/), and [270 Park Avenue](https://www.structuremag.org/article/270-park-avenuemodern-structure-for-a-modern-workplace/). The model of [425 Park](https://425parkave.com/wp-content/uploads/2023/07/425ParkAvenue_Floorplans.pdf) retains the old parcel key and adds the new building with its three fins.
- A gap check against City Planning lot locations and [state orthophotos](https://orthos.its.ny.gov/arcgis/rest/services/wms/Latest/MapServer) identified recent towers absent from the footprint extract. The builder adds [Central Park Tower](https://centralparktower.com/tower), [Sutton Tower](https://www.sbjgroup.com/p-suttontower.html), [520 Fifth Avenue](https://www.kpf.com/project/520-fifth-avenue), [Casoni](https://newyorkyimby.com/2026/03/casonis-facade-continues-to-take-shape-at-989-sixth-avenue-in-midtown-manhattan.html), [Lumen LIC](https://gil-bar.com/project/lumen-lic/) and [The Orchard](https://www.thorntontomasetti.com/project/orchard) only when a similarly tall building is missing at that location. Some construction is represented at its final architectural height.

The city combines surveys taken in different years. Views are approximate reconstructions, especially at the edges of coverage. Window layout, cladding, roof details, occupations, passage of traffic and vegetation are simulated. Street approaches shift to leave adequate room for trains on the game's smoothed curves. The ground and the train share a local reference at the station, though the station profile can depart from an actual slope between stops. No panorama or photograph of a station is used as the view.

### Reading the skyline at Smith–9 Sts

The second steeple left of the Court Street church belongs to [Sacred Hearts and St Stephen](https://sacredhearts-ststephen.com/ministries/church-care-maintenance/sacred-hearts-st-stephen-church-from-hicks-st/). City street centerlines locate it at Hicks and Summit. The [Hicks Street photograph](https://commons.wikimedia.org/wiki/File:Sacred_Hearts_of_Jesus_and_Mary_and_St._Stephen%27s_Church_Brooklyn.jpg) shows the corner pinnacles. USGS point returns at approximately 40.68199° N, 74.00196° W reach 72.9 m NAVD88. The main roof is only about 35 m above that datum. On the nearer Court Street church, four dials share the simulation's New York clock. The nearby loft uses the [completed brickwork and glazing](https://newyorkyimby.com/2024/01/construction-finishes-at-300-huntington-street-in-gowanus-brooklyn.html) for reference.

The upper-floor solids place the crowns of 40 Wall Street, the Woolworth Building and 70 Pine Street off the centers of their respective lots. The detail models use the [Manhattan Company landmark report](https://www.artdeco.org/_files/ugd/cfca41_2cc60bd0aa494cf8b91b1ad4a98f2d9f.pdf), [70 Pine upper-floor description](https://www.cityrealty.com/nyc/financial-district/70-pine-street/review/56991) and [One New York Plaza recessed panels](https://wirednewyork.com/skyscrapers/one-new-york-plaza/). Long-range views retain groups of bays as individual windows become smaller than a screen pixel.

## Data sources and format

The skyline combines [NYC Building Footprints](https://data.cityofnewyork.us/d/5zhs-2jue), [NYC 3-D Building Model](https://data.cityofnewyork.us/d/tnru-abg2), [PLUTO](https://data.cityofnewyork.us/d/64uk-42ks), [2015 Street Tree Census](https://data.cityofnewyork.us/d/uvpi-gqnh), [2017 land cover](https://data.cityofnewyork.us/d/he6d-2qns) and [2022 planimetric water tanks](https://services6.arcgis.com/yG5s3afENB5iO9fj/ArcGIS/rest/services/Water_Tank_2022/FeatureServer/27). See [NYC terms](https://www.nyc.gov/home/terms-of-use.page). The rail elevation survey uses [2013–14 USGS data](https://www.fisheries.noaa.gov/inport/item/49891) with [a 2017 NOAA comparison](https://www.fisheries.noaa.gov/inport/item/64728). The street map and surface materials retain their own credits in [ASSETS.md](../../ASSETS.md).

Both city files are gzip-compressed little-endian streams. The original `nyc-buildings.bin` contains groups of eight signed 32-bit fields documented in [the data readme](../../public/data/README.md). The supplement `nyc-districts.bin` stores the following blocks in order.

| Block | Format |
| --- | --- |
| Header | Four ASCII bytes `NYC1`, then four unsigned 32-bit words with Adler-32 of the original uncompressed survey, extra sites, plants and profiles. |
| Extra sites | Same eight-field layout as the original. The original records remain first in the combined array. |
| Floors | Two bytes per combined site, floor count and first ASCII character of the building class. A zero pair is unknown. |
| Plants | Three signed 16-bit integers per plant. East and south are metres. A positive third value is trunk diameter in inches. A negative value gives canopy width in decimetres by magnitude. |
| Profiles | Each starts with an unsigned 32-bit site ordinal and an unsigned 16-bit zone count. Each signed 16-bit zone contains bottom, top, vertex count and pairs of plan offsets. All zone dimensions are decimetres. |
| Tanks | An optional `WT22` byte tag and unsigned 32-bit count. Each record has an unsigned 32-bit site ordinal and five signed 16-bit values giving east and south offsets, absolute base and top elevations and diameter in decimetres. |

## Rebuild and test

The game reads the checked-in runtime files. Rebuild the geography only when changing the input surveys. Use Python 3.11 with NumPy, SciPy, pyproj and Shapely 2.1 or newer. A clean run downloads several gigabytes of source archives and caches results in `artifacts/station-work`. The land-cover reader streams the compressed HFA archive. Keep it compressed.

```sh
python scripts/nyc-stations/footprints.py
python scripts/nyc-stations/districts.py
```

The second script accepts `--cache DIRECTORY`. It calls `rooflines.py`, `groves.py` and `water_tanks.py`. Regenerate both files together if the footprint pages change. A checksum mismatch causes an automatic fallback to the unmodified base survey. Separate instructions for the station surface and the MTA track archive are in [Station Elevations](Station-Elevations.md).

Use Node 24 or newer with the repository dependencies installed. These commands run the geometry checks and build the standalone gallery. The browser check requires Playwright with Chrome installed or a Playwright Chromium installation.

```sh
node --test tests/nyc-architecture.test.mjs tests/nyc-scenic-landmarks.test.mjs tests/nyc-vista-clearance.test.mjs tests/nyc-elevations.test.mjs tests/astoria-parkway.test.mjs tests/silvercup-studios.test.mjs tests/jersey-city.test.mjs
node scripts/union-study/build.mjs --scenery
node scripts/scenery-study/check.mjs artifacts/NYC-Platform-Views.html
node scripts/scenery-study/check.mjs artifacts/NYC-Platform-Views.html --phone --reduced
```

## Generated façade texture

The built-in OpenAI image generation tool produced the source for `public/art/nyc-facades.png`. Four material samples are mapped to the procedural geometry. Windows, reflections, matching to storeys and night lighting are evaluated in the shader.

### Prompt

Generate a single seamless photorealistic material atlas to texture procedural buildings in a real-time NYC subway simulation. Square image, highest detail, split into four equal square quadrants edge to edge with no gutters and no text. This is an asset of WALL SECTIONS ONLY, photographed straight-on with zero perspective, corrected architectural orthophotography, flat and level and grid aligned. Every quadrant contains EXACTLY FOUR floors of FOUR evenly spaced rectangular window BAYS each, sixteen full bays per quadrant, centers 1/8 3/8 5/8 7/8 across and down. Each wall extends continuously to the exact edges of its quadrant. No corner, roof, sky, trees, people, street, signs, perspective, borders, writing, exterior balconies or fire escapes. Use quiet overcast noon ambient illumination, natural restrained New York colors and aged construction materials. No directional cast shadows, retain small ambient shadows, real glass depth, realistic changing curtains, subtle reflected clouds and neighboring buildings, blinds half-drawn in some apartments. Make every brick course, metal seam, glazing and seal visibly realistic. TOP LEFT quadrant: contemporary Williamsburg / Long Island City 2010s apartment, dark umber sanded brick, large paired dark-framed punched windows, deep dark reveals, warm limestone sills and thin radiator grills under some windows. TOP RIGHT: new LIC cool gray glass tower, full-height reflective blue-gray curtain wall with dark aluminum vertical mullions, each of the four bays subdivided in three glass panes, pale gray horizontal slab edges and floor spandrels, dark interiors and roller blinds, gentle recognizable reflections of sky and diffuse towers across the glass. BOTTOM LEFT: historic Brooklyn factory loft, slightly faded red-brown industrial brick piers and spandrels alternating with four-by-four big steel factory window bays with small gridded dusty glass panes. BOTTOM RIGHT: middle of a Queens postwar pale buff brick apartment block, rows of paired dark silver metal double-hung windows, varied curtains and a handful of protruding old white air-conditioning units, thin projecting concrete sills. Perfectly square negative-space-free atlas. All four planes precisely frontal like cropped texture samples. The finished image should be indistinguishable from captured photographic façade textures. No watermarks.
