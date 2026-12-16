# Fulton Street and Fulton Center

The A/C island runs underneath Nassau Street. Use it to change direction between the J/Z platforms. The Broad Street side opens east toward the switchback to William Street and the 2/3. The Jamaica side opens west toward Broadway and the 4/5. The walk preserves the arriving train, its timetable and the controls for changing service at a landing.

## Layout

* The simulated A/C island is 198.3 m long. Six stair flights rise west of Nassau and four east. EL720, EL719 and EL721 have separate shafts and different destinations. The lower Nassau doorway opens directly into the western paid passage. The Broad Street platform opens onto the upper landing across from the top of the switchback. Its passage south of the train continues to the John Street entrance, where ES376X and ES377X are behind the gates.
* The William Street mezzanine is almost perpendicular to the main walk. Its seven stairs split between two fare areas. The east passage has a stair beside ES367 and ES368. Across Broadway both IRT platforms open through side walls. One can walk beneath the express tracks near Fulton Street or farther south by the lift bank.
* Fulton Center has two concourses, a street entrance floor, openings of different diameters in each slab, illuminated circular fascias and upper retail balconies. The lower concourse leads toward the Dey Street exit. Dey Street is outside fare control. Signs identify the separate WTC and PATH connection.
* At platform level the Broadway IRT has a stone base, steamboat plaques and trim bands. William Street has small name tablets with a different border. The IND has a violet stripe and individual small black station tiles. Nassau Street has the F tablets, gold pattern band, directional gate signs and two different column colors.
* The upper pavilion has a 16.15 m inclined skylight and crossed glazing bars. A three-dimensional cable grid follows the narrowing between the lower rims and top ring. The rendering uses 56 sectors and 18 rows of separate perforated facets, with a single cable section at each paired strand. Surface light follows the simulator clock.

## Evidence and limits

The [2024 station survey by Sabrina J. Mielke](https://commons.wikimedia.org/wiki/File:Fulton_Street_(NYC_subway_station_map).png) is a visual reference for the split halls, turns and public stair groups. The [OpenStreetMap platform survey](https://www.openstreetmap.org/way/512131385) also includes [the William Street island](https://www.openstreetmap.org/way/512131368), [the upper Nassau side](https://www.openstreetmap.org/way/512131404) and [Fulton Center footprint](https://www.openstreetmap.org/way/1104125894). Platform axes, door locations and widths use fitted local coordinates. OpenStreetMap contributors provide the underlying measurements under the [ODbL](https://www.openstreetmap.org/copyright).

The [MTA elevator and escalator inventory](https://api-endpoint.mta.info/Dataservice/mtagtfsfeeds/nyct%2Fnyct_ene_equipments.json) identifies serving directions and the rises used for the two principal transfer banks. The [Fulton Street station photographs](https://en.wikipedia.org/wiki/Fulton_Street_station_(New_York_City_Subway)#Station_layout) show platform finishes. The [Arup Journal, 2013 issue 2, pages 74–82](https://kohadoc.nantes.archi.fr/fichiers/arup_journal_2_2013.pdf#page=74) describes the inclined skylight, anchor count and fabrication. The [Grimshaw interior photograph](https://grimshaw.global/assets/crops/Crop.4b31fbd4.03149_n450_a3_4.jpg) shows the lit balcony fascias.

The model uses original geometry and lettering. Heights between tracks, the exact turns at stair lips, tilt, net coordinates, individual storefronts and display graphics include estimates. The model simplifies retail and street frontage. Nine elevators operate in the Fulton group. See [William Street and Dey Street](Fulton-William.md) for destinations, controls and boundaries. The commercial floors above the street are scenery.

## Checks

Run `node --no-maglev --test tests/nyc-fulton.test.mjs tests/nyc-stacked.test.mjs tests/nyc-sign-passages.test.mjs`. The Fulton suite walks the paid flights and both Dey Street entrance flights, checks moving escalators and traverses seven paths in both directions from each of eight starting configurations. These include the walk between J/Z sides through the IND, the full trip from the Broadway tracks to William Street, both Broadway crossings, the doorway south of the Broad Street train and the curved edge of the atrium.
