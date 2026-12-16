# Jackson Heights–Roosevelt Avenue and 74 Street–Broadway

## Using the transfer

The 7 has separate Manhattan and Flushing platforms above Roosevelt Avenue. Both underpasses reach the IND transfer concourse below Broadway. The west connection has three escalators. The eastern one has two escalators and a fixed stair. Two additional flights turn back through the street-level fare hall inside the Victor A. Moore bus terminal. From the IND mezzanine look for Roosevelt Av & Broadway to reach the glass gates. The bus bays, exit doors and space beyond fare control are scenery.

The four elevators have eleven public landings. Walk up to the door to call a car, step inside and choose a floor if the car serves more than two levels.

| Elevator | Landings from bottom up |
| --- | --- |
| [EL420](https://data.ny.gov/resource/94fv-bak7.json?equipment_code=EL420) | IND transfer mezzanine, street vestibule, Manhattan 7 transfer, Flushing 7 platform |
| [EL421](https://data.ny.gov/resource/94fv-bak7.json?equipment_code=EL421) | Manhattan E F M R island, short passage to EL422, IND transfer mezzanine |
| [EL422](https://data.ny.gov/resource/94fv-bak7.json?equipment_code=EL422) | Queens E F M R island, short passage to EL421 |
| [EL423](https://data.ny.gov/resource/94fv-bak7.json?equipment_code=EL423) | 7 underpass, Manhattan 7 platform |

The four-stop arrangement follows the [MTA replacement scope](https://www.mta.info/document/88326#page=4) and the [community board presentation](https://www.nyc.gov/assets/queenscb2/downloads/pdf/2024/E34052-Roosevelt-Ave-Mobilization_11062024.pdf). The model represents normal service after replacement. The short intermediate room preserves the access sequence in the equipment notes. Its footprint and the directions of the doors are estimates. EL422 uses the Queens island across from EL421 because its equipment record places it far outside the station.

## Details and reference points

* The high and low rooms follow the [original complex model](Daylight-Transfers.md). The two added flights follow the level changes of the mapped [IND stair](https://www.openstreetmap.org/way/515886182) and [upper stair](https://www.openstreetmap.org/way/515886193). They run parallel on the Broadway grid to fit beneath the upper hall. The street vestibule at EL420 ends at the corner doors.
* [February 2026 views of the fare line](https://commons.wikimedia.org/wiki/File:Jackson_Hts_Roosevelt_Av_td_(2026-02-25)_03_-_Main_Entrance,_Conduent_3D_Faregates.jpg) show [two broad lanes and a separate emergency gate](https://commons.wikimedia.org/wiki/File:Jackson_Hts_Roosevelt_Av_td_(2026-02-25)_02_-_Main_Entrance,_Conduent_3D_Faregates.jpg) beside the other Conduent portals. The [MTA equipment counts](https://data.ny.gov/d/6yjv-fk7g) give 15 pilot gates for G14. The exact distribution of the remaining turnstiles, high gates, vending machines and restroom doors is approximate.
* The [platform roof and framing](https://commons.wikimedia.org/wiki/File:74_Street_Flushing_vc.jpg), [74 St–Broadway name strip](https://commons.wikimedia.org/wiki/File:Jackson_Hts_Roosevelt_Av_td_(2023-07-21)_06_-_74th_Street_IRT.jpg) and [coloured glass](https://commons.wikimedia.org/wiki/File:74_Street_art_vc.jpg) set the finishes. The [art and design guide](https://www.schnieperarchitekten.ch/app/uploads/2020/08/P_0000_pat_www.schnieper_archi.04.73-nyc-subway-31-contemporary-art_design-stations-tour_program-dokumentation.pdf#page=186) describes Tom Patti’s *Passage*. The [seven screen groups](https://observer.com/2014/10/quick-look-at-mta-public-art-in-nycs-five-boroughs/) on the Flushing side use original translucent patterns. The real glass changes colour with the viewing angle. The game approximates that effect with fixed gradients and the passing scenery.
* The [MTA project description](https://www.mta.info/document/177136) covers the three escalators and work west to Woodside. The 7 approach follows [Andrew Lynch’s track map](https://www.vanshnookenraggen.com/_index/docs/NYC_full_trackmap.pdf) and the [four switches at 74 Street](Corona-Roosevelt-Avenue.md).

The IND platform is at 11.111 m on the shared vertical grid, 1.134 m above railhead. The game’s IND ceiling requires a 3.672 m rise to the lower elevator room, about 44 cm more than the EL422 inventory measurement. The 2.644 m separation between that room and the transfer concourse follows the difference between the reported EL421 and EL422 rises. Above ground the shared rail, street and ceiling heights determine the rise of EL420 and EL423. Several stair positions shift along the islands for clearance.

## Checks

Run `ATLAS_ALL=1 ATLAS_RAYS=1 node --test tests/nyc-jackson-heights.test.mjs tests/nyc-mixed-stations.test.mjs tests/nyc-corona-track.test.mjs`. The tests cover the four moving cars and intermediate floors, the two-level walk through the gate hall, all 29 stair and escalator flights, both directions on 7, 7X, E, F, FX, M and R, and the local-to-express transitions.
