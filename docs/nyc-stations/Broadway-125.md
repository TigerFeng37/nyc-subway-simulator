# 125 Street on the Manhattan Valley Viaduct

Choose **125 St** on the **1** and walk down either platform stair. Stay inside the gates to reach the other direction. Both sides share one elevated control area. The five lanes of R174 face a transverse passage underneath the upper flights of the north stairs.

| Route from the mezzanine | Return route |
| --- | --- |
| Turn west beyond the gates. In the glass passage, take the left-hand opening to ES101 and ride down. | Walk north around the housings on the same sidewalk. ES102 goes up to the west landing. |
| Turn east beyond the gates. Take the signed stairs near the north end of the hall. The upper flight turns at the steel tower. The lower stair has two intermediate landings. | Return by the same stairs, or walk south on the sidewalk to ES103. This escalator enters the east side of the station. |

## Evidence

* Andrew Lynch’s [New York City track map](https://www.vanshnookenraggen.com/_index/docs/NYC_full_trackmap.pdf), the [West Side Line field guide](https://www.nycsubway.org/wiki/IRT_West_Side_Line#125th_Street), the [platform photograph](https://commons.wikimedia.org/wiki/File:125th_Street_-_Platforms.jpg) and the two [west](https://www.openstreetmap.org/way/426103086) and [east](https://www.openstreetmap.org/way/426103087) platform outlines from [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) informed the layout. The two passenger platforms serve the outside tracks. The middle track remains clear.
* NYC Planning’s [125th Street study, page 3.16-7](https://www.nyc.gov/assets/planning/download/pdf/applicants/env-review/125th/0316_feis.pdf#page=7) identifies both pairs of platform stairs, the east street stair S1, the escalators and the shared control. The [Manhattanville study, pages 18-7 and 18-9](https://www.nyc.gov/assets/planning/download/pdf/applicants/env-review/manhattanville/18.pdf#page=8) gives directions and the five two-way turnstiles.
* Compare the [open stair and covered escalators](https://commons.wikimedia.org/wiki/File:125_Street_escalators_vc.jpg), [lower portal](https://commons.wikimedia.org/wiki/File:125th_Street_-_Escalator_entrance.jpg), [window rhythm](https://commons.wikimedia.org/wiki/File:125_Street_escalator_2_vc.jpg) and [west exit at mezzanine level](https://commons.wikimedia.org/wiki/File:125th_Street_Escalator.jpg). The [MTA equipment inventory](https://data.ny.gov/d/94fv-bak7) identifies the three street machines under station 306. The model keeps the [MTA entrance destinations](https://data.ny.gov/d/i9wp-a4ja) on their respective sides of Broadway.
* Wopo Holup’s *River to River* dates to 1991. The [art guide](https://www.nycsubway.org/perl/artwork_show?70) and Robbie Rosenfeld’s [first](https://www.nycsubway.org/perl/show?11380) and [second](https://www.nycsubway.org/perl/show?11381) photographs show rippled cast stone alternating with colored ceramic strips. The game has two original variations on those motifs. Their exact wall positions are estimates. No photographs or track-map imagery ship with the model.

## Fit and limits

The [existing skyline and viaduct survey](Manhattanville-Views.md) puts the street around 9.1 m, rails at 24.4 m and platforms at 25.5 m. The shared mezzanine is 5.46 m below the platform. The individual MTA asset rises differ. The game uses one continuous level at each end of all three machines, giving each a rise of about 10.94 m. The escalator housings retain separate lengths, pitches and directions.

The model fits the bridges, stair turn, door cutouts and fare gates to those levels. The sidewalks support the return trips along each side of Broadway. The traffic lanes and farther blocks are scenery. The gate arms, station agent booth and card readers are visual details. The layout shows regular service before the [planned accessibility project](https://www.amny.com/news/125th-street-station-1-train-elevators-agreement/). Temporary closures and new elevators are outside this version.

Run `ATLAS_RAYS=1 node --test tests/nyc-broadway-local-valley.test.mjs tests/manhattanville-views.test.mjs` to check the two platform approaches, both street loops, all nine stair and escalator sections, moving treads, directions, headroom and skyline views.
