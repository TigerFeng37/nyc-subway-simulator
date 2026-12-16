# Smith–9 Streets on the Culver Viaduct

[Andrew Lynch’s track map](https://www.vanshnookenraggen.com/_index/docs/NYC_full_trackmap.pdf) shows the four-track curve from Carroll Street, with the two local platforms facing the outer tracks at Smith–9 Streets. The [station walk](../../src/scene/smith-ninth.ts) uses the same platform openings and crossunder seen from the trains. From either side, walk to the end toward Carroll Street and take the stairs down. You can change direction under the tracks or continue down toward the entrance at Ninth Street.

## Down through the viaduct

[Figure 14-25 and page 14-50 in the Gowanus FEIS](https://www.bers.nyc.gov/assets/planning/download/pdf/applicants/env-review/gowanus/14-feis.pdf#page=76) give the station plan, stair labels and fare controls. [Jeremiah Cox’s post-renovation survey](https://www.subwaynut.com/ind/smith_9f_new/index.php), [upper landing photographs](https://www.subwaynut.com/ind/smith_9f_new/p2.php) and [view of the turn between banks](https://www.subwaynut.com/ind/smith_9f_new/smith_9f_new23.jpg) informed the geometry.

Each [bank](../../src/scene/smith-banks.ts) has a staircase and three escalators under a sloping roof. The two outside machines run up and the middle one runs down. At the glass-walled intermediate landing the route turns a right angle. Equipment numbers follow the game’s station equipment inventory.

| Location | Escalators | Height below the platforms |
| --- | --- | ---: |
| Crossunder | Top of ES349, ES315 and ES316 | 5.46 m |
| Turn | Bottom of the upper bank and top of the lower bank | 16.82 m |
| Ninth Street house | Bottom of ES348, ES313 and ES314 | 27.27 m |

The [station house](../../src/scene/smith-house.ts) has four waist-high turnstiles, an emergency gate, booth N536 and a glazed frontage. Four steps rise from the street. The playable route ends at the gates. The blue tile pattern, compass lines and sounding numbers are original drawings inspired by the maritime subject of [Alyson Shotz’s installation](https://www.alysonshotz.com/nauticalcharts-fathompoints-compassbearings-2013) and [photos of the finished work](https://www.untappedcities.com/daily-what-brooklyn-nautical-maps-at-the-smith-9th-street-subway-station/). The game does not reproduce the individual charts or ship photographs.

The [November 2026 MTA station amenities inventory](https://data.ny.gov/d/6yjv-fk7g) lists four turnstiles, one accessible entry and exit, one OMNY machine and five Help Points. The station house includes a bidirectional AutoGate and a Help Point. Each platform has two Help Points. The allocation is estimated.

## Fit and estimates

The [southbound platform](https://www.openstreetmap.org/way/426568721) and [northbound platform](https://www.openstreetmap.org/way/426568720) use outlines from [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The common model span is 214.9 m. The game sets the rails 26.82 m above the street. The glass house floor is 0.69 m above the pavement. The [landing coordinates](../../src/scene/smith-plan.ts) retain the existing entrance position, viaduct, canal and skyline. The two horizontal runs of 21.75 m and 20.21 m, rotation, glazing divisions, stair rises and intermediate heights are estimates. The game shortens the return at the base and lines up the turnstiles with the mapped door to fit between the viaduct girders. The planning diagram shows a more oblique bank of gates.

Run `ATLAS_RAYS=1 node --test tests/nyc-smith-ninth.test.mjs` for all four F and G approaches. The tests trace both platform stairs, crossunder, fixed stairs, escalator paths, turn and gate line. They check the travel direction and speed of each machine.

## From Smith–9 Streets to Fourth Avenue

Lynch’s diagram shows four sets of switches between Smith and the middle of Fourth Avenue. The [point locations](../../src/nyc-brooklyn-points.ts) use the projection of each mapped switch onto the Fourth Avenue platform axis. Heading toward Fourth Avenue, first comes a [single crossover](https://www.openstreetmap.org/way/426568713) between the express tracks. Then the [southbound](https://www.openstreetmap.org/way/426568709) [scissors](https://www.openstreetmap.org/way/426568712) and their [northbound](https://www.openstreetmap.org/way/426568710) [counterpart](https://www.openstreetmap.org/way/426568711) link each local to its adjacent express track. Their centers are staggered by about 5 m. A [second single crossover](https://www.openstreetmap.org/way/426568708) faces the other way between the express tracks alongside the platforms. The game retains the scheduled routes through these switches.

Run `node --test tests/nyc-brooklyn-points.test.mjs` for the switch order, orientation, rail contact and unobstructed approach tracks.
