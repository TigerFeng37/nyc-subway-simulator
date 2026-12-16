# Reading the station approaches

Use the [NYC full track map by Andrew Lynch](https://www.vanshnookenraggen.com/_index/docs/NYC_full_trackmap.pdf) to follow the order of platforms, running tracks, unrailed spaces, connections and changes of level. The Rogers Junction inset separates two routes that overlap in plan. The widths and crossing angles on that sheet are schematic.

The game keeps the MTA trip shapes and its passenger stop list. The [MTA DOS track network](https://catalog.data.gov/dataset/mta-dos-track-linear-referencing-system-lrs) provides horizontal centre lines, including switch connections. Measurements are in US survey feet in EPSG 2263. Multiply by 1200/3937 for metres. The vertical coordinates in the extract used here give no usable track elevations. Grades and the length of each vertical transition are estimates fitted to the simulator's [station elevations](Station-Elevations.md). Other measurements come from platform outlines and track ways © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0.

## Brooklyn IRT

1. **Borough Hall to Hoyt Street**. Ride a Brooklyn-bound 4 or 5 toward Nevins Street. The express tracks run between the local tracks at Hoyt Street. Look through the columns at the different walls of the two local platforms. The two express itineraries now include a passing record for Hoyt, so no departure, door cycle or passenger stop is scheduled. Compare [the IRT Brooklyn Line archive](https://www.nycsubway.org/wiki/IRT_Brooklyn_Line#Hoyt_Street) and [the station layout](https://en.wikipedia.org/wiki/Hoyt_Street_station#Station_layout).
2. **Nevins Street**. The wide median is empty between the two express tracks inside the station. A fifth track starts beyond the south end, where the interlocking leads toward Atlantic Avenue. There are two descending shells alongside the Brooklyn-bound local, one toward Hoyt and another toward Atlantic. They terminate out of sight. The [history and plans of the abandoned level](https://www.columbia.edu/~brennan/abandoned/nevins.html) distinguish them from the running tracks. The walkable underpass is part of the open station.
3. **Flatbush Avenue**. From Atlantic to [Bergen Street](Bergen-and-President.md) the express pair spreads to admit the two Brighton tracks. In cross-section the order is E1, E2, A3, A4, E3, E4, with about 20.85 m between the outer rail centres. The Brighton tracks are separated by walls. Farther south E2 and E3 go below the [Seventh Avenue BMT platforms](https://en.wikipedia.org/wiki/Seventh_Avenue_station_(BMT_Brighton_Line)#Station_layout). The 2 and 3 serve [Grand Army Plaza](Eastern-Parkway.md) on the higher level. Its island spans a track-to-track distance of 13.89 m. The 4 and 5 pass underneath, sharing the lower elevation with the B and Q at the plaza.
4. **Brooklyn Museum to Franklin Avenue**. The 4 and 5 remain on their own floor under the museum. Only the upper local tracks have the scissors just east of the station. The model uses the map for the level and [the two](https://www.openstreetmap.org/way/524771340) [local diagonals](https://www.openstreetmap.org/way/524771344) for the fitted position. The locals spread apart before the express tracks come up between them.
5. **Rogers Junction**. Ride a Flatbush Avenue–bound 5 through Franklin Avenue, then ride the return service from President Street. The two directions use different switches. A 3 stays on its local track to Nostrand Avenue. A 4 stays on the express track and passes Nostrand. The return express E3 drops below E4 first, so the Manhattan-bound pair can trade lateral positions before E4 descends beside E3. Both local turnouts then curve onto the Nostrand Avenue line. Compare the map inset with the existing arrangement in the [NYCT Nostrand Junction report](https://www.vanshnookenraggen.com/_index/wp-content/uploads/2018/03/IRT-Nostrand-Junction-Report.pdf). The proposed reconstruction in that report is outside this model.
6. **President Street**. D2 and D3 fan out to 9.051 m between rail centres. They narrow again to about 4.12 m for the 443/445 scissors just south of the platform.

The Rogers switch positions are rounded distances from Franklin Avenue in the game's eastward direction. E-407A/B lies roughly 426–458 m out, E-425A/B at 420–457 m and the D-2/D-3 fork at 483 m. These positions use the MTA lines and differ from some open map traces. A common grade across the switch timbers keeps both wheel paths on steel. The heading, return service height and visible rails are evaluated from the same alignment. The train follows its scheduled route automatically. Additional approaches visible beyond a dividing wall end in shadow when the selected trip cannot follow them.

## Grand Central

Follow the [Lexington Avenue local and express tracks](Grand-Central.md#cab-view-north-of-the-station) through the five diagonals at N402. On the 6, watch the two centre tracks drop away after the switches.

## Queens Boulevard

The [five local stops between Forest Hills and Jackson Heights](Rego-Park.md) share a four-track station box. The bends are visible from an express as well as from the platforms.

Ride the F from Forest Hills past the diving yard ramps, compare the E and F at Briarwood, and look through the railing at 179 Street. The [Queens Boulevard notes](Queens-Boulevard.md) identify which crossovers are installed, which services use them and where the four-track passenger line divides between levels. At 179 Street the centre pair climbs to four upper tracks and the outer pair descends to four lower tracks.

## Other trackwork

| Area | What to look for |
| --- | --- |
| West Side IRT | Three groups of points north of 96 Street. A gentle measured curve at 103 Street. Extra roads either side of 72 Street, including the short stub at its north end. |
| Midtown | Both [Penn Stations](Penn-Station.md) use separate local and express stop lines. On Seventh Avenue the extra track runs toward Times Square. On Eighth Avenue it runs toward 23 Street. |
| Jay Street, Hoyt–Schermerhorn and the Culver Line | Follow the three switch groups at [Jay Street](Jay-Street.md), the two connections toward Court Street at [Hoyt–Schermerhorn](Hoyt-Schermerhorn.md), the [express grade at Carroll Street](Carroll-Street.md) and the staggered pairs near Fourth Avenue. |
| Franklin shuttle | The single track south of Park Place splits north of Botanic Garden. The shuttle and Brighton Line emerge through separate mouths under the [Prospect Park](Prospect-Park.md) fare hall. The shuttle moves through its diagonal north of the station, the Q through the local switch south of it. See the [Franklin Avenue line](https://en.wikipedia.org/wiki/BMT_Franklin_Avenue_Line) and the [station track layout](https://en.wikipedia.org/wiki/Prospect_Park_station_(BMT_lines)#Station_layout). |
| Sea Beach and West End | The E3 bed remains unrailed between the crossovers near 8 Avenue and Kings Highway. The climbing connections and the two divisions meet at different levels at [New Utrecht Avenue](New-Utrecht.md). See the [Sea Beach Line archive](https://nycsubway.org/wiki/BMT_Sea_Beach_Line). |
| Eastern Queens | The E branches at [Briarwood](Queens-Boulevard.md). Between [Sutphin and Jamaica Center](Archer-Avenue.md) two sets of scissors lie directly above one another. Beyond the terminal, only the upper roads turn south. |
| Flushing Line | A local 7 stops at 111 Street below the through express road. The east and west switches near Mets–Willets Point and the yard leads have separate rail paths. |
| Brighton Line | Use a Q between [Brighton Beach](Brighton-Beach.md) and Ocean Parkway to see the two storage roads, interlocking and viaduct. |

## Rechecking the model

The geometry lives in [Flatbush](../../src/nyc-flatbush.ts), [Rogers Junction](../../src/nyc-rogers.ts), [station switches](../../src/nyc-station-points.ts) and [sidings](../../src/nyc-sidings.ts). The switches on unused roads are visible geometry. The trip simulation still controls the route.

Run `node --test tests/nyc-flatbush.test.mjs tests/nyc-rogers.test.mjs tests/nyc-station-points.test.mjs tests/nyc-adjacent.test.mjs tests/nyc-citywide.test.mjs`. The checks trace wheel positions onto both railheads, sweep the bodies through the tunnel, verify the order of the tracks in both directions and check connections to the next platform. Distances here describe a game model and are unsuitable for engineering use.
