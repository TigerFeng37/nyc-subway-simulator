# Second Avenue and the 63 Street tunnel

Select a full **Q** route to visit 72, 86 and 96 Streets and the two directional levels of Lexington Av/63 St. **M** serves Lexington Av/63 St and Roosevelt Island in the modeled daytime service. At the three Second Avenue islands you can walk from a platform up to the mezzanine, look into the stairwells and return by a different flight. At Roosevelt Island the walkable bridge connects the two side platforms.

## Sections and elevations

[NYU's New York case study, table 3](https://transitcosts.com/wp-content/uploads/NewYork_Case_Study.pdf#page=54) gives a platform length of 615 ft and nominal width of 30 ft at all four Second Avenue project stations. Its depth datum is the running rail. [Arup's project account](https://www.arup.com/projects/second-avenue-subway/) distinguishes extended station excavations from the passenger platform itself. This model uses the passenger length.

| Station | Street to rail in model | Usable width per platform | Upper spaces represented |
| --- | --- | --- | --- |
| 72 St, Q03 | 30.48 m | 8.475 m | Full lower concourse, high ribbed vault |
| 86 St, Q04 | 25.60 m | 8.475 m | Full lower concourse, high ribbed vault |
| 96 St, Q05 | 16.46 m | 8.475 m | Shallower hall with longitudinal ceiling coffers |
| Lexington Av/63 St, B08 | 39.32 m westbound, 45.02 m eastbound | 9.32 m | Two separate islands, stair and lift connections represented on each |
| Roosevelt Island, B06 | 31.61 m | 5.38 m | Higher chamber around the cross-track bridge, first bank up from the bridge |

The first four upper rail depths follow table 3. The choice of level for the 63 Street depth, vertical separation of 5.7 m, platform widths, Roosevelt Island depth, mezzanine rise of 4.83 m and shaft positions are estimates. The two Roosevelt Island platforms allow room for the side-by-side stairs and escalators, steel barriers and a continuous aisle. Their 5.38 m width includes that clearance allowance.

The mapped lengths, station ends and stair groups were checked against [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under the Open Database License. Compare [72 St](https://www.openstreetmap.org/way/907192926), [86 St](https://www.openstreetmap.org/way/907191897), [96 St](https://www.openstreetmap.org/way/907191896), [Lexington upper](https://www.openstreetmap.org/way/907193902) and [lower](https://www.openstreetmap.org/way/907193903), and [both Roosevelt](https://www.openstreetmap.org/way/907909895) [Island platforms](https://www.openstreetmap.org/way/907909896). Geometry is procedural and intentionally retains the same layout as a train reverses.

## Track approaches

Ride downtown from 96 Street in the front view. The two diagonals cross between 137 and 211 m from the platform center. The [two tunnel openings](Running-Tunnels.md) begin another 12 m beyond the last switch. On arrival from 86 Street the entire crossing is visible as you leave the tube.

At [Lexington Avenue and 63 Street](Stacked-Platforms.md#lexington-avenue-and-63-street), westbound trains share the upper island and eastbound trains share the lower one. On each floor the Q runs along the north wall and the M along the south wall. Take either train west from the station to see the connecting switches on that level. The [approach tests](../../tests/nyc-lex63.test.mjs) compare the track across the island with a ride on the other service.

## Platform to lower mezzanine

The [MTA equipment inventory](https://api-endpoint.mta.info/Dataservice/mtagtfsfeeds/nyct%2Fnyct_ene_equipments.json) provides landing descriptions, equipment IDs and direction of travel. The game does not use real-time outage data. Offsets below are in metres from platform center, positive toward 96 St or Queens.

| Station | Modeled flights and equipment |
| --- | --- |
| 72 St | Paired escalator and stair at +70, −22 and −71. ES287 and ES285 run up and ES286 runs down. A double stair reaches +27, with EL259 near +6.4 |
| 86 St | Same four openings. ES275 and ES273 run up, ES274 runs down and EL249 stands between the internal flights |
| 96 St | Same four openings. ES202 runs down at the 96 Street end. ES220 and ES200 run up toward the center and 94 Street. EL247 is the platform lift |
| Lexington Av/63 St | ES407–408 and ES409–410 meet at the lower Lexington mezzanine. EL402 stands near −40. Three interlevel stairs and the EL440–443 enclosure occupy the remainder of each island |
| Roosevelt Island | Each side has two stairs, two upward machines from ES417–420, and EL403 or EL404. The crossing runs between −60.2 and −35.8. ES414–416 rise from the western end of the lower bridge |

The same opening rectangles control the walk, shaft cuts, header positions and balustrades. Escalators carry the camera when it is on the moving steps. At the three Second Avenue stations and Roosevelt Island, the walking area ends at the first paid mezzanine. At [Lexington](Stacked-Platforms.md), both islands and the western escalator landings load together. The street connections and elevator doors remain scenic.

## Photographic checks

- The [AIA project description](https://www.aiany.org/architecture/featured-projects/view/second-avenue-subway-stations/) and [lighting photographs](https://www.dgalight1.com/second-avenue-subway) informed the clear spans, steel rails, porcelain joints, neutral paving and bright continuous light channels. The [72 Street platform](https://commons.wikimedia.org/wiki/File:72nd_St_-_2_Av_-_Platform.jpg), [86 Street gallery](https://commons.wikimedia.org/wiki/File:86th_Street_Second_Av._Subway_Station_Unveiled_%2831863534822%29.jpg), [96 Street opening](https://www.metro-magazine.com/photo-galleries/photos-first-look-at-second-avenue-subways-96th-st-station) and [motto details](https://www.iridetheharlemline.com/2020/12/28/e-pluribus-unum-new-yorks-new-motto-coming-to-a-station-near-you/) show the changing ceiling, lintels, station IDs and views through the stairwell.
- The [Roosevelt Island vault](https://www.nycsubway.org/perl/show?98678) and [August 2025 steel barrier photographs](https://rooseveltislander.com/2025/08/27/mta-completes-installation-of-subway-platform-edge-protection-barriers-at-roosevelt-island-train-station/) informed the ribbed metal shell, red suspended lighting, white curved ceramic walls, brown paving and paired metal screens. [Escalator photographs](https://rooseveltislander.blogspot.com/2019/09/after-6-months-being-out-of-service.html) show the intermediate passage finish.
- Compare [Lexington Avenue columns](https://www.subwaynut.com/ind/lexingtonf/p5.php), [the replacement elevator](https://www.fortecc.com/post/new-elevator-at-lexington-ave-63rd-station-in-manhattan), [the Third Avenue bank](https://www.nycsubway.org/perl/show?146894) and [station layout](https://en.wikipedia.org/wiki/Lexington_Avenue%E2%80%9363rd_Street_station#Station_layout). The western supports and transfer stairs leave a much longer open section on the east.
- Original procedural studies stand in for the public art. The [MTA's 72 Street](https://www.mta.info/agency/arts-design/collection/perfect-strangers), [86 Street](https://www.mta.info/agency/arts-design/collection/subway-portraits) and [Lexington Avenue](https://www.mta.info/agency/arts-design/collection/elevated) project pages and [96 Street reference views](https://subwaynut.com/second_ave_subway/96_street/p2.php) informed the placement of standing figures, portrait panels, amber glass and blue friezes. The simulator loads no reference photographs.

## Verification

Run `ATLAS_RAYS=1 node --test tests/second-avenue.test.mjs tests/nyc-lex63.test.mjs` to trace both diagonals at 96 Street every 25 cm and check the Q and M approaches at Lexington Avenue every meter. The 96 Street check loads the station and the running tunnel together so the test can detect a wall across either switch.

[Route tests](../../tests/second-avenue.test.mjs) cover both service directions, both Lexington levels, overhead clearances along the walking path, lift and handrail collision, escalator directions, the Roosevelt Island bridge and walking aisle, and the mesh barriers at the doorways of eight-car M and ten-car F formations. [Interior tests](../../tests/atlas-interior.test.mjs) check cuts in the ceiling and the lifetime of station materials.
