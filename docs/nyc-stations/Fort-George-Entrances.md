# 181 St and 191 St on the Broadway–Seventh Avenue Line

The deep IRT stations retain their vaulted platform halls, tracks and bridge stairs. Their passenger routes now continue beyond the old lift doors to St Nicholas Avenue. At 191 St there is also a complete walk out to Broadway. The simulator models both directions on the 1.

## 191 St

Four operating cars (EL103 through EL106) serve the lower gallery and an upper arcade. Their two pairs face in opposite directions below the hill. At street level the doors on the other ends of the cars open into the central corridor. Two shallow steps lead up to the St Nicholas Avenue doorway. The fare barrier lies between the elevators and the cross-bridge. Both public approaches connect on the unpaid side.

Tunnel Street belongs to the city. The bend, grade change and horizontal distance follow the public tunnel and its entrance flight. The straight leg from the bend to the Broadway threshold measures about 274 m in the model. The west end opens onto its own much lower strip of sidewalk. Above the stair, a pitched mosaic sign, the gold surround and a dark station sign frame the entrance. Inside are arch ribs, service covers, pipes, fluorescent lights and painted walls. All illustrations are original procedural drawings. Flowers, walking figures and footprints, leaves and hearts respond to the themes of the city's 2023 commissions. A dancing couple in the fare hall references the subject of Raúl Colón's *Primavera*. Neither the art nor the wear and graffiti attempt to reproduce a dated photograph exactly.

- [NYC DOT on the artists and the length of the city tunnel](https://www.nyc.gov/html/dot/html/pr2023/191-st-subway-tunnel-new-murals.shtml) and [Broadway approach, photographs of the walk and portal](https://onfootonwheels.squarespace.com/the-stair-streets-of-new-york-city/ioiclabmuq3oua7mdog4d8jtj3rub2)
- [2020 MTA photographs of the elevator bank](https://commons.wikimedia.org/wiki/File:MTA_Announces_Completion_of_191_St_Elevator_Replacement_%2850645079678%29.jpg), [lower landing](https://commons.wikimedia.org/wiki/File:MTA_Announces_Completion_of_191_St_Elevator_Replacement_%2850645826166%29.jpg) and [upper corridor](https://commons.wikimedia.org/wiki/File:MTA_Announces_Completion_of_191_St_Elevator_Replacement_%2850645920742%29.jpg)
- [Station art](https://commons.wikimedia.org/wiki/File:191_Street_art_vc.jpg), [station circulation](https://en.wikipedia.org/wiki/191st_Street_station#Exits) and [OpenStreetMap way 60858742](https://www.openstreetmap.org/way/60858742)

## 181 St

The four elevators (EL107 through EL110) have three selectable stops. Riders can board directly on the uptown platform, on the bridge for the downtown platform, or in the upper hall beneath the shops. Five turnstiles and three vending machines furnish the control area. The upper hall leads south past recessed shops to the open stair on the southeast corner. The other stair turns out through a building on the northeast corner. Both require stairs between the hall and the sidewalk. The southern closed span remains closed.

- [Forte Construction on the 2021 replacement](https://www.fortecc.com/post/new-elevators-at-181st-street-subway-station), [station plan and access](https://en.wikipedia.org/wiki/181st_Street_station_%28IRT_Broadway%E2%80%93Seventh_Avenue_Line%29#Station_layout), [street stair and adjacent stall](https://commons.wikimedia.org/wiki/File:181stairirtjeh.jpg)
- [National Register record](https://npgallery.nps.gov/AssetDetail/NRIS/05000224) and [NYCSubway.org West Side IRT gallery](https://www.nycsubway.org/wiki/IRT_West_Side_Line)

## Survey and limits

Andrew Lynch's [full track map](https://www.vanshnookenraggen.com/_index/docs/NYC_full_trackmap.pdf) shows the pair of running tracks through both stations. The game retains the two side platforms and adds no crossover here. Local fits use the [MTA entrance survey](https://data.ny.gov/d/i9wp-a4ja), [elevator inventory](https://data.ny.gov/d/94fv-bak7), [amenities count](https://data.ny.gov/d/6yjv-fk7g) and [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), including platform surveys 424596868, 424596869, 424830170 and 424830171. The photographs and map are research references only.

The 191 St shaft entries report unequal rises. The model uses 49.4792 m (162 ft 4 in) for all cars so they can share both floor levels, with about 34 cm remaining to the upper sidewalk. The 181 St installation uses 31.5214 m (103 ft 5 in) between the lower and upper floors with a bridge at 3.612 m. These are simulation fits. Shaft clearances, internal landings, storefronts, the newsstand, stall, finishes, adjoining blocks and the lower street grade are estimates. Street walking is local to each entrance. Neither station provides step-free access from the street to both platforms.

Run `ATLAS_RAYS=1 node --test tests/nyc-fort-george.test.mjs tests/deep-stations.test.mjs` to walk the full tunnel, the corner approaches and the elevator landings in both directions, and check the retained bridge routes.
