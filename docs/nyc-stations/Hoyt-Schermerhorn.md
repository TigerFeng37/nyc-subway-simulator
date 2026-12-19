# Hoyt–Schermerhorn Streets

For the shortest transfer, walk straight across the island. **Manhattan A/C trains share an island with the G to Church Avenue.** On the opposite island, the G to Court Square runs beside eastbound A/C trains. To change islands, go upstairs, cross above the G tracks and descend the opposite stair.

## Platforms and service

[Andrew Lynch’s New York City subway track map](https://www.vanshnookenraggen.com/_index/docs/NYC_full_trackmap.pdf) shows the six roads under Schermerhorn Street. From the north wall to the south wall, the model has a Court Street road, a closed island, westbound A/C, an active island, the G pair, an active island, eastbound A/C, a closed island and the other Court Street road. The [westbound stair sign](https://commons.wikimedia.org/wiki/File:Hoyt%E2%80%93Schermerhorn_Streets_1310.JPG) confirms the direction pairing. The simulator reverses the G’s timetable direction in this station’s local coordinate system for boarding, departure boards and parallel trains.

East of the platforms, two simultaneous scissors crossovers connect each Court Street road with its adjacent A/C road. The C takes the outer tracks to Lafayette Avenue while the A remains on the express tracks. The two middle tracks carry the G. Both crossovers are visible from all three services. The turnout lengths fit the game’s track spacing.

The [platform outlines](../../src/data/nyc-platforms.json) include OpenStreetMap ways [903983358](https://www.openstreetmap.org/way/903983358) and [903983359](https://www.openstreetmap.org/way/903983359), © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The active islands measure roughly 189 m by 7 m on the map. The game retains its 196 m by 7.29 m boarding surfaces for train clearance, with the closed islands following their separate outlines. Only the two inner islands accept passengers.

## Platform details

* The [Fulton Street line survey](https://www.nycsubway.org/wiki/IND_Fulton_Street_Line#Hoyt-Schermerhorn_Streets) and a [tile close-up](https://commons.wikimedia.org/wiki/File:Hoyt_Schermerhorn_Street_Station_002.jpg) show the three light green courses, narrow dark green borders and short HOYT captions. The [vestigial enamel signs](https://commons.wikimedia.org/wiki/File:Hoyt_Schermerhorn_Street_Station_008.jpg) remain on the south outer platform.
* The [westbound island](https://commons.wikimedia.org/wiki/File:Hoyt_-_Schermerhorn_Westbound_IND_Platform,_June_2025.jpg) has green steel supports and broad divided stairs with black rails and yellow grips. The [eastbound view](https://commons.wikimedia.org/wiki/File:R211_A_train_departing_Hoyt%E2%80%93Schermerhorn_September_2025.jpg) informed the white-tiled piers, service pipes and intermittent low divider between the G tracks.
* Across the Manhattan tracks, a [barred stair](https://commons.wikimedia.org/wiki/File:Hoyt%E2%80%93Schermerhorn_Sts_IND_td_(2018-03-11)_02.jpg) and [old crossover boards](https://commons.wikimedia.org/wiki/File:Hoyt%E2%80%93Schermerhorn_Sts_IND_td_(2018-03-11)_09.jpg) survive. Across the eastbound tracks, the model shows [boxed-in stair footprints](https://commons.wikimedia.org/wiki/File:Hoyt_Schermerhorn_Street_Station_009.jpg) and the [tower at the east end](https://en.wikipedia.org/wiki/Hoyt%E2%80%93Schermerhorn_Streets_station#Station_layout). The positions and weathering of these structures are estimates.

## Mezzanine

Three stairs per island rise to one paid crossover. A [city transit study](https://a002-ceqraccess.nyc.gov/Handlers/ProjectFile.ashx?file=MjAwM1wwM0RNRTAxNktcZWlzXGRyYWZ0X2Vpc1wwM0RNRTAxNktfRFNFSVMucGRm0&signature=468aa82b99778b37bf54c654da71b173b9acd571#page=552) records the N108 fare control. The five turnstiles, blue booth and decorative fence draw on that layout and a [2024 MTA view](https://commons.wikimedia.org/wiki/File:MTA_Chair_Attends_NYPD_Transit_District_30_Roll_Call_(53589432358).jpg). A wide gate stays open for exploring both sides. Fares are not simulated.

In the public passage toward Bond Street, look for the four-star L monograms and gold frieze on [the former Loeser’s wall](https://commons.wikimedia.org/wiki/File:Hoyt%E2%80%93Schermerhorn_Sts_IND_td_(2018-03-11)_12_-_Mezzanine.jpg), opposite the [stepped blue and orange tile](https://commons.wikimedia.org/wiki/File:Hoyt%E2%80%93Schermerhorn_Sts_IND_td_(2018-03-11)_14_-_Mezzanine.jpg). All ornament and signs are drawn locally. The game contains no source photographs or reference map images.

The three street landings align along Schermerhorn Street near [Hoyt](https://www.openstreetmap.org/node/3781597102), [225 Schermerhorn](https://www.openstreetmap.org/node/5521763751) and [Bond](https://www.openstreetmap.org/node/3781597106). The Hoyt end has the street-to-mezzanine elevator EL747X, based on [entrance photographs](https://commons.wikimedia.org/wiki/Category:Hoyt%E2%80%93Schermerhorn_Streets_station_in_2023) and [MTA equipment records](https://data.ny.gov/Transportation/MTA-Subway-Elevator-and-Escalator-Asset-Inventory/94fv-bak7). Playable paths end at the landings. Street stairs and the elevator are scenery. Both platforms require stairs.

The 4.03 m floor rise, 24 risers, 3.48 m stair width, individual stair locations and structural bays are fitted to the views and walking clearances. The hall and connecting passages span about 163 m from end to end.

## Checks

Run `ATLAS_RAYS=1 node --test tests/nyc-hoyt-schermerhorn.test.mjs` to check both directions on A, C and G. The tests cover the six stairways, both platform transfers, the three exit landings, available boarding edges, departure directions, neighbouring trains and exclusion of the former platforms.

Run `node --test tests/nyc-brooklyn-points.test.mjs` to check both scissors crossovers from all three lines.
