# Proposing another city

The game currently loads the New York City network. There is no city selector, asset importer or drop-in route format. A small, independently testable contribution makes it easier to agree on the conventions before building a whole line.

## A first contribution

Pick one of these starting points.

- **Route data.** Propose two consecutive stops on one service. Give both directions, stable stop and platform IDs, travel order, coordinates and their reference system, approximate distance, and the door side facing forward. Mark estimates. If express and local trains share the area, say which service the example follows.
- **Rolling stock.** Share a dimensioned sketch or a preview of one car. Include car length, body width, floor height, track gauge, door centers and clear door width in metres. For a model, include the scale, axes, origin, triangle count and texture sizes.
- **Code.** Add a small test that separates a service identifier from its displayed label. For example, the two A branches use separate identifiers and share the same route bullet. A test can use fictional coordinates and two distinct city IDs.

Describe the source and reuse terms in the [contribution notes](../CONTRIBUTING.md#assets-and-data). For a route proposal, a table in an issue is enough to start.

## How the New York network works

| Area | What to account for |
| --- | --- |
| Route identity | `src/nyc-services.ts` defines the service patterns and their display labels. A train’s route, the platform ID and the station complex can all differ. |
| Map | `src/data/nyc-paths.json` stores paths as `[x, y, d]` in metres. The horizontal axes point east and south. A new origin also needs matching map and scenery data. |
| Track | `src/nyc-journey.ts` builds the two directions. Track distance increases in travel order in both directions. The door side is `-1` for left and `1` for right. |
| Scene and fleet | `src/train/fleet.ts` supplies car dimensions and door positions. Check platform clearances, curves, train length and door alignment. |
| Service | `src/nyc-timetable.ts` uses simulated service patterns. Account for local calendars, daylight saving time and overnight service. |

## A distance check

Use `Course.chainage()` to check the map position at both endpoints and the midpoint of a proposed segment in each direction. The map distance can differ from the length of the simulated track.
