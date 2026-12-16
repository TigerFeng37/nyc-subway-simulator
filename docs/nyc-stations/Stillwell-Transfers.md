# Stillwell Avenue and West 8 Street transfers

See [Coney Island](Coney-Island.md) for the terminal survey, yard, double-deck approaches and waterfront. See [West End](West-End-South.md) and [Brighton Beach](Brighton-Beach.md) for the adjoining routes.

## Coney Island–Stillwell Avenue

The four islands share one physical orientation, even though the F and Q arrive from the opposite end of the station from the D and N. Track plates under the solar roof and signs in the passages follow the [station layout](https://en.wikipedia.org/wiki/Coney_Island%E2%80%93Stillwell_Avenue_station).

| From east to west | Tracks | Lower hall access | Northern bridge |
| --- | --- | --- | --- |
| Sea Beach N | 1 and 2 | Ramp and stairs | Stairs or EL701 |
| Brighton Q | 3 and 4 | Ramp and stairs | Stairs |
| Culver F | 5 and 6 | Ramp and stairs | Stairs |
| West End D | 7 and 8 | Steps at the bottom of the ramp, separate stairs | Stairs or EL702 |

For a step-free trip to the D from the lower hall, take the N ramp, ride EL701, cross the enclosed bridge and descend in EL702. The doors open on opposite sides of each car at the two levels. Use the lower hall to transfer among the other three lines by ramp. The halls meet the Surf and Mermaid Avenue fare areas. Lookout cycles through the train shed, bridge, lower ramp and transfer hall as well as the views over Coney Island.

The [MTA elevator and escalator inventory](https://data.ny.gov/d/94fv-bak7) distinguishes the two public lifts from EL399, which is excluded from the playable route. The four simulated 198 m islands are straight and level. Both lifts use EL702’s 16 ft 3 in rise to meet a level bridge. The recorded 27 ft 9 in rise for EL701 and the varying real platform elevations are simplified. Ramp runs, landings, wall placement and stair counts are fitted to the simulation. The [MTA station inventory](https://data.ny.gov/d/6yjv-fk7g) informs gate and vending machine counts. The split between the two fare areas is approximate.

The [shed design](https://www.fxcollaborative.com/projects/37/stillwell-avenue-terminal/), [entrance design](https://ddp-ny.com/projects/stillwell-avenue-station/) and [interior photography](https://commons.wikimedia.org/wiki/Category:Coney_Island_%E2%80%93_Stillwell_Avenue_terminal_interior) informed the blue steelwork, windows, deck details and signs. The block wall along the ramp uses original drawings of boardwalk food, rides and beachgoers in reference to Robert Wilson’s [My Coney Island Baby](https://www.mta.info/agency/arts-design/collection/my-coney-island-baby).

### Creek approach

[Andrew Lynch (vanshnookenraggen), October 2026 NYC track map](https://www.vanshnookenraggen.com/_index/docs/NYC_full_trackmap.pdf) informed the sequence of five single crossovers on the outer pairs around the central scissors. Compare [7 to 8](https://www.openstreetmap.org/way/117618773), [West End](https://www.openstreetmap.org/way/174484202) and [Sea Beach](https://www.openstreetmap.org/way/194911387) geometry from [OpenStreetMap contributors, ODbL](https://www.openstreetmap.org/copyright). The first connection is stretched to clear the straight platform ends. Turnout rails, ties and gaps in the third rail follow the simulated track centers. Train assignments still follow the selected service.

## West 8 Street–NY Aquarium

The six same-direction F–Q stairs, paid west crossover below the tracks, eastern F stair and glazed ES335 escalator remain connected. ES335 reaches the Manhattan-bound Q with the inventory’s 37 ft rise. There is no public elevator here. New Lookouts stand by the ocean-facing F windscreen, the transfer diagram in the western hall and the lower escalator landing. The angular windows expose the view past the bracing on both Manhattan-bound levels. The framed route diagram is a simplified local illustration.

References include [Brighton Line photographs](https://www.nycsubway.org/wiki/BMT_Brighton_Line), the [station plan](https://en.wikipedia.org/wiki/West_Eighth_Street%E2%80%93New_York_Aquarium_station), [MTA Arts & Design’s Wavewall entry](https://www.mta.info/agency/arts-design/collection/wavewall) and [cultureNOW’s installation account](https://culturenow.org/site/wavewall-mta-nyct-west-8th-st-new-york-aquarium-station). The model uses original geometric interpretations throughout. Reference images and track-map artwork are excluded from the game.

## Checks

Run the following from the repository root with Node 26.

```sh
ATLAS_RAYS=1 node --test tests/nyc-stillwell.test.mjs tests/nyc-coney.test.mjs tests/nyc-aquarium.test.mjs tests/coney-lookouts.test.mjs tests/nyc-sign-installation.test.mjs tests/nyc-sign-passages.test.mjs
ATLAS_RAYS=1 node --test --test-name-pattern='D43' tests/nyc-hub-pedestrians.test.mjs
```

The Stillwell walk tests cover both directions for D, F, F express, N and Q, all 15 stair and ramp routes, both lift cars, the step-free transfer via the N and the five single crossover boundaries. Lookout tests retain the original platform checks and verify walking from the new interior positions.
