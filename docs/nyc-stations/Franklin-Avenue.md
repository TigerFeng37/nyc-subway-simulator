# Franklin Avenue and Fulton Street

## Walk the transfer

Start at Franklin Avenue on the Franklin Avenue Shuttle (`?line=SF&station=S01`) or the C (`?line=C&station=A45`). Choose the platform view. From the shuttle, walk past the end of the train under the red canopy.

| Destination | Route from the shuttle |
| --- | --- |
| Euclid Avenue C | Take the long stair beside the up escalator. Turn toward the street gates, stay inside the paid area and descend the next stair. Turn left on the landing and go down four steps. |
| Manhattan C | Follow the colored windows to the short stair. Turn right at the bottom and cross the enclosed bridge over Fulton Street. At the far side take the stairs, turn back at sidewalk level and continue down to the lobby. Turn right toward the platform opening beside the elevator. |
| Step-free route | EL339 serves the shuttle, bridge, street lobby and Euclid Avenue platform. For Manhattan, select the bridge and use EL340 on the opposite side. The shuttle-level door of EL339 opens on the far side of the car. |

Both C platforms open at the Franklin Avenue end. The former Classon Avenue exit is closed. The A uses the center tracks without stopping. The two exit controls are scenic boundaries. The walkable routes remain within fare control.

## Reference and scale

* Andrew Lynch’s [New York City track map](https://www.vanshnookenraggen.com/_index/docs/NYC_full_trackmap.pdf) shows the single, west-side shuttle platform ending south of Fulton Street, the four IND tracks and the staggered side platforms. The Manhattan platform extends about 11 m farther west than the Euclid Avenue platform in the mapped outlines. The opening from the north lobby follows that offset.
* [Candy Chan's drawing for Project Subway NYC](https://images.squarespace-cdn.com/content/v1/55ababf2e4b064e8b6004ad2/50c4bf80-3c38-4d96-a8e7-f5c975942e12/28%2B-%2B%2BN04.jpg) and the [station layout](https://en.wikipedia.org/wiki/Franklin_Avenue_station_%28Fulton_Street%29#Station_layout) establish separate approaches to the C platforms, the short drop to the bridge and the return on Franklin Avenue.
* The [MTA equipment inventory](https://data.ny.gov/Transportation/MTA-Subway-Elevator-and-Escalator-Asset-Inventory/94fv-bak7) and [entrance data](https://data.ny.gov/Transportation/MTA-Subway-Entrances-and-Exits-2024/i9wp-a4ja) are recorded under complex 627 in the [station atlas](NYC-Station-Atlas.json). The 30-foot rise of ES352 gives 9.144 m from the street lobby to the shuttle. The bridge stands an estimated 6 m above the lobby and the C platforms 7.56 m below it. Other dimensions, the orientations of the lift doors, booth position and stair runs are estimates fitted to the game's track and walking clearances.
* The two track axes and the angle at the headhouse follow the [shuttle platform](https://www.openstreetmap.org/way/426452974), [two](https://www.openstreetmap.org/way/904344143) [IND platforms](https://www.openstreetmap.org/way/904344144), [station house](https://www.openstreetmap.org/way/311673455) and [bridge](https://www.openstreetmap.org/way/311673456) mapped by [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The [site drawing](../../src/nyc-franklin.ts) uses a common origin for both platforms.

## Appearance

* [The view from the end of the shuttle platform](https://commons.wikimedia.org/wiki/File:Franklin_El_%40_Fulton_Street%3B_Exits_to_Fulton_Street_Subway.jpg) and [the view down the well](https://commons.wikimedia.org/wiki/File:Franklin_Av_lobby_vc.jpg) guided the red canopy, lighter ceiling ribs, pendant fittings, black pickets and glazed upper gallery. The 29 windows use original geometric designs inspired by the subjects and palette of Eric Pryor's [Life and Continued Growth](https://www.mta.info/agency/arts-design/collection/life-and-continued-growth).
* The [southwest doors](https://commons.wikimedia.org/wiki/File:Fulton_Franklin_subway_entrance_jeh.JPG), [bridge stair](https://commons.wikimedia.org/wiki/File:Franklin_Av_transfer_2_vc.jpg) and [north elevator tower](https://commons.wikimedia.org/wiki/File:Franklin_Av_transfer_vc.jpg) show the green metal window grids, wire panels, low skirts and red roof. The [station agent assignment list](https://www.twulocal100.org/sites/twulocal100.org/files/sa_summer_pick_notice_2024.pdf#page=18) identifies booth N114.
* The [February 2026 stair photograph](https://commons.wikimedia.org/wiki/File:Franklin_Av_Fulton_td_%282026-02-08%29_14_-_IND,_Transfer_Stairs.jpg) shows the four yellow-edged risers, turn and pipes. The [north transfer sign](https://commons.wikimedia.org/wiki/File:Franklin_Avenue%3B_Staircase_to_Euclid-bound_and_BMT_Franklin_Shuttle.jpg), [station platform](https://commons.wikimedia.org/wiki/File:Franklin_Av_Fulton_td_%282026-02-08%29_11_-_IND.jpg) and [IND tile survey](https://www.nycsubway.org/wiki/IND_Station_Tile_Colors) informed the separate C and S destinations, clear column-free platforms and green tile treatment.

Run `ATLAS_RAYS=1 node --test tests/nyc-franklin.test.mjs` to check the full walk in both directions from each line, moving escalator, elevator doors and shafts, route choices and passing A trains.
