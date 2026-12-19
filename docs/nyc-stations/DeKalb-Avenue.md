# DeKalb Avenue to the Manhattan Bridge

Compare the [B](http://127.0.0.1:5287/?line=B&station=R30&dir=-1), [Q](http://127.0.0.1:5287/?line=Q&station=R30&dir=-1) and [R](http://127.0.0.1:5287/?line=R&station=R30&dir=-1) leaving DeKalb for Manhattan. The B and Q start on the same side of the island. The R leaves the opposite face and turns toward Jay Street. The D and N pass between the two islands.

| Service | At DeKalb | On the bridge |
| --- | --- | --- |
| B | Outside Brighton tracks | North side with the D |
| D | Centre bypass tracks | North side with the B |
| N | Centre bypass tracks | South side with the Q |
| Q | Outside Brighton tracks | South side with the N |

The switches differ by direction. A Brooklyn-bound B crosses over the N on the way to the outside track. In the other direction, a Manhattan-bound N or Q passes below the Sixth Avenue tracks. Look right from a Manhattan-bound Q to see the surviving [Myrtle Avenue platform](https://www.columbia.edu/~brennan/abandoned/myrtle.html).

The [MTA DOS track network](https://catalog.data.gov/dataset/mta-dos-track-linear-referencing-system-lrs) and [Andrew Lynch’s subway track map](https://www.vanshnookenraggen.com/_index/docs/NYC_full_trackmap.pdf) informed the horizontal layout. The simulator fits switch lengths and elevations to the station islands, the existing bridge deck and the train clearance envelope. In the model the two crossings have about 5.6 m between railheads. The Montague branch separates 136 m north of the station centre. Beyond that point, the ride renders only the branch being travelled.

On the Brooklyn approach the highway stays above the flyover until the tracks have separated. The road crests are fitted to clear the higher tunnel and the steel beams under the road edges, then meet the existing street elevation.

Run `node --test tests/nyc-dekalb.test.mjs tests/nyc-east-river-approaches.test.mjs` to compare transverse track positions and elevations every metre in both directions and check rail contact and body clearance at the switches.
