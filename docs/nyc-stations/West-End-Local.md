# West End Line from Fort Hamilton Parkway to 20 Avenue

The D runs above New Utrecht Avenue before swinging over 86 Street. At these seven local stops you can use Lookout to start on a sidewalk, find the reader lane in the station house, and walk to either side platform. At stations with an additional north exit you can also visit the second entrance. A separate reconstruction covers the [62 Street and New Utrecht Avenue transfer](New-Utrecht.md).

## Station details

* [Fort Hamilton Parkway](https://en.wikipedia.org/wiki/Fort_Hamilton_Parkway_station_%28BMT_West_End_Line%29) has stairs from 45 Street to a staffed crossover and a second pair of approaches at 44 Street. The north passages are separated by the closed center of the building. Three groups of windows on each platform show flower beds in rings, inspired by Portia Munson’s [Gardens of Fort Hamilton Parkway Station](https://www.mta.info/agency/arts-design/collection/gardens-of-fort-hamilton-parkway-station).
* [50 Street](https://en.wikipedia.org/wiki/50th_Street_station_%28BMT_West_End_Line%29) has two sets of stairs facing one another along the avenue. The side galleries turn toward the 49 Street and 50 Street station house. The interior includes the glass block partition, wood floor, painted doors and metal grille.
* [55 Street](https://en.wikipedia.org/wiki/55th_Street_station_%28BMT_West_End_Line%29) has three street entrances at the skewed intersection with 13 Avenue. The diagonal flights meet the edges of the suspended galleries. Four platform stairs lead down into the common mezzanine.
* [71 Street](https://en.wikipedia.org/wiki/71st_Street_station) has four approaches at 71 Street. Another pair at Bay Ridge Avenue leads to separate entrances on either side of the shuttered north house. The small park sits on the east side of the avenue. The windscreen drawings use leaves and wildflowers in pen-like strokes, inspired by Joan Linder’s [The Flora of Bensonhurst](https://www.joanlinder.com/public-art/flora-of-bensonhurst-2012).
* [79 Street](https://en.wikipedia.org/wiki/79th_Street_station_%28BMT_West_End_Line%29) has a crossover at 79 Street and high turnstiles at 77 Street. Offset layers of brightly colored loops refer to the crocheted lace in Susanna Starr’s [A Continuous Thread](https://www.mta.info/agency/arts-design/collection/a-continuous-thread).
* [18 Avenue](https://en.wikipedia.org/wiki/18th_Avenue_station_%28BMT_West_End_Line%29) has three approaches around the junction with 85 Street. Four runs of four panes on each side carry flowers and foliage inspired by Francesco Simeti’s [Bensonhurst Gardens](https://www.mta.info/agency/arts-design/collection/bensonhurst-gardens).
* [20 Avenue](https://en.wikipedia.org/wiki/20th_Avenue_station_%28BMT_West_End_Line%29) has covered stairs at the four corners of 86 Street. The outer walls carry forty panels of interlocking color inspired by Odili Donald Odita’s [Kaleidoscope](https://www.mta.info/agency/arts-design/collection/kaleidoscope).

## References and limits

The [West End gallery](https://www.nycsubway.org/wiki/BMT_West_End_Line) informed the ironwork, canopy, compartment windows and suspended galleries. The three-track alignment, local platforms and express bypass follow Andrew Lynch’s [October 2026 NYC track map](https://www.vanshnookenraggen.com/_index/docs/NYC_full_trackmap.pdf). See also the [southern West End stations and yard connections](West-End-South.md).

Street and platform measurements use [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0, and the MTA’s [entrance and exit coordinates](https://data.ny.gov/d/i9wp-a4ja) and [station amenities](https://data.ny.gov/d/6yjv-fk7g). Dimensions are fitted to the playable track. The stagger, beam spacing, turnstile bank widths, lighting, street grades and buildings are approximate. Gallery clearances and open reader lanes accommodate the walking controller. The windscreen designs are original procedural drawings. No artwork, maps or photos are shipped with these stations.

## Checks

`ATLAS_RAYS=1 node --test tests/nyc-west-end.test.mjs` checks walking routes, stairs, lookouts, transfer clearances and switches in both directions. `tests/nyc-hub-pedestrians.test.mjs` checks the mezzanine aisles against the rendered geometry. The column locations and stair landings were also inspected from the street in WebGL.
