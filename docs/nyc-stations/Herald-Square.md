# 34 Street–Herald Square

## The paid transfer

Sixth Avenue has two staggered islands. Take the stairs at the north end to the lower mezzanine. Ramps R3 and R4 meet in the middle, where the walk doubles back or continues on R1 or R2 to the Broadway concourse. Four pairs of escalators also connect the Sixth Avenue platforms directly to that concourse. Their open shafts reveal the red steelwork and both levels of the transfer. The 32 Street route runs beneath the connection to PATH and rises across the tracks.

| Lift | Direct connection from the Broadway concourse |
| --- | --- |
| EL209 | Downtown B, D, F and M |
| EL210 | Uptown B, D, F and M |
| EL211 | Downtown N, Q, R and W |
| EL212 | Uptown N, Q, R and W |

The plan follows [Empire State Development's Penn Station Area FEIS, Figures 14-8a through 14-8d](https://esd.ny.gov/sites/default/files/PSACLUIP-FEIS-14-Transportation.pdf#page=44). The [MTA equipment inventory](https://data.ny.gov/d/94fv-bak7) supplies landing descriptions and travel directions. ES229, ES231, ES233 and ES235 descend to the IND. Their even-numbered partners ascend. The [station amenities data](https://data.ny.gov/d/6yjv-fk7g) also includes machines beyond fare control. EL213 serves the street at 34 Street and is signed at the fare boundary. PATH, its street elevator and the unpaid escalators are outside the playable transfer.

## Appearance

The open framing, guardrails and patterned ramp paving follow [the three-level view](https://commons.wikimedia.org/wiki/File:Herald_Sq_3D_vc.jpg) and [the ramps](https://commons.wikimedia.org/wiki/File:34th_St-Herald_Sq_td_14_-_IND_ramps.jpg). The lower station has [double rows of red accents, inset 34 panels and short column plates](https://commons.wikimedia.org/wiki/File:34th_St-Herald_Sq_td_11_-_IND.jpg), [salmon and gray paving](https://commons.wikimedia.org/wiki/File:34th_Street_-_Herald_Square_Northbound_IND_6th_Avenue_Line_Platform%2C_March_2026.jpg), [paired escalator mouths](https://commons.wikimedia.org/wiki/File:34th_St-Herald_Sq_td_%282018-08-17%29_04_-_IND.jpg) and [platform elevators](https://commons.wikimedia.org/wiki/File:34th_Street_-_Herald_Square_Northbound_IND_Sixth_Avenue_Line_Platform_Elevator%2C_December_2024.jpg). The [Broadway station](https://commons.wikimedia.org/wiki/File:34th_Street_-_Herald_Square_Southbound_BMT_Broadway_Line_Platform%2C_December_2024.jpg) retains the earlier [BMT ceramic and steel details](BMT.md). The [north mezzanine copper wall](https://commons.wikimedia.org/wiki/File:34th_St-Herald_Sq_td_%282018-08-17%29_07.jpg) uses a procedural gradient of glazed rectangles inspired by [Michele Oka Doner's Radiant Site](https://micheleokadoner.com/the-story-behind-the-gold-wall-at-herald-square-subway-stop/).

## Rails and limits

[Andrew Lynch's subway track map](https://www.vanshnookenraggen.com/_index/docs/NYC_full_trackmap.pdf) distinguishes active switches from former ones. The [MTA DOS track network](https://data.ny.gov/d/dyuj-5if7) gives the spacing. North of Herald Square the remaining Broadway scissors lie about 199 m from the station midpoint. The center connection is another 57 m north. The N follows the diagonal between local and express. The Q continues straight. The four Sixth Avenue banks are about 160, 229, 298 and 381 m north of the midpoint. The inner two scissors alternate with single diagonals on the outside track pairs. Switch transitions include eased approaches to maintain vehicle clearance.

The two station reference grids, mezzanine dimensions and art placement are estimates. The lift heights preserve the simulator's train and passenger headroom. The downtown escalators are a little steeper to fit both platform stairs and clear the Broadway station overhead. Sign spacing, surface finishes, columns, gates and the southern PATH boundary are simplified. The remaining sculptures, shops, staff areas and street exits are outside this pass.

Run `ATLAS_RAYS=1 node --test tests/nyc-herald-*.test.mjs` for rail contacts on all nine services in both directions, 56 stair, escalator and ramp traversals per approach, the connected transfer and rides both ways in all four cars.
