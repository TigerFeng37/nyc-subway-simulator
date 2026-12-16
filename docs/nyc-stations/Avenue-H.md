# Avenue H and Avenue J

Ride the Q to either station. The B uses the two inner Brighton tracks and passes both. **Lookout** cycles through walking positions on the street, in the station and back on your platform. There is a separate entrance on each side of the Avenue H embankment.

## Avenue H

At the north end, the [landmarked former real estate office](https://www.nyc.gov/assets/planning/download/pdf/about/cpc/050013.pdf) has four bays on each street front, a flared shingle roof, a corbelled chimney and log posts on the wraparound porch. The six fixed rockers are an original interpretation of Ed Kopel’s *Brooklyn Bucolic*. They vary in size, patina and weaving, following the [MTA’s porch photographs and description](https://www.flickr.com/photos/mtaphotos/8100977727).

Enter from Avenue H or East 16th Street, pass through the reader lane and turn south to take the Manhattan ramp. The Coney Island ramp climbs around the west brick station house to its rear door. A steeper stair gives access at the front. The ramps are continuous inclines with level landings. Wheelchair accessibility on the Manhattan side dates from the [2021 work](https://www.nyc.gov/assets/mopd/downloads/pdf/AccessibleNYC2021.pdf).

A public pedestrian tunnel connects the two streets. Fare control along its south side opens onto the separate paid crossover between the platform stairs. The two flanking exits are one-way. The [station layout](https://en.wikipedia.org/wiki/Avenue_H_station), [photographic walk](https://michaelminn.net/newyork/mobility/circumferential-subway/avenue-h/index.html) and OpenStreetMap contributors’ [station house](https://www.openstreetmap.org/way/249785337), [western entrance](https://www.openstreetmap.org/way/1303261352), [ramp](https://www.openstreetmap.org/way/1303261351) and [footpath](https://www.openstreetmap.org/way/344638808) guided the plan.

The Brighton embankment passes over the single unpowered [Bay Ridge Branch](https://www.openstreetmap.org/way/557419246) near the south end of the platforms. Only the visible length of freight cut is modeled. No train is scheduled there.

## Avenue J

Enter on the south side of Avenue J for the paid crossover. The two entrances opposite have independent fares. The offset entrance on the eastern corner leads only to Manhattan trains. The western entrance leads only to Coney Island trains. The stair finish uses an original folding-curtain illustration in the colours of Rita MacDonald’s *Bird Laid Bare*. See the [MTA collection](https://www.mta.info/agency/arts-design/collection/bird-laid-bare-hare-apparent), [artist’s project photographs](https://ritamacdonald.com/public-projects) and [entrance photographs](https://www.mapquest.com/us/new-york/mta-avenue-j-subway-station-378562561).

The [station layout](https://en.wikipedia.org/wiki/Avenue_J_station), [platform footprints](https://www.openstreetmap.org/way/427044420), [entrance](https://www.openstreetmap.org/way/1083524877) and [Avenue J](https://www.openstreetmap.org/way/1075611249) and [Avenue K](https://www.openstreetmap.org/way/1075611247) bridge locations informed the four stair runs, approaches and street crossings.

## Reference and tolerances

The rail sequence follows Andrew Lynch (vanshnookenraggen), [New York City full track map, October 2026](https://www.vanshnookenraggen.com/_index/docs/NYC_full_trackmap.pdf). The [MTA amenities inventory](https://data.ny.gov/d/6yjv-fk7g) guided equipment counts. Each house has an open fare lane among the fixed gates. Service rooms and storefronts remain scenery. Dimensions of the gates, interior walls, architectural details and approaches are fitted estimates. The Avenue H street floor is 3.989 m below platform level, with the freight rail another 6.08 m down. Ramp gradients and landing lengths follow the model’s available space. Objects and materials are generated in the game. No photos, map graphics or artwork files are included.

Run `ATLAS_RAYS=1 node --test tests/nyc-avenues-j-h.test.mjs` for both directions, all stairs and ramps, through walks, exit restrictions, viewpoints and train, road and freight clearances. Run `ATLAS_RAYS=1 node --test --test-name-pattern='D3[23]' tests/nyc-hub-pedestrians.test.mjs` for crowd movement.
