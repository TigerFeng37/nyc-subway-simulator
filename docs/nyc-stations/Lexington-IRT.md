# 125 Street and 86 Street on Lexington Avenue

The platforms follow the track order and level assignments on [Andrew Lynch’s NYC track map](https://www.vanshnookenraggen.com/_index/docs/NYC_full_trackmap.pdf). The two stations have very different transfers.

| Station | Upper | Lower | Paid transfer |
| --- | --- | --- | --- |
| 125 Street | Uptown 4/5 and 6 | Downtown 4/5 and 6 | Cross the island for local or express service. Take the stairs or EL126 to change direction. |
| 86 Street | 6 in both directions | 4/5 in both directions | Four stairways on each side connect local and express platforms. Each direction has its own entrance. |

## East Harlem

At 125 Street follow the blue steel columns and the stainless rails around the five interlevel stairs. On either platform approach EL126 from the north. Once the doors open, walk inside, select either of the other levels and leave through the same doorway on arrival. The north mezzanine is the only paid room with an elevator. To see the southern room, return to the uptown platform and use either of the other two stairs up.

[NYC Planning’s East Harlem study, Figure 14-25](https://www.nyc.gov/assets/planning/download/pdf/applicants/env-review/east-harlem/14_feis.pdf#page=73) identifies the five PL stair pairs, P2 and P3 at the eight-lane southern array, P4 at the four-lane northern array and a full-height exit on each side. The southern lanes flank the P3 return in the model. The [Customer Service Center](https://www.mta.info/contact-us/customer-service-centers) occupies the public side at R258. Four sidewalk stairs and the northeast street elevator EL125 are visible beyond fare control.

The model preserves the bridge tablets, saxophone panel and track wall striping, and adds original glass mosaics of musicians and dancers in the halls and at the landings. The paired ribbed bronze triangles have recessed viewing ports. The themes and placement draw on the MTA’s descriptions of [Valerie Maynard’s installation](https://www.mta.info/agency/arts-design/collection/polyrhythmics-of-conscious-and-light) and [Houston Conwill’s time capsules](https://www.mta.info/agency/arts-design/collection/open-secret), plus the [platform photographs](https://www.subwaynut.com/irt/125n4/) and [art photographs](https://www.subwaynut.com/irt/125n4/art/) by Jeremiah Cox.

## Yorkville

At 86 Street look for the large circular pictures over the four central stairs. Each of the new mosaics has its own radial skyline, glass colors and arrangement of birds and carousel figures. The references were [MTA Arts & Design’s Happy City entry](https://www.mta.info/agency/arts-design/collection/happy-city) and the [stairway photographs](https://www.subwaynut.com/irt/86n4/art/). The buff frieze, brown street tablets, old directional arrows and plainer southern extensions remain.

The two tiled fare rooms have a lower ceiling, square lights, Help Points and original weekday service diagrams. The downtown side has the agent booth. The street elevator EL273 is beyond the uptown gates and serves only the local level. Two stairways at each corner follow the entrance inventory, including the [two northeast stairs designed by Stantec](https://www.stantec.com/en/projects/united-states-projects/-/147-151-east-86th-street-subway-improvements). The [older storefront and sidewalk photographs](https://www.subwaynut.com/irt/86n4/) show the northwest easement and the original lighting.

Blue work enclosures mark the north end of the fare rooms and the corresponding lower walls. The [MTA project scope](https://www.mta.info/document/112391#page=5) lists three more elevators. The [October 2026 community board update](https://www.charting.nyc/manhattan-cb8-october-2026-transportation-committee-meeting/) describes construction on both sides and [the latest reported delay](https://eastsidefeed.com/odds-and-ends/mta-pushes-back-completion-of-86th-street-station-elevators/) extends into 2027. These elevators are not available to ride. The model retains the permanent entrance arrangement and all four interlevel stairs per side. Temporary closures, protection of artwork and changing construction footprints are approximate.

## Dimensions and checks

* Platform centers and lengths use the mapped [Harlem islands](https://www.openstreetmap.org/way/905267133) and [Yorkville platforms](https://www.openstreetmap.org/way/907490917). Widths include game clearances, with 5.96 m islands at 125 Street and a minimum 3.68 m at 86 Street. Both pairs of rail levels are 5.7 m apart. EL126 rises another 4.124 m to the mezzanine. These are fitted distances.
* The [MTA entrance inventory](https://data.ny.gov/d/i9wp-a4ja) locates the stairs by corner. [Elevator records](https://data.ny.gov/d/94fv-bak7) identify the public landings. [Station amenities](https://data.ny.gov/d/6yjv-fk7g) give 12 and 10 turnstiles respectively. The 4 and 6 lane split at 86 Street, gate depths, stair lengths, wall and equipment offsets, artwork sizes and layouts are estimates. The playable area ends at the gates. Street entrances and public corridors are scenery.
* Artwork and signage are drawn in the game. Source photographs and map crops are reference material only.
* Run `ATLAS_RAYS=1 node --test tests/nyc-lexington-irt.test.mjs tests/nyc-stacked.test.mjs tests/nyc-service-levels.test.mjs` to check all boarding levels, car floor alignment, fare boundaries, interlevel walks, sightlines and train clearances.
