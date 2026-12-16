# Neck Road and Sheepshead Bay

Ride a **Q** to either station, or a **B** through Neck Road to Sheepshead Bay. The **Lookout** control moves between connected viewpoints and returns to the active platform. The central reader lane is open at each fare line. The adjacent turnstile arms are fixed. Each outer sidewalk ends before the traffic lanes.

## Sheepshead Bay

The two express islands connect at street level. One stair from each island descends into each of three separate paid areas. The main entrance on the south side of Sheepshead Bay Road has working lifts to both islands. EL793 serves Manhattan and EL794 serves Brighton Beach and Coney Island. The [MTA asset inventory](https://data.ny.gov/Transportation/MTA-Subway-Elevator-and-Escalator-Asset-Inventory/94fv-bak7) records a 19 ft 4 in rise for each. The [MTA accessible station guide](https://www.mta.info/accessibility/stations) locates both lifts on the south side at East 15th Street.

The [construction account](https://www.fortecc.com/post/sheepshead-bay-station-accessible-resilient-and-back-in-service) places the lifts in the existing control area and two new stairs where a deli stood. The [2025 entrance walkthrough](https://www.youtube.com/watch?v=pWSXQ0IZfKY) describes these as replacements for stairs removed at the main entrance. We used that sequence to reconcile the older [station description](https://www.nycsubway.org/wiki/BMT_Brighton_Line#Sheepshead_Bay) with the [MTA opening photos](https://www.flickr.com/photos/mtaphotos/albums/72177720332127314/). The north entrance has separate fare control. The older south-end house opens toward Voorhies Avenue.

The game models the blue and white tilework, shell and fish band, steel lift surrounds, standpipes, ceiling panels, station booth, heaters, benches and three banks of gates. Four original waterside scenes interpret the ceramic setting of DeBorah Goletz’s [Postcards from Sheepshead Bay](https://culturenow.org/site/postcards-from-sheepshead-bay). Their subjects and placement are illustrative. The station signs, entrance masonry and art are drawn in the game. The [MTA amenities inventory](https://data.ny.gov/d/6yjv-fk7g) informed the three OMNY machines and two closed restroom doors. Their placement in the halls is approximate.

Outside the Voorhies Avenue doors, turn east and climb the stairs to the public footbridge alongside the railway. Its southern flight leads back to street level across the Belt Parkway. The overpass is outside fare control and has no connection to the trains above the street. It follows the rail alignment as it curves toward Brighton Beach. The parked and highway vehicles are static scenery.

## Neck Road

Both Q platforms have a divided stair into the same fare hall and a direct route to the street. The western high-wheel exit is one-way. The eastern reader admits passengers in both directions. The storage room hangs over the lower part of the western flight. The side platforms retain their red canopies and cream wind screens. The leaf-shadow ceramic treatment is an original interpretation of Mary Temple’s [West Wall, East Light, Morning](https://mosaika.com/project/mary-temple/).

The old Long Island Rail Road stair and retaining wall stand to the east of the subway entrance. The fenced masonry, grass and broken coping suggest the former Manhattan Beach Branch. The [reconstruction history](https://en.wikipedia.org/wiki/Neck_Road_station), [station photographs](https://structurae.net/en/structures/neck-road-subway-station-brighton-line) and [2012 view of the surviving stair](https://picryl.com/media/neck-road-lirr-jeh-f13d75) informed the model. The old station foundation was excavated during construction of the new subway landing. The former right of way and the racecourse spur do not carry trains.

## Track layout and dimensions

Andrew Lynch (vanshnookenraggen) maps the four active tracks and the historic branch on the [October 2026 NYC full track map](https://www.vanshnookenraggen.com/_index/docs/NYC_full_trackmap.pdf). The express tracks have no platforms at Neck Road. At Sheepshead Bay they run between two islands, each serving a local and an express in the same direction. The model keeps the regular running paths and follows the local tracks as they close in on the approach to Brighton Beach.

Geometry uses measurements derived from [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under ODbL 1.0, including the [Neck Road platforms](https://www.openstreetmap.org/way/427044422), [Gravesend Neck Road](https://www.openstreetmap.org/way/993809824), [Sheepshead Bay islands](https://www.openstreetmap.org/way/427044415), [rail crossing](https://www.openstreetmap.org/way/343859455), [public footbridge](https://www.openstreetmap.org/way/248556512) and [north stair](https://www.openstreetmap.org/way/246264322). The [city streets study](https://www.nyc.gov/assets/planning/download/pdf/plans/transportation/12_ssibk_sheepshead_bay.pdf) and [MTA entrance inventory](https://data.ny.gov/Transportation/MTA-Subway-Entrances-and-Exits-2024/i9wp-a4ja) informed the sidewalks.

Apart from the recorded lift rise, elevations, shafts, stair offsets and structural dimensions are fitted estimates. The cross streets are squared to the game’s local platform grid. The parkway and embankment follow the game’s curves, with adjusted span lengths and abutment locations. The historic remnants are approximate. No source photos or map artwork are included.

## Verification

Run `ATLAS_RAYS=1 node --test tests/nyc-sheepshead.test.mjs`. The suite checks the Q at both stations, the B at Sheepshead Bay, both travel directions, all eight platform flights, the public overpass and both of its stairs, both lifts, fare boundaries, inter-island walks, local and express connections, lookout floors, road openings and clearances on all four tracks. Browser checks also cover the B passing Neck Road without a stop.
