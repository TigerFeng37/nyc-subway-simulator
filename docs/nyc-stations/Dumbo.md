# High Street and York Street

With the development server running, start on the [A](http://127.0.0.1:5287/?line=A&station=A40), [C](http://127.0.0.1:5287/?line=C&station=A40) or [F](http://127.0.0.1:5287/?line=F&station=F18). Walk the paid areas from either platform edge to the fare gates. Each station has its own entrance system. There is no transfer passage between them.

Andrew Lynch’s [NYC Subway Track Map](https://www.vanshnookenraggen.com/_index/docs/NYC_full_trackmap.pdf) guided the track layout. Both platforms are two-track islands. The A/C island runs across Cadman Plaza between Cranberry Street and the turn toward Jay Street. The F island runs south from the Rutgers tube. Its scissors crossover lies beyond the south end toward Jay St–MetroTech. The models use the simulator’s track alignments and straight platform tangents.

## High St–Brooklyn Bridge

Four stairways feed a full-length corridor one level above the platform. Stay beside the stair openings to walk from one end to the other. Either end has a fixed staircase beside the moving escalators.

| End | Going up | Going down | View beyond the gates |
| --- | --- | --- | --- |
| Cadman Plaza West | ES321 and ES350 | ES322 | Booth and street stairs |
| Adams Street and Red Cross Place | ES323 | ES324 | Tiled passage under Adams Street |

The [MTA equipment register](https://api-endpoint.mta.info/Dataservice/mtagtfsfeeds/nyct%2Fnyct_ene_equipments.json) is recorded under complex 173 in the [station atlas](NYC-Station-Atlas.json). It specifies a 37 ft rise at Adams. Inconsistent measurements at Cadman Plaza West are interpreted as 39 ft 11½ in for all three units using the more detailed ES350 entry. The [western landing photograph](https://commons.wikimedia.org/wiki/File:High_St_IND_td_%282019-08-23%29_14.jpg) shows the stair between the two original units and ES350. The [rehabilitation contractor](https://www.fortecc.com/post/forte-construction-celebrates-substantial-completion-of-mta-replacement-of-12-escalator-project) documents the renewed equipment.

The [IND Eighth Avenue survey](https://www.nycsubway.org/wiki/IND_8th_Avenue_Line#High_Street-Brooklyn_Bridge) and photographs of the [tile band](https://commons.wikimedia.org/wiki/File:High_St_wall_vc.jpg), [platform](https://commons.wikimedia.org/wiki/File:High_St_IND_td_%282019-07-04%29_02.jpg) and [enamel name board](https://commons.wikimedia.org/wiki/File:High_Street_Brooklyn_Bridge_Station_Sign.jpg) show the distinction between HIGH below the violet band and the full Brooklyn Bridge wording on modern signs. The [lower mezzanine](https://commons.wikimedia.org/wiki/File:High_St_IND_td_%282023-04-17%29_08a_-_Lower_Mezzanine.jpg), [stair lining](https://commons.wikimedia.org/wiki/File:High_St_stairway_vc.jpg) and [Adams entrance photographs](https://commons.wikimedia.org/wiki/Category:High_Street_IND_eastern_entrances) informed the glazed arrows, older street names, diamond tile and utility runs. The model places the corridor 4.62 m above the platform and uses a 181 m gallery between the end lobbies. The 54 m underpass beyond the eastern turnstiles follows the [mapped passage](https://www.openstreetmap.org/way/809728338). Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).

## York St

Head toward the East River end of the island. Both sides of the divided stair rise to the long inclined pedestrian tunnel. The gates are inside the ventilation building at York and Jay. The southern end of the island has no public stair.

The [IND Sixth Avenue survey](https://www.nycsubway.org/wiki/IND_6th_Avenue_Line#York_Street), [pedestrian tunnel photographs](https://commons.wikimedia.org/wiki/Category:York_Street_pedestrian_tunnel) and [entrance study](https://shermanarchitects.com/portfolio/york-street-subway-station/) describe the route to the single entrance. The model divides the 32 steps into two flights rising 5.28 m in total. A further rise of 12.07 m over 83.29 m of inclined passage reaches the fare control. Those lengths and grades are estimates.

The [station capacity study coverage](https://www.amny.com/nyc-transit/york-street-second-entrance-brooklyn-subway/) and [platform photograph](https://commons.wikimedia.org/wiki/File:York_Street_%28IND_Sixth_Avenue_Line%29,_Sept_2017_2.jpg) informed the six large round supports under the Manhattan Bridge. The [pale running bond](https://commons.wikimedia.org/wiki/File:York_Street_Station_002.jpg) wraps each pier. The [wall photograph](https://commons.wikimedia.org/wiki/File:York_Street_Station_003.jpg) shows YORK set into the narrow periwinkle band above diagonal red and white boards and a yellow pipe. The [IND tile chart](https://www.nycsubway.org/wiki/IND_Station_Tile_Colors) guided both stations’ band widths and palettes.

## Scale and checks

The [MTA turnstile records](https://data.ny.gov/d/uu7b-3kff) for December 2021 show three lanes each at N100, N101 and N530. The [November 2026 equipment inventory](https://data.ny.gov/d/6yjv-fk7g) also lists six turnstiles at High Street and three at York Street. The two High Street banks sit at opposite ends of the station.

The [MTA entrance data](https://data.ny.gov/Transportation/MTA-Subway-Entrances-and-Exits-2024/i9wp-a4ja/about_data) identify the exit clusters. Well positions, pier diameters, wall finishes, passage widths, gate layouts and the views into unpaid areas are fitted estimates. The street stairs beyond fare control are partial scenery. The game uses original geometry and procedural surfaces. No reference photographs or map images ship with the models.

Run `ATLAS_RAYS=1 node --test tests/nyc-dumbo.test.mjs` to check the platform edges, label text, stairways, motor directions, clearances, gate boundaries and return walks for both directions of each service variant.
