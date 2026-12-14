# Building 14 St–Union Sq

The [Union Square complex](NYC-Station-Handoff.md) has three station records. The Lexington gallery links both islands, with open views over the trains between crossings. Broadway and Canarsie have their own transfer stairs. The [gallery notes](Union-Gallery.md) describe where walking continues and where the simulator changes scenes.

## Try it

Search for **14 St–Union Sq**. Choose a route and direction. Use **6** for the platform camera. Drag to turn and walk with **WASD** while the train is stopped. For direct access, add `?station=635`, `?station=R20` or `?station=L03` to the simulator URL. For the tunnel approach, begin at the preceding stop.

For a standalone review, open [NYC-Union-Square.html](../../artifacts/NYC-Union-Square.html) in a desktop browser with WebGL 2. No server or network connection is needed. It includes the station renderer and vehicle models. The viewer omits audio and driving controls. The build command below recreates this local file.

- Press **1–4** to move between the platform, interior, window and cab. Use **Approach** to replay the final 215 m. Scroll to zoom.
- Start on the downtown 6. Look across the island to the 4. **Space** cycles the doors on your train. The neighboring train closes its own doors and departs after about 21 seconds. Check that only its edge retracts. **P** freezes the scene while you walk. **H** hides the controls.
- Reverse direction. Check the stagger between the two Lexington islands, the change in curvature, the red-framed recesses and the fixed edge on the uptown side.
- On Broadway, follow the green steelwork to the south stairs down to the L. On the L, check the two central transfer stairs, the east escalator and the hexagonal U panels. The equipment identifiers follow the access inventory.

## What the three scenes contain

| Line record | Selected services and stock | Platforms and finishes | Circulation |
| --- | --- | --- | --- |
| [635 · Lexington Avenue](NYC-Station-Atlas.html#station/635) | 6 local · 10 R62A cars, 4 express · 10 R142A cars | Four tracks, two staggered curved islands, side-platform remnants, blue steel with some teal uprights, white wall panels, framed recesses and LED clocks | Five stair flights on each island, two bridges and a raised gallery |
| [R20 · Broadway](NYC-Station-Atlas.html#station/R20) | N express · 8 R46 cars | Four tracks and two islands, green steel, decorated borders, illustrated 1828 panels and LCD clocks | Five up stairs and one down stair per island, EL219 uptown and EL220 downtown |
| [L03 · Canarsie](NYC-Station-Atlas.html#station/L03) | L local · 8 R143 cars | Two tracks and one island, ochre steel, green ceramic borders with hexagonal U inserts and LCD clocks | Six stairs, EL218 and moving ES219 |

The [citywide courses](Citywide.md) include intermediate platforms on express runs. The original short courses remain available to the model tests. The clock marks an arrived train with **Now**. Operating intervals, speed profiles and stock assignments are illustrative. Transfer links change services at selected landings. Elevator rides and complete street exits remain outside the model.

## Geometry and evidence

The 2026 atlas supplies line identifiers, track order, platform types, documented finishes, equipment, stair groups and the assignment of moving edges. [The site definitions](../../src/union.ts) hold editable model parameters. Top of rail is local Y = 0. The track tangent determines forward travel, and cross-track X is positive to the driver's right. Positive offsets in the stair table point north on the two north–south lines and west on the L. Each scenario follows its selected rail with adjacent rails offset from that alignment.

| Model parameter | Lexington | Broadway | Canarsie |
| --- | --- | --- | --- |
| Nominal boarding length | 160 m, with 1.4 m extra at the downtown north end for the outermost hatches | 187.5 m | 164 m |
| Island width | 8 m downtown, 6.2 m uptown | 5.69 m | 7.8 m |
| Platform above rail | 1.097 m | 1.134 m | 1.134 m |
| Nominal centerline to edge | 1.571 m downtown, 1.476 m uptown | 1.615 m | 1.615 m |

Treat these as scene dimensions. Historical lengths and plan proportions informed the choices. The 96 m Lexington stagger, bearing profiles, constant widths, lateral clearances, approach lengths, stair offsets, rises, colors, 4.572 m column grid and soffit heights are estimates. Surveyed grades, street heights, individual track centerlines and equipment footprints remain unresolved. The atlas measurements are untouched. The two travel directions have independent local paths. Combining them in one geographic scene will require a common surveyed alignment.

The two downtown banks have 30 modeled hatches per face. The installation uses door positions and truck chords for ten-car R62A, R142 and R142A formations. Each lip follows the sill and has its own throw. Changing the player train leaves the nominal platform span and height fixed. Count, stroke, stopping tolerance, warning graphics and timing are model choices. The [filler tests](../../tests/union-fillers.test.mjs) cover both jambs, centers, reversed cars, both banks and swept clearance. The [parallel service tests](../../tests/union-parallel.test.mjs) check the second train on its own curved rail.

## Rebuild and review

From the repository root with Node 24 or newer, the installed project dependencies and the generated train assets in place, run the following commands.

```sh
node --test tests/union*.test.mjs tests/nyc-station.test.mjs tests/nyc-track.test.mjs tests/nyc-traffic.test.mjs tests/audio.test.mjs
node scripts/union-study/build.mjs
node --experimental-vm-modules scripts/union-study/check.mjs
```

The last check links embedded modules, compares the packed assets byte for byte, and runs both directions of all four approaches. It also checks walking directions at different viewing angles. For visual changes, open the rebuilt viewer and repeat the platform, cab and window checks above.

## Reference trail

- [Station atlas](NYC-Station-Atlas.html) and [machine-readable records](NYC-Station-Atlas.json), including the MTA station, equipment and entrance inventories and the linked line galleries. The atlas documents original contributors and terms. The wall illustrations, trim and sign faces are drawn in code. The station uses existing project materials and poster artwork.
- [Union Square reconstruction, May 2024](https://commons.wikimedia.org/wiki/File:14_St-Union_Square_(NYC_subway_station_map).png) by Where as a Rose I will Wake, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Used to study relative locations and circulation.
- © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Reference traces include the [Lexington local](https://www.openstreetmap.org/way/509025001), [express](https://www.openstreetmap.org/way/817018810), [downtown](https://www.openstreetmap.org/way/509025007) and [uptown](https://www.openstreetmap.org/way/509025013) island areas, [Broadway](https://www.openstreetmap.org/way/509025036) and [Canarsie](https://www.openstreetmap.org/way/509025060). See also the access clusters listed in [union-stairs.ts](../../src/scene/union-stairs.ts).
