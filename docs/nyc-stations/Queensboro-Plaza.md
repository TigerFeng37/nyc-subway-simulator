# Queensboro Plaza

The station has **one island per direction**. At either level the Flushing line is on the south side and Astoria on the north side. The line maps identify the same structure twice, as GTFS 718 on the IRT and R09 on the BMT. In the game either entry opens both islands. The [station guide](https://www.nycsubway.org/wiki/Template%3AQueensboroughPlaza) and [NYC Planning survey, figure 10-2](https://www.nyc.gov/assets/planning/download/pdf/applicants/env-review/silvercup_west/ch10_feis.pdf#page=5) give the layout.

| Island | North edge | South edge | Railhead above street |
| --- | --- | --- | ---: |
| Upper | N W to Astoria–Ditmars Blvd | 7 local and express to Flushing–Main St | 13.6 m |
| Lower | N W to Manhattan, N continuing to Brooklyn | 7 local and express to 34 St–Hudson Yards | 8.6 m |

Both islands are 184 m long and 5.32 m wide in the model. The rail centers lie 1.459 m from the Flushing edge and 1.642 m from the Astoria edge to accommodate the two car widths. The resulting 8.421 m center spacing is slightly wider than the spacing at the survey mark. The width was fitted to the [upper](https://www.openstreetmap.org/way/426103254) and [lower](https://www.openstreetmap.org/way/426103255) platform outlines. The [elevation survey](Station-Elevations.md) uses the visible upper deck and returns at both ends of the partially hidden lower deck. The 5.0 m separation is an estimate.

## In the simulator

* Ride a 7 toward Hudson Yards. Leaving the lower level, look through the steelwork toward Silvercup Studios. The Queens-bound 7 track remains overhead around the southward bend toward Court Square.
* Ride an N or W toward Manhattan. The lower BMT track bends across the old approach and rejoins its companion on the ramp into the 60 Street tunnel. On the opposite trip the Astoria-bound train climbs onto the upper island.
* Start on the upper level facing east. Both upper roads pass through a double crossover. Continuing east, the N/W turns north toward 39 Av. The Flushing line continues toward Sunnyside. The lower roads have no connection between the two divisions.
* To change trains on foot, use EL479 or the stairs to change direction and cross the island to change division. The service selector at an edge uses that edge's routes and destinations. See [paid mezzanine, stairs, bridges and lifts](Queensboro-Access.md).

## Track model

[Andrew Lynch’s full track map](https://www.vanshnookenraggen.com/_index/docs/NYC_full_trackmap.pdf) confirms the upper scissors east of the two islands, separate Manhattan-bound roads below and the BMT crossover west of the station. The disused north half appears as framing only.

The local longitudinal coordinate increases toward Queens, with zero at the station mark. [The alignment module](../../src/nyc-plaza.ts) integrates the bearings of each line at one-metre spacing. Both line choices use the same four running roads, with independent horizontal offsets and heights. The player and the train moving in the opposite direction follow the active line. The two other consists follow the neighboring line around its own bends. Arc length places the trucks of each car on the correct road. An N or W cannot run through the transfer crossover onto the 7. The turnout rails and [wayside indications](../../src/scene/plaza-wayside.ts) are visual details. The signals do not implement interlocking or enforce speed.

The principal alignment references are IRT C1/C2 and BMT G1/G2 in the [MTA DOS track LRS](https://catalog.data.gov/dataset/mta-dos-track-linear-referencing-system-lrs), plus [the Flushing curve](https://www.openstreetmap.org/way/1547332518), [the BMT ramp](https://www.openstreetmap.org/way/1547538606), [both](https://www.openstreetmap.org/way/194911367) [diagonals](https://www.openstreetmap.org/way/194911416) of the upper crossing and the [Astoria turn](https://www.openstreetmap.org/way/220086628). Mapped features © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0. The [switch timbers and pale access panels](https://ktransit.com/transit/NAmerica/usnymetro/newyork/subway/stations/Queens/Photos/nyc-hr-N-QueensPlz-061904-04.jpg) and [GT 15 board](https://i0.wp.com/www.redoveryellow.com/nyc/44756_queensboro_plaza.jpg) were modeled from photographs. The [bridge and Silvercup view](Silvercup-Scenery.md) uses separate surveyed landmarks.

| Approximate position in the model | Detail |
| --- | --- |
| −401 to −358 m | Common BMT ramp, west crossover |
| −253 to −192 m | Flushing tracks transition from side by side to stacked toward the station |
| −182 m | BMT roads spread across former north-side framing |
| −92 to +92 m | Two stacked platforms |
| +97 to +147 m | Upper-level connection between divisions |
| +415 to +501 m | Separate Flushing crossover |
| +491 to +568 m | Astoria middle-track junction |
| +540 to +616 m | Flushing middle-track turnout |

The spans, gradients, switch leads, girder depths and equipment positions are fitted for this simulation. The track data describe a plan view. They cannot provide the exact vertical profile, and the two public sources disagree on some curve endpoints. The approach easements keep the boarding edges clear of moving 75-foot car ends. A district check prevents the other division's curve from vanishing through the rectangular proxies for nearby buildings.

## Regression checks

Run `ATLAS_RAYS=1 node --test tests/nyc-plaza*.test.mjs tests/nyc-sign-plaza.test.mjs` with the project's Node version. Eight route and direction combinations check the same physical islands, both return tracks, independent arrivals and continuous grades. The mesh tests cast rays against the running railheads, roof clearance and swept car corners on both sides of the junction. The walking checks follow the elevator to both islands, cross both bridges, ride to the street and return on foot.
