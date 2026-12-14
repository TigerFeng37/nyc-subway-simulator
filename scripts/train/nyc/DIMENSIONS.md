# NYC rolling stock dimensions

The exported geometry and the simulator use metres, with the top of rail at zero. Each car has its own origin halfway between its neighbours. The longitudinal pitch sets the spacing between adjacent car origins. The body ends, anti-climbers and couplers occupy different parts of that space.

## R62, R46 and R68 profiles

The roof drop in this table is the difference between the top of the crown and the seam above the windows. The [profile notes](SMEE.md) explain the visual fit. Drawbar height is measured from the rail and length runs from the pivot to the coupling plane.

| Series | Roof drop | Seam above rail | Drawbar height | Drawbar length |
| --- | ---: | ---: | ---: | ---: |
| R62, R62A | 522 mm | 3.101 m | 0.771525 m | 0.524 m |
| R46 | 426 mm | 3.270 m | 0.765175 m | 0.524 m |
| R68, R68A | 433 mm | 3.263 m | 0.765175 m | 0.524 m |

## B Division body section

The waist height is measured above the floor. Above the waist each side leans toward the aisle. The slope is the horizontal inset per metre of vertical rise. These fits use the end views in the supplied NYCT sheets for the R46, R68, R143 and R160 families. The R179 fit uses photos. The R211 fit uses the supplied front and side elevations. All six profiles are estimates.

| Family | Waist height | Inset per metre |
| --- | ---: | ---: |
| R46 | 755 mm | 78 mm |
| R68, R68A | 750 mm | 81 mm |
| R143 | 740 mm | 80 mm |
| R160, R160A, R160B | 740 mm | 81 mm |
| R179 | 735 mm | 83 mm |
| R211A, R211T, R211S | 750 mm | 94 mm |

`section.py` splits panels at the waist and rotates the upper sheets with their glass, linings and trim. The floor, thresholds and door travel stay fixed. A Division walls keep their vertical profile.

### R211 section and cab

The front drawing spans approximately 794 pixels across the waist and 678 pixels from floor to crown. Scaling these spans independently to 3.048 m and 2.512 m gives a waist about 750 mm above the floor. Below it, each side narrows by 40 mm per metre toward the sill (2.29° from vertical). Above it, the window band inclines by 94 mm per metre (5.37°). The door steps still reach the full 3.048 m width.

The crown follows a continuous arc with a short roll at each eave. The side elevation gives about 170 mm of windshield setback and a roof that descends over the last half metre of the cab. The fitted cab wings rotate 0.222 radians in plan about the storm-door jambs. The R211A, R211S and R211T use the same section. These values are estimates from the illustrations.

The side drawing places the cab face roughly 345 mm behind the coupling plane. The straight body sheet ends 440 mm back and the bonnet projects 98 mm from there. The cab window keeps its previous location relative to the door. The R211A and R211S passenger-end cable eyes sit 385 mm behind the coupling plane, giving a 770 mm span on straight track. The R211T folds reach the same plane.

For the closed R211A and R211S joints the model places the drawbar pivot 529 mm behind the coupling plane and 643 mm above the rail. These are visual estimates fitted to the draft pocket. On a bend the simulator adjusts the car centres to keep the two pivots 1,058 mm apart while holding the train centre at the stopping mark. The R211T keeps its folding passage. The [Inwood cab](https://commons.wikimedia.org/wiki/File:R211A_A_Train_@_Inwood-207th_Street_July_7th_2023.jpg), [Broad Channel R211A](https://commons.wikimedia.org/wiki/File:Broad_Channel_IND_td_%282023-09-04%29_04_-_R211A.jpg) and [R160 car 9185](https://commons.wikimedia.org/wiki/File:NYC_Subway_Car_R160_9185.jpg) inform the steps, cables and vertical keepers.

## Model values

The generator and simulator read the same profiles from `src/train/dimensions.json`. The table uses metres. Pitch is the distance between car centres on straight track. Body width is measured across the side sheets. Width over thresholds includes the projecting steps and controls the platform clearance check. Floor and roof heights are measured from the rail. Door count is per side, and opening is the clear distance between the two leaves.

| Class | Pitch | Body | Over thresholds | Roof | Floor | Doors | Opening |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [R62](https://en.wikipedia.org/wiki/R62_%28New_York_City_Subway_car%29), [R62A](https://en.wikipedia.org/wiki/R62A_%28New_York_City_Subway_car%29) | 15.6464 | 2.621 | 2.704 | 3.623 | 1.111 | 3 | 1.270 |
| [R46](https://en.wikipedia.org/wiki/R46_%28New_York_City_Subway_car%29), [R68](https://en.wikipedia.org/wiki/R68_%28New_York_City_Subway_car%29), [R68A](https://en.wikipedia.org/wiki/R68A_%28New_York_City_Subway_car%29) | 22.8600 | 2.972 | 3.048 | 3.696 | 1.156 | 4 | 1.270 |
| [R142](https://en.wikipedia.org/wiki/R142_%28New_York_City_Subway_car%29) | 15.6464 | 2.680 | 2.680 | 3.623 | 1.137 | 3 | 1.372 |
| [R142A](https://en.wikipedia.org/wiki/R142A_%28New_York_City_Subway_car%29), [R188](https://en.wikipedia.org/wiki/R188_%28New_York_City_Subway_car%29) | 15.6464 | 2.621 | 2.677 | 3.623 | 1.137 | 3 | 1.372 |
| [R143](https://en.wikipedia.org/wiki/R143_%28New_York_City_Subway_car%29) | 18.4404 | 2.979 | 3.048 | 3.665 | 1.157 | 4 | 1.270 |
| [R160, R160A, R160B](https://en.wikipedia.org/wiki/R160_%28New_York_City_Subway_car%29) | 18.4404 | 2.979 | 3.048 | 3.665 | 1.156 | 4 | 1.270 |
| [R179](https://en.wikipedia.org/wiki/R179_%28New_York_City_Subway_car%29) | 18.4400 | 3.011 | 3.011 | 3.665 | 1.138 | 4 | 1.270 |
| [R211A, R211T, R211S](https://en.wikipedia.org/wiki/R211_%28New_York_City_Subway_car%29) | 18.3500 | 3.048 | 3.048 | 3.658 | 1.146 | 4 | 1.473 |

The [MTA loading table 5B-1](https://www.mta.info/document/22126#page=3) groups cars by nominal length. See also the [MTA fleet inventory](https://data.ny.gov/Transportation/MTA-Subway-Rolling-Stock/kir5-i9xt). The NYCT sheets reproduced on pages 58–66 of the supplied reference take priority over rounded class summaries. The reference’s comparison tables describe the earlier simulator exports.

For cars with a dimension over anti-climbers, the model allows 3½ in for the gap between cars. The resulting pitches are 51 ft 4 in for the A Division, 60 ft 6 in for the R143 and R160, and 75 ft for the R46 and R68 families. The model uses the R142A profile for the R188. The R179 roof follows the R160 provisionally. The R211 uses the published maximum envelope. Where the available dimensions do not distinguish body and threshold widths, the same width is used for both.

## Sources and approximations

- The [NYCT Revenue and Non-Revenue Car Drawings index](https://nycsubway.org/wiki/Contents) lists the original car sheets, including the [R142A](https://www.nycsubway.org/perl/show?/img/cars/sheet-r142a.jpg) and [R160](https://www.nycsubway.org/perl/show?/img/cars/sheet-r160.jpg). The [photograph index](README.md#fleet-and-photograph-index) records the visual references for each class.
- Kawasaki’s archived [R142A](https://web.archive.org/web/20210112102145/http://www.kawasakirailcar.com/R142A) and [R188](https://web.archive.org/web/20210112145130/http://www.kawasakirailcar.com/R188) sheets give 51 ft ½ in car length, 8 ft 7.15 in width and 11 ft 10.6 in height. The model uses the 51 ft 4 in spacing from the published train lengths for these classes. The R46, R68 and R68A models measure 22.860 m between car centres and 22.770 m over the anti-climbers. This leaves a 90 mm gap between the anti-climbers on straight track.
- The [March 2023 MTA performance report, p. 4](https://www.mta.info/document/107546#page=4) identifies the R211’s 58 in openings, the 8 in increase over the standard opening and the order of five-car Staten Island Railway sets. The three model opening widths come from 50, 54 and 58 in multiplied by 25.4 mm per inch.
- The [R62](https://images.cf.nycsubway.org/images/cars/sheet-r62.jpg), [R62A](https://images.cf.nycsubway.org/images/cars/sheet-r62a.jpg), [R68](https://images.cf.nycsubway.org/images/cars/sheet-r68.jpg), [R143](https://images.cf.nycsubway.org/images/cars/sheet-r143.jpg) and [R160](https://images.cf.nycsubway.org/images/cars/sheet-r160.jpg) car sheets and the [MTA R211 photograph](https://files.mta.info/s3fs-public/2023-02/8-020323r211008.jpg) inform the roof and end profiles. The crown radii, lamp recesses, cab angles, vents and small fittings are visual estimates.
- On curves, the simulator samples the track at the model’s two truck centres. The nominal spacings used in the meshes are 10.9728 m (36 ft) for the short cars, 13.589 m (44 ft 7 in) for the 60 ft cars and 16.4592 m (54 ft) for the 75 ft cars. These are shared within each size group.
- All classes use 1.435 m gauge and third-rail power. Each sliding leaf travels half the clear opening width.

## Door layout by car and side

Coordinates in metres run along local Z from the midpoint of an unrotated car. Negative Z is forward. Each number marks the seam of a closed pair. Both walls use the same row except for the intermediate R142, R142A and R188 cars.

| Class | Cab | Coach |
| --- | --- | --- |
| R62, R62A | −4.7879, +0.0127, +4.8133 | Same as cab |
| R46 | −7.86765, −2.3241, +3.21945, +8.763 | Same as cab |
| R68, R68A | −8.315325, −2.771775, +2.771775, +8.315325 | Same as cab |
| R142, R142A, R188 | −4.53, +0.43, +5.39 | Left −5.39, −0.43, +4.53<br>Right −4.53, +0.43, +5.39 |
| R143, R160, R160A, R160B | −6.02, −1.73, +2.56, +6.85 | −6.735, −2.245, +2.245, +6.735 |
| R179 | −6.02, −1.73, +2.56, +6.85 | −6.9, −2.3, +2.3, +6.9 |
| R211A, R211T, R211S | −6.405, −1.97, +2.465, +6.9 | −6.9, −2.3, +2.3, +6.9 |

- The R62 and R62A use the printed 15 ft 9 in spacing. The two end margins differ by 1 in, shifting the row by ½ in.
- The R46 uses 18 ft 2¼ in spacing. The B car drawing locates the two inner seams 7 ft 7½ in and 10 ft 6¾ in from the midpoint. The A car uses the same row. The second B car in each four-car unit faces the other way.
- On the R68 and R68A the outer interval is labeled 18 ft 2¼ in. The central interval is unclear. Repeating the printed interval about the midpoint is an approximation and leaves a discrepancy at the No. 1 end.
- On the [R142](https://images.cf.nycsubway.org/images/cars/sheet-r142.jpg) and [R142A](https://images.cf.nycsubway.org/images/cars/sheet-r142a.jpg) drawings the cab rows align and the intermediate rows are staggered. The model estimates a 4.96 m interval and opposite 0.43 m shifts on the coach. The R188 uses the R142A intermediate shell for B and C cars.
- Scaled R143 and R160 elevations suggest shorter intervals on cab cars (4.29 m) than on coaches (4.49 m). These estimates are shared across the three R160 configurations.
- The available R179 and R211 photographs constrain the sequence of windows and signs. Longitudinal measurements remain provisional. The R179 cab follows the R160. The R211 cab allows more space around its wider doors. Both families retain a 4.60 m coach interval.

The simulator turns the last cab of each unit through 180°, swapping sides and reversing the offsets. Most eight- and ten-car trains have two equal units. The R188 combines a six-car unit (A–C–B–B–B–A) and a five-car unit (A–B–B–B–A). Direction determines which unit leads. Station edges, moving doors and interior fittings use the corresponding rows.

## Validation

[generate.py](generate.py) writes the dimensions into each cab and coach. [fleet.ts](../../../src/train/fleet.ts) supplies them before the simulator loads the meshes. The train tests check those values against the exported door pivots and leaf edges. The model tests load the geometry and check the roof, floor, outer width, signs and clear passage. The operations tests check platform gaps in both directions.

```sh
node --test tests/train.test.mjs tests/nyc-models.test.mjs tests/operations.test.mjs
```
