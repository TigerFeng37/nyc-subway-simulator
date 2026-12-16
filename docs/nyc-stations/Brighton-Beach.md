# Brighton Beach and Ocean Parkway

Use the **Q** to ride the six-track stretch between these stations. The **B** turns at Brighton Beach. Both stations have two separate paid crossings beneath the tracks. Walk through the signed reader lane beside the turnstiles to reach the street. The game simulates the paths through fare control without charging a fare. Walking ends at the edges of the modeled sidewalks.

## Brighton Beach · D40

**Lookout** cycles through the Brighton 7 Street escalator entrance, the waiting room and the active platform. Walk under the old serif sign and onto the moving steps. ES346 carries riders up to the mezzanine. Use the stair alongside it to get back to street level. The [MTA equipment inventory](https://data.ny.gov/Transportation/MTA-Subway-Elevator-and-Escalator-Asset-Inventory/94fv-bak7) gives a rise of 14 feet, modeled as 4.2672 m. The mezzanine is 4.8878 m below the platform in game coordinates.

The large eastern house has two stairs per island, a windowed waiting area with benches and three street stairs. At the western house one stair serves each island. Two pairs of stairs descend to Brighton Beach Avenue between Brighton 5 and 6 Streets. The two upper buildings are staff spaces. See the [Brighton Line guide](https://www.nycsubway.org/wiki/BMT_Brighton_Line#Brighton_Beach), [station description](https://en.wikipedia.org/wiki/Brighton_Beach_station_(BMT_Brighton_Line)) and [photographs of the platforms and entrances](https://commons.wikimedia.org/wiki/Category:Brighton_Beach_(BMT_Brighton_Line)).

The model has thirteen original pieces of folded metal suspended under the platform roofs. Their placement in six pairs and one single follows the description of Dan George’s 1999 *Mermade/Dionysus and the Pirates* in the [MTA permanent art catalog, page 191](https://data.ny.gov/api/views/4y8j-9pkd/rows.pdf?accessType=DOWNLOAD#page=191).

## Ocean Parkway · D41

**Lookout** starts on the south sidewalk facing the bridge, moves to the eastern hooded entrance and returns to the platform. To reach the station on foot, walk toward the elevated line and turn east along Brighton Beach Avenue. Each station house has one flight per island. Four street stairs serve the eastern house. Two opposing stairs serve the western house near West 1 Street. The model uses the [2024 MTA entrance records](https://data.ny.gov/Transportation/MTA-Subway-Entrances-and-Exits-2024/i9wp-a4ja) and [current station layout](https://en.wikipedia.org/wiki/Ocean_Parkway_station) for the west pair. The [MTA neighborhood map](https://www.mta.info/document/4506) informed the approaches.

The [National Register nomination, pages 5–7](https://s3.amazonaws.com/NARAprodstorage/lz/electronic-records/rg-079/NPS_NY/05000749.pdf#page=5) and [station photographs](https://commons.wikimedia.org/wiki/Category:Ocean_Parkway_(BMT_Brighton_Line)) informed the three concrete groin vaults, tiled bands, projecting piers, six-sided street hoods, scrollwork, casement windows and solid stair balustrades. The two inner tracks have striped edge guards. At the west end the equipment room straddles those tracks.

The bridge carries 128 small painted panels. Their relief shapes, seaside motifs and distribution are original interpretations. Deborah Masters’ [Coney Island Reliefs](https://aptransit.co/art/152-coney-island-reliefs?lang=es), the [2011 painting project](https://www.broadwayworld.com/article/Coney-Island-Reliefs-Painted-on-the-Ocean-Parkway-Viaduct-20110427) and the [Brighton Beach neighborhood guide](https://www.untappedcities.com/brighton-beach-brooklyn-secrets/) informed the color, location and count.

## Track layout

Andrew Lynch (vanshnookenraggen)’s [October 2026 NYC full track map](https://www.vanshnookenraggen.com/_index/docs/NYC_full_trackmap.pdf) distinguishes two storage tracks between the local and express pairs, the express scissors on either side of Brighton Beach, and the two local-to-express scissors farther east. The model omits the obsolete crossing within the platform limits. The two sidings terminate just short of Ocean Parkway. The four through tracks keep their regular service paths. Switchwork, stop beams and the stabled eight-car and four-car sets are scenery. The choice of cars is illustrative.

Dimensions use data from [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under ODbL 1.0. Key references are the [north local lead](https://www.openstreetmap.org/way/127777335), [north express lead](https://www.openstreetmap.org/way/343836099), [north storage track](https://www.openstreetmap.org/way/427044462), [south local lead](https://www.openstreetmap.org/way/127777342), [south express lead](https://www.openstreetmap.org/way/343836097), [south storage track](https://www.openstreetmap.org/way/427044461), [west scissors](https://www.openstreetmap.org/way/194911368) and [east scissors](https://www.openstreetmap.org/way/127777353).

The [Brighton Beach platforms](https://www.openstreetmap.org/way/427044419), [staff building](https://www.openstreetmap.org/way/415607188), [Ocean Parkway platforms](https://www.openstreetmap.org/way/415607191) and [canopy](https://www.openstreetmap.org/way/415613118) were projected onto the game alignment. Both stations use straight 187 m platforms. The B uses a short tangent extension for the ends of the layups. Elevations apart from the escalator rise, stair and gate positions, interior finishes, bridge spans and street offsets are fitted estimates. No source images or map artwork are included.

## Verification

Run `ATLAS_RAYS=1 node --test tests/nyc-brighton-yard.test.mjs tests/outdoor-station.test.mjs tests/nyc-sign-map-removal.test.mjs`. Checks exercise the Q and B in both directions, both stations’ lookouts, all ten platform flights, thirteen street stairs, ES346’s ascent, gate barriers, road clearance, the four through paths and both storage tracks.
