# 62 St and New Utrecht Av

Search for **62 St** on the D or **New Utrecht Av** on the N. A local run can also start from `?line=D&station=B16&dir=1` or `?line=N&station=N04&dir=-1`. Choose the platform view and walk toward the transfer signs.

## How the transfer works

From the N, head toward the Fort Hamilton Pkwy end. Climb the brick-sided stairs into the station house. The broad divided stair in that room leads to a covered bridge with open sides. Walk between the patterned steel railings, turn at the elevators and take either flight up to the D. The D islands have a separate crossover at the 60 St end. On the N, the 15 Av and 63 St house connects the two platforms at the Coney Island end.

The step-free path uses one elevator with three stops. Enter the car and choose a destination. A rider coming from the Manhattan-bound N takes EL738 to the main hall, crosses the hall to EL739, and rides one more level to the bridge. A rider on the Coney Island-bound N can take EL739 straight to the bridge.

| Car | Landings in ascending order |
| --- | --- |
| EL738 | Manhattan-bound N, New Utrecht Av and 62 St |
| EL739 | Coney Island-bound N, New Utrecht Av and 62 St, D mezzanine |
| EL740 | D mezzanine, Manhattan-bound D |
| EL741 | D mezzanine, Coney Island-bound D |

The landing list follows the [MTA elevator and escalator inventory](https://api-endpoint.mta.info/Dataservice/mtagtfsfeeds/nyct%2Fnyct_ene_equipments.json) recorded under complex 615 in the [station atlas](NYC-Station-Atlas.json). The [MTA's 2019 accessibility project gallery](https://www.flickr.com/photos/mtaphotos/albums/72157709742946302) and [platform elevator photograph](https://www.mta.info/press-release/mta-announces-accessibility-projects-eight-stations-throughout-five-boroughs) informed the stainless steel frames, glass transoms, destination bands, equipment numbers and priority notices.

## Site and finishes

The [West End Line guide](https://www.nycsubway.org/wiki/BMT_West_End_Line#62nd_Street) and [Sea Beach Line guide](https://www.nycsubway.org/wiki/BMT_Sea_Beach_Line#New_Utrecht_Avenue) describe the elevated islands, lower colonnade and diagonal crossing. The [station layout and exit history](https://en.wikipedia.org/wiki/62nd_Street/New_Utrecht_Avenue_station#Station_layout) informed the upper walkway, renewed north mezzanine, timber public stairs, full-height gates and T-shaped north stair arrangement. The upper exit signs follow the 60 St name in the station description and game atlas. The West End guide calls this the 61 St end. The stairs actually flank 14 Av between the two streets.

The station house has cream walls, divided lights, glazed tile accents, dark green trim and a canopy over the doors. [Station house photographs](https://structurae.net/en/structures/new-utrecht-avenue-subway-station-sea-beach-line) and the [New Utrecht Avenue photo archive](https://subwaynut.com/bmt/new_utrechtn/p2.php) include earlier appearances of this entrance.

Andrea Dezsö's [Nature Wall](https://www.mta.info/agency/arts-design/collection/nature-wall) links the N platforms to [Nature Rail](https://www.mta.info/agency/arts-design/collection/nature-rail) above. The game uses original drawings of plants and small animals for fourteen colored mosaic panels and five repeating perforated steel designs. The bridge rail lets the player see the avenue through the cutouts. No source photographs or copies of the artwork ship with this model.

## Footprints and estimates

The local grid uses the complex 615 extraction from [mixed-hubs.py](../../scripts/nyc-stations/mixed-hubs.py). The geometry draws on [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under ODbL 1.0, including the [south mezzanine](https://www.openstreetmap.org/way/508250573), [north mezzanine](https://www.openstreetmap.org/way/508250558), [oblique link](https://www.openstreetmap.org/way/508250575), [62 St house](https://www.openstreetmap.org/way/249085626), [15 Av house](https://www.openstreetmap.org/way/249121067) and [two](https://www.openstreetmap.org/way/508250578) [branches](https://www.openstreetmap.org/way/508250580) at the north end of the Coney Island-bound N platform.

The walkable floors sit at 9.13, 13.22, 17.04 and 22.53 metres in the simulator's height system. The fixed game platforms constrain the footprint. Both Sea Beach platforms retain the game's common length, with the Coney Island side continuing past both stair mouths. The entrance depths, post spacing, stair runs, roof profiles, elevator positions and door sides are fitted estimates. Public stairs and sidewalks outside fare control are scenery. The model covers the paid walk and boarding areas.

I checked the track layout against Andrew Lynch’s [October 2026 NYC full track map](https://www.vanshnookenraggen.com/_index/docs/NYC_full_trackmap.pdf), especially note 56. The West End uses two islands and three tracks. The Sea Beach has two side platforms, two local tracks, one through express track and an [inactive inner alignment](https://www.openstreetmap.org/way/379500319). The latter retains its width in the cutting, with bare ballast and stacks of materials. Regular simulated trains use the outside tracks.

The [Bay Ridge Branch](https://www.openstreetmap.org/way/280656577) diverges from the Sea Beach and passes through a separate cutting beneath 14th Avenue and New Utrecht Avenue. One freight track and space for the former parallel track are visible from the elevated platforms. The local scenery covers about 160 metres. The freight alignment, road widths and grade are fitted to the game terrain. No freight service is simulated. The layout uses original geometry and includes no map graphics.

## Verification

Run `ATLAS_RAYS=1 node --test tests/nyc-utrecht.test.mjs tests/nyc-sign-passages.test.mjs` with the project's Node version. The tests start from both routes in both directions, walk ten stair flights and the skew bridge in both directions, board the four operating lifts, check all six directed pairs of stops on EL739, and verify train choices on the connecting platforms. The ray checks include the moving door openings.
