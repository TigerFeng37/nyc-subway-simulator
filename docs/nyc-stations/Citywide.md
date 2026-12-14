# New York station and route model

The simulator builds a full course for the selected service, with station models along its path. In the trip selector choose a station, a service and a destination. At a stop, press **6** in the main game or **1** in the offline viewer. Walk with **WASD**, hold **Shift** to walk faster and drag to look around. **E** takes a marked connection and **X** lists trains at an eligible edge.

## Counting stations

| Unit | Subway | Staten Island Railway | Total |
| --- | ---: | ---: | ---: |
| Station records used by the map and service calls | 475 | 21 | 496 |
| Distinct MTA station IDs | 472 | 21 | 493 |
| Complexes | 424 | 21 | 445 |

Three subway stations each account for two records. Queensboro Plaza uses 718 and R09, 145 Street uses A12 and D13, and West 4 Street uses A32 and D20. The visual relationship varies. The 7 and N/W share an island at Queensboro Plaza, while the Sixth and Eighth Avenue lines run on different levels at West 4 Street.

The 30 service patterns run in both directions. There are 1,729 scheduled calls counting the origin of each run. The local and express patterns include 6X, 7X and FX. A2 identifies the A to Lefferts Boulevard. The 42 Street, Franklin Avenue and Rockaway Park shuttles use S, SF and SR. Aqueduct Racetrack is Manhattan-bound only. The SIR is included. Commuter rail, PATH, intercity trains, light rail and the AirTrain are outside the playable network. Some of that infrastructure appears in the scenery.

## Places to compare

Append the query to the game address. **Ride** and **Drive** start a session. The standalone file opens at the selected platform.

| Query | What to look for |
| --- | --- |
| `?line=7&station=718&dir=1` | Lower Manhattan-bound island with the N/W on its other edge. The upper structure follows the 7 out over the curve. |
| `?line=N&station=R09&dir=-1` | Upper Astoria-bound island with the Flushing-bound 7 opposite. Walk the [stairs to the lower level](Queensboro-Access.md). |
| `?line=6&station=635&dir=1` | Curved downtown island with moving edges. Walk up into the [raised gallery](Union-Gallery.md) between the high ceilings and over the tracks. |
| `?line=A&station=A32&dir=1` | West 4 Street. Walk between the two [service levels](Service-Levels.md). |
| `?line=Q&station=D42&dir=-1` | West 8 Street. The Brighton tracks are above the Culver tracks. |
| `?line=L&station=L20&dir=-1` | Wilson Avenue. Compare the open and enclosed aspects of the two levels. |
| `?line=A&station=H03&dir=1` | Howard Beach. Ride toward the Rockaways for the Jamaica Bay crossing. |

## Data and geometry

- [MTA station records](https://data.ny.gov/d/39hk-dx4f), [entrances](https://data.ny.gov/d/i9wp-a4ja), [equipment](https://data.ny.gov/d/94fv-bak7) and photo references are indexed in the [station atlas](NYC-Station-Atlas.html). The atlas covers the subway. The compiler adds the SIR. The runtime directory retains 2,054 entrance and 692 equipment records. A record can inform a sign or a staircase without implying a fully modeled street entrance.
- The [regular GTFS](https://www.mta.info/developers) selection is `20261028-fall-2026-pick-with-long-term-supplements`. The archived download's SHA-256 is `acb122715bd90aeacf61f4559722ccf0b7de9c63317200a6dd7480246488f1e6`. The compiler keeps explicit shape IDs, adds local stations passed by expresses and projects the route in metres east and south of 40.735° N, 73.99° W. Each driver sees the course in travel order. The 3D track follows smoothed bearings. Timetable samples give typical weekday intervals and running times for adjacent trains. The game does not stream real-time train positions.
- Local station corrections use the [MTA DOS Track LRS](https://data.ny.gov/d/dyuj-5if7) and station-specific plans, drawings and photography. See [Queensboro Plaza](Queensboro-Plaza.md) for a complete example. Elevations draw on measured rises and [outdoor samples](Station-Elevations.md). Interpolations and working clearances are model assumptions.
- Platform maps use © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/), via [BBBike New York](https://data.bbbike.org/osm/bbbike/NewYork/). The source PBF has SHA-256 `d128278787dc1de8f9abfad52d2768b3051c610d1239236b9059a5c18e7ae7f1`. There are 931 platform references including the shared Queensboro records. The polygon for the Queens-bound platform at Elmhurst Avenue is absent. The simulator uses the station section for that edge. Separate measurements document six disused platform outlines.
- The model uses the median transverse width through the central 74% of each outline. The fit keeps room for a full consist, platform furniture, stairs and a clear lane. Access traces give 221 stair, 31 lift and nine escalator matches. Other positions use station-specific evidence or the available clear bays. See [platform assignments](Platform-Track-Assignments.md), [signage](Platform-Signage.md), [interiors](Atlas-Interiors.md), [outdoor stations](Outdoor-Stations.md) and [passengers](Commuters.md).

All records have a 3D representation. Detail varies by site. Widths, clearances, slopes, adjacent buildings, the placement of some entrances and fixtures, and the extent of mezzanines remain estimates. The model combines individually researched complexes with repeatable architectural families. Several connections change scenes at a landing. It omits many back-of-house spaces, street routes and elevator journeys. It is intended for simulation, not navigation.

## Rebuild and verification

The checked-in runtime files support offline play without rebuilding the surveys. The tools are in [scripts/nyc-stations](../../scripts/nyc-stations). For a data refresh, run `atlas.py` before `timetable.py`, `ridership.py` and `platforms.py`. Place the extract at `artifacts/station-work/osm/NewYork.osm.pbf` before regenerating platform geometry. The geographic scripts need NumPy, Shapely 2 and pyosmium. Keep a consistent survey date across the platform outlines, the map, and the two yard models. Preserve the matching feed in `artifacts/station-work/gtfs/nyc.zip` when rebuilding the same release. A later release can change the shape IDs and stop sequences.

```sh
npm test
npm run build
node scripts/union-study/build.mjs
node --experimental-vm-modules scripts/union-study/check.mjs
CHROME_CHANNEL=chrome node scripts/union-study/browser.mjs
```

The [citywide sweep](../../tests/nyc-citywide.test.mjs) drives every service in both directions and checks grade changes, running clearance, platform coverage and train door positions. The standalone module check also exercises the final approach and door cycle at all 1,669 non-origin calls. The browser test opens the built file from disk in desktop and mobile viewports and fails on external asset requests.
