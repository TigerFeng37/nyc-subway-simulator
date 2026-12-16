# Jay St–MetroTech

Start on the R island and head toward its **west end** for the A, C or F. The stairs to Bridge and Lawrence streets at the other end only cross the R tracks. On the IND, signs at the separate Myrtle Avenue crossover send riders back along the platforms for the R.

## Plan and circulation

[Andrew Lynch’s New York City subway track map](https://www.vanshnookenraggen.com/_index/docs/NYC_full_trackmap.pdf) shows the A/C on the two inside tracks with the F outside. Both islands serve one direction each. The R pair crosses underneath along Willoughby Street with its own single island to the east. The game draws this geometry locally and ships no reference map images.

Moving north from the IND platforms, the three scissors crossovers link the Manhattan-bound F and A/C, the two A/C roads, then the Brooklyn-bound A/C and F. The two-track crossover south of York Street sits before the F tracks spread around the A/C tracks. The R has a separate crossover west of the former Lawrence Street platform. The switch lengths fit the game’s track spacing. These connections are visible trackwork and do not alter the scheduled routes.

[Candy Chan’s station drawing](https://images.squarespace-cdn.com/content/v1/55ababf2e4b064e8b6004ad2/18c93c4a-8ada-4f01-b0a2-d6315fa8f568/26%2B-%2BD03.jpg) and [the station layout](https://en.wikipedia.org/wiki/Jay_Street%E2%80%93MetroTech_station#Station_layout) guide the divisions between mezzanines. The [platform outlines](../../src/data/nyc-platforms.json) use OpenStreetMap ways [904597215](https://www.openstreetmap.org/way/904597215), [904597216](https://www.openstreetmap.org/way/904597216) and [904597698](https://www.openstreetmap.org/way/904597698), © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). In the local Jay Street frame the R island centre is 107.71 m east and 30.06 m south of the IND midpoint. The model squares up the tracks at the crossing and uses the simulator’s 187 m decks. The traced islands are about 183 m long.

* **IND, A41.** Each island has two stairs to the northern crossover, four to the main hall and a working lift to the main hall. EL707 serves Manhattan trains and EL708 serves Brooklyn trains. [Jeremiah Cox’s IND photographs](https://www.subwaynut.com/ind/jay_metrotecha/index.php) show the partition, the gallery railing and the transfer mouth. His [later views](https://www.subwaynut.com/ind/jay_metrotecha/p3.php) show the signs directing riders via the platform.
* **BMT, R29.** From west to east the transfer bank has EL709, descending escalator ES356, a stair with a sideways offset at the intermediate landing and ascending escalator ES357. The two escalators emerge at different heights. The route around the lift, dark blue arch and upper return rail follow the [BMT photographs](https://www.subwaynut.com/bmt/lawrencem/index.php), [stair detail](https://www.subwaynut.com/bmt/lawrencem/p2.php) and [upper landing and lift plate](https://www.subwaynut.com/ind/jay_metrotecha/p2.php). The separate eastern mezzanine has four stairs, green steelwork, early tile arrows and the [six steps up to Lawrence Street](https://www.nycsubway.org/wiki/BMT_Broadway_Line#Jay_Street-Metrotech).
* **Willoughby Street.** The 175 ft connection has two stair flights, two escalators and a through lift, consistent with [the builder’s account](https://www.citnalta.com/masstransit). The [MTA inventory](https://data.ny.gov/Transportation/MTA-Subway-Elevator-and-Escalator-Asset-Inventory/94fv-bak7) supplies the escalator rises of 25 ft 10 7/16 in and 24 ft 4 7/16 in. The identifier EL709 is visible in the photographs. EL706 and EL327X mark street access at the gates. Playable paths end at fare control.

With the R floor at zero, the model sets the stair elbow at 4.08 m, Bridge Street passage at 4.17 m, Lawrence landing at 5.16 m, IND platforms at 5.12 m and IND hall at 8.99 m. These levels, the grades joining the escalator heads, widths, gate locations and structural bay spacing are visual fits within the train and walking clearances.

## Materials and wayfinding

The R keeps the [dark curved tunnel walls and column-free western extension](https://www.nycsubway.org/wiki/BMT_Broadway_Line#Jay_Street-Metrotech). Ribs, cable racks and the green column line distinguish it from the IND. The two IND islands have different supports, including white tile with navy bands and concrete building piers on the Brooklyn side. A closed rolling shutter across the Brooklyn-bound F marks the old revenue-train loading point. Its position within a bay is estimated.

The [MTA’s account of Ben Snead’s *Departures and Arrivals*](https://www.mta.info/agency/arts-design/collection/departures-and-arrivals) gives the curved wall’s 103 ft length. Original drawings of birds, beetles and fish repeat in mirrored pairs on the gallery side of the wall. The [Accessible Station Lab](https://www.mta.info/accessibility/innovations/stationlab/how-we-set-up) and [Sergey Kadinsky’s June 2026 photos](https://forgotten-ny.com/2026/06/secrets-of-jay-street-metrotech/) informed the blue guidance bars, decision pads, tilted relief map, restroom display and shutter. The guide strips follow the in-game landings. The relief map and dot patterns are illustrative. The game builds all graphics locally and ships no photographs.

## Checks

Run `ATLAS_RAYS=1 node --test tests/nyc-jay-street.test.mjs`. The cases enter from A, C, both F directions and both R directions. They cover platform and stair clearances, lift rides, each route between the islands, the separate Lawrence and Bridge controls, the gallery rail and the partition at Myrtle.

Run `node --test tests/nyc-brooklyn-points.test.mjs` for the track order and rail contacts at the crossovers.
