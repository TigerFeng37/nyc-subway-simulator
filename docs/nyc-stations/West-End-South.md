# West End Line from Bay Parkway to Stillwell Avenue

The D route has walkable elevated stations at Bay Parkway, 25 Avenue and Bay 50 Street. The Lookout views start on a sidewalk, move through the mezzanine and end at the trains. Follow the stair hoods to the outer galleries, cross the fare line through the open reader lane and choose the Manhattan or Coney Island staircase.

## Bay 50 Street

The [West End line history and photo gallery](https://www.nycsubway.org/wiki/BMT_West_End_Line) shows the location of the house, the access door to the yard catwalk and the wood and metal finishes. The [station plan](https://en.wikipedia.org/wiki/Bay_50th_Street_station) describes the stagger, the retained tower and its replacement. A [photograph of the shop at 2434 Stillwell Avenue](https://www.loopnet.com/Listing/2434-Stillwell-Ave-Brooklyn-NY/38624966/) gives the relationship of the building line, green globe stair and canopy.

The south house serves two pairs of opposed street stairs. The model uses four mapped entrance endpoints on the two sides of Stillwell Avenue. Bay 50 Street and Harway Avenue identify the streets reached in each direction. Their intersections are farther apart than the stair feet. The entry at the school faces the north end of the eastern pair. Geometry above the Manhattan platform includes both signal cabins and the employee access bridge. These are scenery. The six groups of glass panels use original curvilinear line work informed by the media and themes of [Daniel Zeller’s *Internal Connectivity*](https://www.mta.info/agency/arts-design/collection/internal-connectivity).

The switch sequence follows [Andrew Lynch’s October 2026 NYC track map, vanshnookenraggen](https://www.vanshnookenraggen.com/_index/docs/NYC_full_trackmap.pdf). The drawing supplied the order and handedness of the connections. Dimensions in the scene come from the simulator and the [OpenStreetMap survey](https://www.openstreetmap.org/way/58448892) by [OpenStreetMap contributors, ODbL](https://www.openstreetmap.org/copyright). D14 and [D15](https://www.openstreetmap.org/way/103081437) meet the Manhattan-bound track at 111.02 m south and 145.31 m north of the midpoint of the two decks. The southern diamond connects both passenger tracks with the end of the centre road. The north end has two successive single diagonals. The yard curves meet each playable D alignment independently, retaining the existing Coney survey beyond the curves and keeping other services’ views of the yard. The route remains on its scheduled local track. The old surface line on the diagram is inactive.

## 25 Avenue

The [station description](https://en.wikipedia.org/wiki/25th_Avenue_station) places a single stair on each side platform and four street stairs at 86 Street. The location of the suspended room follows the corner entrances, with steel hangers, light-coloured wall panels and a timber floor. The four glazed windscreen compositions use original circular and floral patterns guided by [Amy Cheng’s *Rediscovery*](https://www.mta.info/agency/arts-design/collection/rediscovery).

## Bay Parkway

The [historic structure](https://nationalhistoricalregister.com/new-york/brooklyn/bay-parkway-station-dual-system-brt-05000670/) includes ornamental concrete over steel at the intersection. The [station layout](https://en.wikipedia.org/wiki/Bay_Parkway_station_(BMT_West_End_Line)) and [platform photographs](https://commons.wikimedia.org/wiki/File:Bay_Parkway_D_Line_NYC_Subway_Station.jpg) inform the island canopies, south tower, two stairs per island, four corner entrances and suspended control room. [Xin Song’s *Tree of Life*](https://www.mta.info/agency/arts-design/collection/tree-of-life) is a two-sided laminated window. The in-game interpretation uses an original symmetrical branching pattern with coloured leaves and birds on the inside and dark silhouettes from the street. The pair of scissors is south of the station, with clear running roads to the north.

[The MTA equipment inventory](https://data.ny.gov/d/94fv-bak7) identifies EL376 from street to mezzanine, EL377 to the Manhattan island and EL378 to the Coney Island-bound platform. All three work. Stair counts, fare equipment and locations use [MTA entrances and exits](https://data.ny.gov/d/i9wp-a4ja), [station amenities](https://data.ny.gov/d/6yjv-fk7g) and [local survey geometry](https://www.openstreetmap.org/node/7576287390). EL376 is placed beside the mapped street stair, with a small bridge onto the gallery. The equipment coordinates are approximate and do not always coincide with platform centre lines.

## Scope and checks

Stair runs, intermediate floor heights, room dimensions, window spacing, ornamental details, tower elevations and surrounding storefronts are estimates. The individual pieces of artwork are original procedural interpretations. Photographs and the track diagram are references only. No such files are bundled.

Run `ATLAS_RAYS=1 node --test tests/nyc-west-end.test.mjs tests/nyc-coney.test.mjs tests/nyc-station-points.test.mjs`. These exercise the two approaches, switch and yard alignments, clear walks to all street corners, inter-platform changes, opening doors, vertical movement and standing heights. The corresponding pedestrian checks are in `tests/nyc-hub-pedestrians.test.mjs`.
