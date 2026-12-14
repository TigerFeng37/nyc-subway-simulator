# Atlantic Av–Barclays Center and Pacific Street

The three subway stations share one paid walk in either direction. The 2/3 locals use the two outside platforms on Flatbush Avenue. The 4/5 express tracks share the middle island. At the west end, D/N express and R local use opposite edges of each 4th Avenue island. B/Q share the deeper Brighton island. The trains reached on foot use their own track names and direction. Existing station choices also remain available at the connecting landings.

## Circulation

The [2006 Atlantic Yards FEIS, figure 13-2](https://esd.ny.gov/sites/default/files/AYCDC-13-Transit-and-Pedestrians.pdf#page=14) shows the western transfer, central underpass, LIRR concourse and the three stair pockets at Pacific Street. The [2014 FSEIS, figure 4D-6 and tables 4D-48 onward](https://esd.ny.gov/sites/default/files/media/document/2014-AY-4D-Operational-Transportation.pdf#page=82) locates the reopened southern underpass and divides the Brighton mezzanine into independent parts. The floor sketches use metres in a local grid. North follows the IRT towards Nevins Street.

| Place | Modelled height above IRT floor | Access |
|---|---:|---|
| Eastern Parkway | 0 m | Three express staircases and two per local side to the main underpass. EL304–306. Long Island Rail Road fare bank on Manhattan-bound 2/3. |
| Pacific St | −5.876 m | Three stairs per island and EL302/303. The gallery at −0.652 m leads to the 4th Avenue gates, a ramp to Brooklyn-bound 2/3 and the broad stair below the old control house. |
| Central underpass | −4.91 m | West to Pacific Street, east under the LIRR to Brighton. ES310 and an ordinary stair rise to the upper Hanson Place exit landing. |
| Brighton | −9.782 m | Two stairs north to a separate Hanson Place exit, three in the middle to the transfer mezzanine with EL307, two south to the Barclays Center approach. |
| Arena control R612 | −2.455 m | Walk down ML1/ML2 from the gates to Brighton. A 10 ft ramp rises to the Manhattan local. A parallel 14 ft ramp descends to a 13 ft underpass beneath all three IRT platforms. The 11 ft 3 in and 10 ft 3 in stairs return to the express and Brooklyn local platforms. |

The [MTA elevator and escalator inventory](https://api-endpoint.mta.info/Dataservice/mtagtfsfeeds/nyct%2Fnyct_ene_equipments.json) identifies the lift pairs and the direction of ES310 and ES358X/359X. The arena plaza stair and pair of escalators remain visible beyond the fare control. The existing subway simulation stops at the gates. LIRR boarding, street navigation and operating elevator cabins are outside this model.

The six platform outlines use OpenStreetMap ways 510502269, 510502265, 510502236, 510502288, 510502279 and 510502224. The project survey stores these in [nyc-platforms.json](../../src/data/nyc-platforms.json). © OpenStreetMap contributors under [ODbL](https://www.openstreetmap.org/copyright). Mezzanine dimensions and individual stair landings are fitted to the platform openings. Vertical separation reconciles the [Brooklyn IRT](https://www.nycsubway.org/wiki/IRT_Brooklyn_Line), [4th Avenue](https://www.nycsubway.org/wiki/BMT_4th_Avenue_Line) and [Brighton](https://www.nycsubway.org/wiki/BMT_Brighton_Line) guides with walking and rolling clearances. These are scenic estimates, including the fitted ramp grades, gate recesses and enclosed rooms. They do not constitute an accessibility survey.

## Finishes

* The two-line red and gold name tablet, tulip cartouche, pink framing, glazed field and Tuscan supports follow [the IRT tablet](https://commons.wikimedia.org/wiki/File:Atlantic_Avenue_IRT_IMG_9127.JPG) and [side platform](https://commons.wikimedia.org/wiki/File:Atlantic_Avenue_(IRT_Local_platform).JPG). The express island has steel posts and an inset of glass pavement. [Brighton](https://commons.wikimedia.org/wiki/File:Atlantic_Av_Q_jeh.jpg) has white-clad piers, blue and buff panels and separate A plaques. The [Pacific Street platform](https://commons.wikimedia.org/wiki/File:Atlantic_Avenue_-_Barclays_Center_Northbound_BMT_Fourth_Avenue_Line_Platform,_July_2026.jpg) retains dark green uprights and inset wall fields.
* [Granite curves](https://commons.wikimedia.org/wiki/File:Atlantic_barclays_HOOK.jpg), the [skylight](https://commons.wikimedia.org/wiki/File:Atlantic_barclays_LINE.jpg) and [divided stair](https://commons.wikimedia.org/wiki/File:Atlantic_barclays_SINKER.jpg) inform a newly drawn suspended maritime frame and rising stone edges. The passage exhibition uses original illustrated city studies in backlit frames. No reference photograph or existing artwork is distributed in the game.
* The [December 2025 NY1 report](https://spectrumlocalnews.com/nys/central-ny/traffic_and_transit/2025/12/02/installation-underway-on-new-subway-fare-gates) identifies the Pacific Street gate bank. The [2026 MTA C&D strategic plan, p. 40](https://www.rtands.com/wp-content/uploads/2026/02/2026-CD-Strategic-Plan-Finalb-1.pdf#page=21) shows the new glass lanes, tall metal headers and blue strips. The gallery retains the eight-lane footprint from the FEIS. R612 is a different entrance with the 14 turnstiles shown on the 2014 drawing.

## Verification

`ATLAS_RAYS=1 node --no-maglev --test tests/nyc-atlantic.test.mjs tests/nyc-hub-pedestrians.test.mjs` walks each assignment from three services in both directions. It checks the 29 stairs, ramps and paid-area escalator, separated rails, full transfers through the oblique corridors, lift placement, reachable service directions, the return paths and sight-line clearance. Additional rays at knee, shoulder and head level check each pedestrian aisle.
