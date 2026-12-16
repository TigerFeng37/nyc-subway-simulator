# East 180 Street

Choose the **2** or **5** at E 180 St (213) in the Bronx. Use **Lookout** on either island to visit the Morris Park Avenue forecourt. Use it again to return to the platform. Both views start on walkable surfaces.

## Walking the station

Walk toward the clock, up the four front steps or either side ramp, and through the five-bay arcade. Continue through the wide center fare lane to the passage beneath the old Westchester station. At the far end, stairs and elevators lead to both active islands. The other entrance branches off the unpaid side of the hall and descends to East 180 Street.

Each island has two public stairs. EL159 serves the Wakefield and Dyre Avenue side and EL160 serves the Manhattan side. The staff bridge over the south end of the tracks is gated. The old Westchester platforms have no boarding prompts or public stairs. The walk includes both entrance approaches and the public circulation inside the two portals. It ends at the modeled sidewalk limits. No fare payment is simulated.

The [MTA equipment inventory](https://api-endpoint.mta.info/Dataservice/mtagtfsfeeds/nyct%2Fnyct_ene_equipments.json) identifies the two elevators. The longitudinal shaft positions follow the equipment points projected onto the track axis. The lateral coordinates in the data fall outside the islands, so each car is centered on the platform it serves. The [MTA customer service center directory](https://www.mta.info/contact-us/customer-service-centers) informed the counter beside fare control.

## Architecture and finishes

The former New York, Westchester and Boston Railway administration building opened in 1912. The [Landmarks Preservation Commission report](https://s-media.nyc.gov/agencies/lpc/lp/0839.pdf) describes its stucco elevations, tiled hipped roofs, paired windows, projecting pavilions and balconies. The central dial has a winged Mercury relief, scrollwork, a broken pediment and moving hands tied to the simulation's New York clock.

I used the [restoration architects’ photographs](https://www.lhparch.com/east-180th-street-station), [Lee + Associates’ project page](https://www.lee-associates-architects.com/projects/mta-e-180th-st-station) and [MTA restoration album](https://www.flickr.com/photos/mtaphotos/albums/72157632999407221/) for the arcade, floral transoms, pendant lanterns, garden, East 180 Street riveted portal and glass elevators. The [architectural cutaway](https://images.squarespace-cdn.com/content/v1/64669696e23e7e10796da0cc/1687883384239-W4KCPX0LRXSX8ROWEGHA/20305%2B-%2Bcam-air1.jpg) guided the passage, roof light, fare control and two exits.

Luisa Caldwell's [Station Villa](https://www.mta.info/agency/arts-design/collection/station-villa) informed the placement of fifteen decorative panels. The game has three floral transoms, seven panels in the light court, two beside the waiting area and three stone compositions on the south approach. The motifs are original drawings.

## Tracks and yards

The [White Plains Road and Dyre Avenue approaches](White-Plains-Road.md) share a switch group at the north end. The Manhattan-bound Dyre track climbs its own flyover above all three White Plains Road tracks. Oncoming trains follow their own grades. A 6.73 m separation provides room for the through trains and steelwork. The span spacing and vertical profile are estimates.

Andrew Lynch’s [October 2026 NYC full track map](https://www.vanshnookenraggen.com/_index/docs/NYC_full_trackmap.pdf), particularly note 28, guided the separation of the active IRT islands and former NYW&B station, surviving outer tracks, short south-end remnants and northern leads. The old island pair stands on its own viaduct, south of the center of the active platforms. The [White Plains Road Line guide](https://www.nycsubway.org/wiki/IRT_White_Plains_Road_Line#East_180th_Street), [historic platform photograph](https://www.nycsubway.org/perl/show?27069) and [trackside views](https://secretsofthesubway.com/2021/09/15/456-irt-lexington-ave-line/) informed the platform roofs, barriers, center track and weathering.

Seven open storage tracks and a six-track inspection shop face the active station. The shop follows [ERA’s East 180 Street visit](https://erausa.org/regional-trips/2016/07/). The [yard history](https://en.wikipedia.org/wiki/List_of_New_York_City_Subway_yards#East_180th_Street_Yard) and mapped track centerlines indicate nineteen roads at Unionport, one more than appears on the schematic. The game uses nineteen. The stabled R142 cars use the game's IRT dimensions and door spacing. Their locations, car numbers and counts are illustrative. Only the regular passenger routes operate. The sidings, parked cars and turnout hardware are scenery.

## Survey and estimates

The model uses station complex 426 and geometry derived from [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under ODbL 1.0. Key references include the [administration building](https://www.openstreetmap.org/way/284842601), [maintenance shop](https://www.openstreetmap.org/way/284842737), [staff wing](https://www.openstreetmap.org/way/284842490), [annex](https://www.openstreetmap.org/way/284842733), [western leads](https://www.openstreetmap.org/way/326810781), [former Westchester outer track](https://www.openstreetmap.org/way/193034863) and [Unionport fan](https://www.openstreetmap.org/way/193034877).

The approximate floor levels in game coordinates are 9.99 m at the south entrance, 11.42 m on the forecourt, 12.06 m in the main hall and 17.30 m on the active platforms. Grade changes, ramp lengths, doorway clearances, pier spacing, roof profiles, materials and interior details are fitted estimates. The two game routes diverge slightly in alignment and height. The yard leads meet each route's actual track centers and rising railheads. Far sidings and switch hardware are simplified. No photograph or map artwork is embedded in the model.

## Verification

Run `ATLAS_RAYS=1 node --test tests/nyc-bronx-180.test.mjs tests/nyc-sign-passages.test.mjs` with the project's Node version. The tests cover the 2 and 5 in both directions, both Lookout positions, both entrances, four platform flights, four changes of grade, both elevator rides, departures at each island, the surviving and missing Westchester rails, and clearance along the northern approach.
