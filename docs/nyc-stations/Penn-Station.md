# The two 34 Street–Penn Stations

The Seventh Avenue and Eighth Avenue stations have separate paid areas. Each has four tracks, two outside local platforms and a central express island. You can walk between platforms on the same avenue. The model ends at the fare controls leading out toward the streets and commuter concourses. It does not offer a free subway transfer across Penn Station.

| Start the ride on | Island | Outside platforms | Elevators between the platforms and lower passage |
| --- | --- | --- | --- |
| 34 St–Penn Station, Seventh Avenue (128) | 2 and 3 | 1 | EL214, EL215 and EL216 |
| 34 St–Penn Station, Eighth Avenue (A28) | A, including the alternate A itinerary | C and E | EL226, EL227 and EL228 |

On Seventh Avenue, take the stairs on either side of the express elevator to explore the 33rd Street crossing. There are also separate underpasses at 32nd and 34th. The model includes twelve platform stair flights. Look for the high entrance at R140, the customer service booth at R138, light through the arched panels and the blue bird borders above the old Pennsylvania tablets.

On Eighth Avenue, try the paid passage from the south end of the A platform. The route turns along the east side of the station to reach the 34th Street crossing. The north passage crosses at 35th Street. The model includes ten platform stair flights, a platform-level connection to the commuter concourse at the south end, the N067 booth and a sequence of curved mosaic panels on the way around the corner.

## How the model was fitted

- The [Penn Station Area FEIS, transportation chapter](https://esd.ny.gov/sites/default/files/PSACLUIP-FEIS-14-Transportation.pdf#page=48), figures 14-9, 14-10a and 14-10b, locates the platform openings, paid passages, entrances and controls. The rooms follow the existing circulation on those plans. Proposed expansion work is excluded.
- In the [mapped platform outlines](../../src/nyc-dimensions.ts), the middle platform runs about 31 m farther south on Seventh Avenue and 19 m farther north on Eighth Avenue than the mean position of the local platforms. Train berths, platform walls, adjacent trains and direction changes use these offsets. Platform data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0.
- Elevator identifiers and landings come from the [MTA equipment inventory](https://data.ny.gov/Transportation/MTA-Subway-Elevator-and-Escalator-Asset-Inventory/94fv-bak7). The lower walks are fitted at 4.68 m and 4.86 m below platform level, respectively. These depths, individual stair widths, shaft sizes and wall thicknesses are estimates that leave room for the structure and track bed.
- The surface references include [the IRT West Side Line archive](https://www.nycsubway.org/wiki/IRT_West_Side_Line#34th_Street-Penn_Station), [a recent IRT view](https://www.nycsubway.org/perl/show?161349), [the Seventh Avenue mosaic](https://commons.wikimedia.org/wiki/File:34St7AvSubwayMosaic.jpg), the [IND platforms](https://subwaynut.com/ind/34a/p2.php) and [entrance galleries](https://subwaynut.com/ind/34a/p4.php).
- The glass arches and circus imagery are original, simplified interpretations drawn for the game. See MTA Arts & Design on [Arches of Old Penn Station](https://www.mta.info/agency/arts-design/collection/arches-of-old-penn-station) and [The Garden of Circus Delights](https://www.mta.info/agency/arts-design/collection/garden-of-circus-delights) and the [photographic walk through the passage](https://artintrainsight.substack.com/p/the-garden-of-circus-delights-eric).

## Checks

[The walk model](../../src/scene/penn-station.ts) builds the pockets behind the platform walls and the passages under the rails. [Concourse work](../../src/scene/penn-concourse.ts), [station finishes](../../src/scene/penn-finish.ts), [mosaics](../../src/scene/penn-mosaics.ts) and [wall tile](../../src/scene/penn-tiles.ts) share its axes.

Run `ATLAS_RAYS=1 node --test tests/nyc-penn.test.mjs` to test both directions on every modeled service, including the stair routes, elevators, passenger choices, headroom, platform offsets and curved art walls. See [track geometry](Track-Map.md) for the approaches.
