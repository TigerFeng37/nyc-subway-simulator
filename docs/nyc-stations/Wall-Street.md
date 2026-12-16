# Wall Street on the 2 and 3

Start on the [2 at Wall Street](http://127.0.0.1:5287/?line=2&station=230). The two tracks under William Street share a single island. Take the wide southern stair to a separate Wall Street exit or any of seven narrower stairs to the long paid gallery. Follow the arrows past the wells to Wall, Pine or Cedar Street. Three yellow-edged steps lead up to the Cedar Street turnstiles. The views beyond all four controls are scenery.

## Platform and north extension

Andrew Lynch’s [NYC Subway Track Map](https://www.vanshnookenraggen.com/_index/docs/NYC_full_trackmap.pdf) and the [estimated island outline](https://www.openstreetmap.org/way/907114738) informed the layout. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The northeast end of the outline narrows sharply as the two tracks converge toward Fulton Street. The model extends 21.76 m beyond the regular stopping area, ending at a yellow rail. The aisle remains walkable to the end. There are no boarding positions on the extension.

All doors open beside the 5.11 m wide portion. The edge then recedes by another 255 mm on each side to clear the ends of passing cars. Track centers close from 8.028 m to 5.12 m. At the tip the simulated island spans 1.692 m, wider than the roughly one meter suggested by the mapped outline. This leaves clearance for both cars and room to walk between the painted edges. The taper and ending are estimates.

The [IRT West Side survey](https://www.nycsubway.org/wiki/IRT_West_Side_Line#Wall_Street) and views of the [original wall](https://commons.wikimedia.org/wiki/File:Wall_Street_IRT_Broadway_003.JPG), [platform](https://commons.wikimedia.org/wiki/File:IRT_Broadway-Seventh_Wall_Street.jpg) and [blue columns](https://commons.wikimedia.org/wiki/File:Wall_Street_IRT_Broadway_005.JPG) informed the small W tablets, riveted steelwork and cooling fans. The [1960s extension](https://en.wikipedia.org/wiki/Wall_Street_station_%28IRT_Broadway%E2%80%93Seventh_Avenue_Line%29#Station_layout) has black lettering on white over a green band. The [MTA board material](https://www.mta.info/document/176331#page=3) records the edge barriers. Gaps follow the train doors in the simulator.

## Fare controls

The [2025 MTA photograph](https://www.flickr.com/photos/mtaphotos/54656607508/in/dateposted/) and a [2026 walk along the platform](https://www.youtube.com/watch?v=37TcIfnrrpY&t=2487s) show stainless mesh with a round rail, charcoal edging and twin yellow lines. At the north end, [the same walk](https://www.youtube.com/watch?v=37TcIfnrrpY&t=2462s) shows the new lettering inset into a pale green band.

The [MTA entrance records](https://data.ny.gov/d/i9wp-a4ja) for station 333, [area map](https://www.mta.info/document/2601) and [station agent assignments](https://www.twulocal100.org/sites/twulocal100.org/files/tour_book_pre_pick_-_summer_pick_2024.pdf#page=47) identify the street exits and booths. The [December 2021 turnstile records](https://data.ny.gov/d/uu7b-3kff) give four groups totaling 22, consistent with the [November 2026 inventory](https://data.ny.gov/d/6yjv-fk7g). Bank placement is inferred from the equipment groupings and photographs. The ten countdown records are interpreted as ten faces on five double-sided clocks.

| Control | Location | Turnstiles in the model |
| --- | --- | --- |
| R110 | Separate southern stair at Wall and William | 4 + 4 |
| R111 | Main Wall Street booth | 2 + 4 |
| R112 | Pine Street passage to 60 Wall Street | 5 |
| R112A | Cedar Street near 28 Liberty Street | 3 |

The [south entrance](https://www.youtube.com/watch?v=tB6ycoqLxF8&t=114s), [staffed control](https://www.youtube.com/watch?v=oe9U8TO99Wk&t=177s), [Pine Street turn](https://www.youtube.com/watch?v=oe9U8TO99Wk&t=222s) and [Cedar Street landing](https://www.youtube.com/watch?v=oe9U8TO99Wk&t=399s) guided the fittings, arrow mosaics and wall positions. The modeled gallery is 3.973 m above the platform and the Cedar steps add 0.495 m. Stair positions, dimensions, sightlines beyond the gates and the bronze tones of [Harry Roseman’s 1990 relief](https://files.eportfolios.macaulay.cuny.edu/wp-content/uploads/sites/1269/2010/08/15162914/Arts-for-Transit-.pdf#page=7) are approximations. No photographs, video frames or maps ship with the model.

Run `ATLAS_RAYS=1 node --test tests/nyc-wall-street.test.mjs` to test both directions on both services, all nine stair runs, fare boundaries, door clearances, the walk through the taper and both train envelopes.
