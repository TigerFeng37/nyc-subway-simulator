# Reading the station approaches

Use the [NYC full track map by Andrew Lynch](https://www.vanshnookenraggen.com/_index/docs/NYC_full_trackmap.pdf) to follow the order of platforms, running tracks, unrailed spaces, connections and changes of level. The Rogers Junction inset separates two routes that overlap in plan. The widths and crossing angles on that sheet are schematic.

The game keeps the MTA trip shapes and its passenger stop list. The [MTA DOS track network](https://catalog.data.gov/dataset/mta-dos-track-linear-referencing-system-lrs) provides horizontal centre lines, including switch connections. Measurements are in US survey feet in EPSG 2263. Multiply by 1200/3937 for metres. The vertical coordinates in the extract used here give no usable track elevations. Grades and the length of each vertical transition are estimates fitted to the simulator's [station elevations](Station-Elevations.md). Other measurements come from platform outlines and track ways © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0.

## Comparing services on the same tracks

* **Queens Plaza.** Compare the Manhattan-bound R with the E or F leaving [Queens Plaza](https://en.wikipedia.org/wiki/Queens_Plaza_station#Station_layout). Follow the scissors between the westbound local and express, then watch the R take the outside connection to 60th Street. The express pair continues toward Court Square and 53rd Street. The two old local tracks lead toward the [Crosstown Line](https://en.wikipedia.org/wiki/IND_Crosstown_Line) without scheduled passenger service on this stretch.
* **Second Avenue.** Look ahead on a Q leaving 96 Street. Both diagonals remain in [one open chamber](Running-Tunnels.md) before the two tunnel entrances. At [Lexington Avenue–63 Street](Stacked-Platforms.md#lexington-avenue-and-63-street), westbound Q and M trains share the upper island. Eastbound trains share the lower one. The Q stays on the north side of both islands. Try the connecting stairs to compare the two floors.
* **Central Park West.** Follow the [uptown local over the express](Stacked-Platforms.md#central-park-west) from either cab. South of [Columbus Circle](Columbus-Circle.md#trackwork-and-checks), the B and D take different legs of the fork to Seventh Avenue. The A and C continue on Eighth Avenue.
* **Eighth Avenue and Fulton Street.** At [Canal Street](https://en.wikipedia.org/wiki/Canal_Street_station_%28IND_Eighth_Avenue_Line%29#Station_layout) the downtown C shares the E edge and moves to the A track after leaving the station. The uptown C shares the A edge and crosses to the local after its stop. The A and C take the inner pair toward Chambers Street. The E continues toward World Trade Center. East of [Hoyt–Schermerhorn](Hoyt-Schermerhorn.md), watch the C take the outer Fulton road while the G pair stays in the middle. The game fits these crossovers 105–170 m beyond the platform boxes to allow room for the simulated islands, the Canal Street stagger and the switch curves.
* **Broadway and the Williamsburg Bridge.** Compare the R with the W at [Whitehall Street](Lower-Manhattan.md#south-ferry-and-whitehall-street). Then ride the J, Z or M across the [Williamsburg Bridge](Lower-Manhattan.md#essex-street-to-myrtle-avenue) and follow the Z between the middle track and the local at Marcy Avenue.
* **Lexington Avenue and the Harlem River.** North of [125 Street](Lexington-IRT.md#north-of-125-street), follow the uptown 6 over the express tracks, then compare the lower scissors from a 4 or 5 approaching from the Bronx. At [138 Street–Grand Concourse](Jerome-Avenue.md), the middle track connects to both running tracks. [South of 125 Street](Lexington-IRT.md#south-of-125-street), watch the downtown express move to the center and descend below the local platforms at 116 Street.
* **Pelham and the Eastern Parkway IRT.** The [6 and 6 express](Pelham-Line.md) follow their own branches of the same switches. Ride the [3 and 4 at Utica Avenue](#kingston-and-crown-heightsutica) to compare the local and express positions on each floor.
* **Lenox Avenue.** Ride the 2 or 3 through [135 Street](https://en.wikipedia.org/wiki/135th_Street_station_%28IRT_Lenox_Avenue_Line%29#Station_layout). Both trains use the outside tracks beside the two side platforms. The middle layup track F-B joins the downtown track F-2 to the south and the uptown track F-3 to the north.

At 135 Street, projecting the [MTA track lines](https://catalog.data.gov/dataset/mta-dos-track-linear-referencing-system-lrs) along Lenox Avenue, 29° east of grid north, places the two connections about 143 m south and 146 m north of the station centre. The game keeps the running tracks 7.72 m apart through both switches, then brings them back to 3.86 m apart by 244 m from the station. The curves and level approach before the 2 descends toward the Harlem River are estimates.

At Queens Plaza, projecting the [MTA track lines](https://catalog.data.gov/dataset/mta-dos-track-linear-referencing-system-lrs) along the station axis, 240.2° clockwise from grid north, puts the GD2 and GD1 connections about 102 m and 214 m west of the station mark. The S273 diagonals span 121–185 m. The model fits the curve lengths and grades so the Queens-bound R can pass beneath the other tracks before climbing to the platform. The unselected tunnels end in shadow beyond the dividing walls.

## Brooklyn IRT

1. **Borough Hall to Hoyt Street**. Ride a Brooklyn-bound 4 or 5 toward Nevins Street. The express tracks run between the local tracks at Hoyt Street. Look through the columns at the different walls of the two local platforms. The two express itineraries now include a passing record for Hoyt, so no departure, door cycle or passenger stop is scheduled. Compare [the IRT Brooklyn Line archive](https://www.nycsubway.org/wiki/IRT_Brooklyn_Line#Hoyt_Street) and [the station layout](https://en.wikipedia.org/wiki/Hoyt_Street_station#Station_layout).
2. **Nevins Street**. The wide median is empty between the two express tracks inside the station. A fifth track starts beyond the south end, where the interlocking leads toward Atlantic Avenue. There are two descending shells alongside the Brooklyn-bound local, one toward Hoyt and another toward Atlantic. They terminate out of sight. The [history and plans of the abandoned level](https://www.columbia.edu/~brennan/abandoned/nevins.html) distinguish them from the running tracks. The walkable underpass is part of the open station.
3. **Flatbush Avenue**. From Atlantic to [Bergen Street](Bergen-and-President.md) the express pair spreads to admit the two Brighton tracks. In cross-section the order is E1, E2, A3, A4, E3, E4, with about 20.85 m between the outer rail centres. The Brighton tracks are separated by walls. Between 246 and 818 m south of the IRT Atlantic Avenue platforms, the 2, 3, 4 and 5 use the same curve, spacing and grade for the middle pair as a B or Q ride. The model anchors this section to the 2 and 3 platforms at Bergen Street, 448 m from Atlantic Avenue. Farther south E2 and E3 go below the [Seventh Avenue BMT platforms](https://en.wikipedia.org/wiki/Seventh_Avenue_station_(BMT_Brighton_Line)#Station_layout). The 2 and 3 serve [Grand Army Plaza](Eastern-Parkway.md) on the higher level. Its island spans a track-to-track distance of 13.89 m. The 4 and 5 pass underneath, sharing the lower elevation with the B and Q at the plaza.
4. **Brooklyn Museum to Franklin Avenue**. The 4 and 5 remain on their own floor under the museum. Only the upper local tracks have the scissors just east of the station. The model uses the map for the level and [the two](https://www.openstreetmap.org/way/524771340) [local diagonals](https://www.openstreetmap.org/way/524771344) for the fitted position. The locals spread apart before the express tracks come up between them.
5. **Rogers Junction**. Ride a Flatbush Avenue–bound 5 through Franklin Avenue, then ride the return service from President Street. The two directions use different switches. A 3 stays on its local track to Nostrand Avenue. A 4 stays on the express track and passes Nostrand. The return express E3 drops below E4 first, so the Manhattan-bound pair can trade lateral positions before E4 descends beside E3. Both local turnouts then curve onto the Nostrand Avenue line. Compare the map inset with the existing arrangement in the [NYCT Nostrand Junction report](https://www.vanshnookenraggen.com/_index/wp-content/uploads/2018/03/IRT-Nostrand-Junction-Report.pdf). The proposed reconstruction in that report is outside this model.
6. **President Street**. D2 and D3 fan out to 9.051 m between rail centres. They narrow again to about 4.12 m for the 443/445 scissors just south of the platform.

The Rogers switch positions are rounded distances from Franklin Avenue in the game's eastward direction. E-407A/B lies roughly 426–458 m out, E-425A/B at 420–457 m and the D-2/D-3 fork at 483 m. These positions use the MTA lines and differ from some open map traces. A common grade across the switch timbers keeps both wheel paths on steel. The heading, return service height and visible rails are evaluated from the same alignment. The train follows its scheduled route automatically. Additional approaches visible beyond a dividing wall end in shadow when the selected trip cannot follow them.

### Kingston and Crown Heights–Utica

Ride the 3 or 4 toward Manhattan on the lower level. The local stays south of the express as the pair passes Kingston and Nostrand. The same order holds on the upper level toward New Lots. At [Utica Avenue](https://www.nycsubway.org/wiki/IRT_Brooklyn_Line#Utica_Avenue_-_Crown_Heights) the island separates the two tracks on each floor.

The MTA track lines put the lower E-541/543 scissors about 116–162 m west of the station centre and the upper E-507/509 scissors about 113–200 m east. The model shows both from the local and express. East of Utica the express continues into a dark relay tunnel while the two locals approach a common height before the Sutter Avenue portal. The grades and the point where the relay disappears are estimates. The distant storage switches are outside the model.

## Grand Central

Follow the [Lexington Avenue local and express tracks](Grand-Central.md#cab-view-north-of-the-station) through the five diagonals at N402. On the 6, watch the two centre tracks drop away after the switches.

## Queens Boulevard

The [five local stops between Forest Hills and Jackson Heights](Rego-Park.md) share a four-track station box. The bends are visible from an express as well as from the platforms.

Ride the F from Forest Hills past the diving yard ramps, compare the E and F at Briarwood, and look through the railing at 179 Street. The [Queens Boulevard notes](Queens-Boulevard.md) identify which crossovers are installed, which services use them and where the four-track passenger line divides between levels. At 179 Street the centre pair climbs to four upper tracks and the outer pair descends to four lower tracks.

## Bedford Park Boulevard

Take the B south from the middle track, then compare the D from Norwood. Both cabs see [the same fork and descending pair](https://images.cf.nycsubway.org/images/trackmap/detail-jerome.png). In the simulator the C6 fork spans 112–168 m south of the station centre. The B takes the west leg toward Kingsbridge Road and the east leg on its return. The D uses the outside platform tracks and stays on the locals.

The [outer leads](https://en.wikipedia.org/wiki/Bedford_Park_Boulevard_station#Track_layout) descend under the locals and join to form the reversible express. The switch positions follow the MTA track lines projected onto C1. The model eases the two C6 connections to a common length and fits a 5.74 m drop beneath the local tracks. The ramp grades, tunnel sections and vertical clearance are estimates.

## Other trackwork

| Area | What to look for |
| --- | --- |
| West Side IRT | Three groups of points north of 96 Street. A gentle measured curve at 103 Street. Extra roads either side of 72 Street, including the short stub at its north end. |
| Midtown | Both [Penn Stations](Penn-Station.md) use separate local and express stop lines. On Seventh Avenue the extra track runs toward Times Square. On Eighth Avenue it runs toward 23 Street. |
| Jay Street, Hoyt–Schermerhorn and the Culver Line | Follow the three switch groups at [Jay Street](Jay-Street.md), the two connections toward Court Street at [Hoyt–Schermerhorn](Hoyt-Schermerhorn.md), the [express grade at Carroll Street](Carroll-Street.md) and the staggered pairs near Fourth Avenue. |
| [DeKalb Avenue](DeKalb-Avenue.md) | Compare the B and Q at the outside platforms with the D and N on the centre tracks. Two flyovers sort these services into the pairs that share each side of the Manhattan Bridge. |
| Franklin shuttle | The single track south of Park Place splits north of Botanic Garden. The shuttle and Brighton Line emerge through separate mouths under the [Prospect Park](Prospect-Park.md) fare hall. The shuttle moves through its diagonal north of the station, the Q through the local switch south of it. See the [Franklin Avenue line](https://en.wikipedia.org/wiki/BMT_Franklin_Avenue_Line) and the [station track layout](https://en.wikipedia.org/wiki/Prospect_Park_station_(BMT_lines)#Station_layout). |
| Sea Beach and West End | The E3 bed remains unrailed between the crossovers near 8 Avenue and Kings Highway. The climbing connections and the two divisions meet at different levels at [New Utrecht Avenue](New-Utrecht.md). See the [Sea Beach Line archive](https://nycsubway.org/wiki/BMT_Sea_Beach_Line). |
| Eastern Queens | The E branches at [Briarwood](Queens-Boulevard.md). Between [Sutphin and Jamaica Center](Archer-Avenue.md) two sets of scissors lie directly above one another. Beyond the terminal, only the upper roads turn south. |
| Flushing Line | A local 7 stops at 111 Street below the through express road. The east and west switches near Mets–Willets Point and the yard leads have separate rail paths. |
| Brighton Line | Use a Q between [Brighton Beach](Brighton-Beach.md) and Ocean Parkway to see the two storage roads, interlocking and viaduct. |

## Rail finishes

At 55 St on the D, look across the brown centre track to the polished passenger tracks. At Bowery the unused track beside the closed platform has a darker coat. The [rail material](../../src/scene/rail-oxide.ts) generates a repeating pattern of fine grit, patches of rust and lighter dust. It covers the railhead as well as the sides and uses no polished rail reflection.

The [track assignments](../../src/nyc-rail-use.ts) describe normal use in the simulator. Scheduled and peak express trains keep the rails bright, including where they pass closed platforms. Storage, relay, test and yard tracks get the dusty finish. At a junction, follow the physical track through the switch. A track can change use beyond a turnout or the end of a platform. The third rail, ties and empty track beds keep their own materials.

Run `node --test tests/nyc-rail-use.test.mjs` to check both directions of travel, the passenger tracks at every station and the railheads at selected turnouts, sidings and abandoned platforms.

## Rechecking the model

Run `node --test tests/nyc-interlined-layouts.test.mjs` to compare shared platforms, track order, rail heights and switches across all scheduled services. The test groups stops and pass-throughs by physical level and direction. For each pair of routes it samples the shared section from each train's perspective. This catches small differences where the track count changes close to a station mark rounded to the simulator's 2 m grid.

The default interval is 8 m. Set `ATLAS_RAYS=1` to sample every half metre. The [Central Park West](../../tests/nyc-central-park.test.mjs), [Canal and Hoyt](../../tests/nyc-fulton-leads.test.mjs), [63 Street](../../tests/nyc-lex63.test.mjs), [125 Street](../../tests/nyc-lex125.test.mjs), [Flatbush Avenue](../../tests/nyc-flatbush.test.mjs) and [terminal tunnel](../../tests/nyc-running-tunnels.test.mjs) checks also inspect the rendered rails and vehicle clearance.

The geometry lives in [Flatbush](../../src/nyc-flatbush.ts), [Rogers Junction](../../src/nyc-rogers.ts), [station switches](../../src/nyc-station-points.ts) and [sidings](../../src/nyc-sidings.ts). The switches on unused roads are visible geometry. The trip simulation still controls the route.

Run `node --test tests/nyc-flatbush.test.mjs tests/nyc-rogers.test.mjs tests/nyc-station-points.test.mjs tests/nyc-adjacent.test.mjs tests/nyc-citywide.test.mjs`. The checks trace wheel positions onto both railheads, sweep the bodies through the tunnel, verify the order of the tracks in both directions and check connections to the next platform. Distances here describe a game model and are unsuitable for engineering use.
