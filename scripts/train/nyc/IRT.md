# R142, R142A and R188 exteriors

The [NYCT Bombardier R142 sheet](https://images.cf.nycsubway.org/images/cars/sheet-r142.jpg)
and [NYCT Kawasaki R142A sheet](https://images.cf.nycsubway.org/images/cars/sheet-r142a.jpg)
give the car envelopes, side and end elevations, clear openings and roof equipment.
[Antenna Design](https://www.antennadesign.com/work/transit/r142-r142a-subway-car)
documents the design of the two orders. [Kawasaki](https://global.kawasaki.com/en/corp/newsroom/news/detail/?f=20140123_1100)
describes the R188 as a development of the R142A, with new cars and conversions
in the same order. The R188 here represents a new-build car.

The generator uses the dimensions in [DIMENSIONS.md](DIMENSIONS.md). Body
stations below are in metres. Heights start at the floor unless marked above
rail. The cab is at negative Z. A setback measures inward from the coupling
plane. The intermediate and cab faces have different setbacks, with the
straight side sheet ending 0.500 m back at both ends. The cap, gasket and
equipment positions are estimates from photographs. The photos serve as
references only. All surfaces, fasteners and perforations are generated.

## Driving end

| Feature | Bombardier R142 | Kawasaki R142A and R188 |
| --- | ---: | ---: |
| Swing door clear opening, from NYCT sheets | 30 × 75 in | 30½ × 75 in |
| Front of recessed door leaf, setback | 0.198 | 0.221 |
| Bottom of storm door glass | 0.950 | 1.069 |
| Route lens centre | 2.272 | 2.267 |
| Mask setback per metre across each wing | 0.212 | 0.219 |
| Clear driver's pane width | 0.475 | 0.516 |

[7026](https://www.railfanwindow.com/gallery2/picture.php?/1007) shows the
R142's bright brow above the brushed door surround, the seam across its dark
mask and the two wiper spindles. [7626 at Utica Avenue](https://www.nycsubway.org/perl/show?158333)
and the [Woodlawn-bound 4](https://commons.wikimedia.org/wiki/File:Woodlawn_Bound_4.jpg)
show the broader driver's light, the pale lower cheeks and the three
sheathed barriers on the Kawasaki car. The headlamps are lower and farther
apart than the markers. Each pair has a separate outward-facing lens mesh.
The front service and destination inserts stay behind the solid lower panels.
Only the circular route insert is visible through the front mask.

## Exterior displays

The simulator and the first-page proofs use the same lens positions and
character masks from `src/train/ntt-led.ts`. Each red front sign has a
separate route and outline. The [express 7 at Queensboro Plaza](https://commons.wikimedia.org/wiki/File:Queensboro_Plaza_Upper_Level_Platform,_December_2024.jpg)
shows the red diamond. The 2 and 4 retain circles during express service.

* The [2 on car 6727](https://www.flickr.com/photos/115019478%40N06/24134891605),
  [4 showing Eastern Parkway](https://commons.wikimedia.org/wiki/File:R142_Sign.jpg)
  and [R142A close-up](https://commons.wikimedia.org/wiki/File:R142A_5_Side_Destination_Signage.jpg)
  show the separate large numeral and twenty amber backlit character cells.
  The [4 sign animation](https://commons.wikimedia.org/wiki/File:NYCS_4_destination_sign.gif)
  illustrates one sequence of destination and trunk-line pages.
* The R188 pairs a stepped amber 7 with a [green local ring](https://commons.wikimedia.org/wiki/File:MTA_NYC_Subway_R188_Destination_Sign_(2).jpg)
  and [red express diamond](https://commons.wikimedia.org/wiki/File:MTA_NYC_Subway_R188_Destination_Sign.jpg).
  The unlit bank remains visible. The [Main Street page on 7501](https://commons.wikimedia.org/wiki/File:MTA_NYC_Subway_R188_7501_Destination_Sign.jpg)
  alternates with the Flushing service description.
* The same renderer handles two B Division cars. The [R143 L](https://commons.wikimedia.org/wiki/File:R143_L_train_LED_sign.jpg)
  and [Myrtle Av detail](https://commons.wikimedia.org/wiki/File:R143_sidedestdisplay2.jpg)
  show 19 rows in the large route letter and eight in the message.
  Count the lamps on the upright of the [R179 D and the 1 in 145 St](https://commons.wikimedia.org/wiki/File:R179_D_train_side_distinstion_sign_on_April_2021.jpg)
  to see the additional row in both modules. Both cars use amber LEDs.

The font contours, spacing, front matrix dimensions, page sequences and
three-second interval are visual estimates. Long destinations split at word
boundaries where possible. Unrecognised terminals keep their own service
description. The simulator retains native lettering for other scripts.

## Side sheets and end fittings

[7215](https://www.nycsubway.org/perl/show?3506) shows the double-rolled
sash frame, dot pattern on the stripe beside the cab-end doors, number
plate, pilot and small blue mark on a white disc. [6727 at East 180th Street](https://www.flickr.com/photos/115019478%40N06/24134891605)
shows the rows of spot welds and round loudspeaker on a Bombardier side.
The [factory-built 7876](https://www.nycsubway.org/perl/show?158923) omits
the stripe. [Converted 7466](https://www.nycsubway.org/perl/show?160013)
retains it. We use 7466 as a reference for the small crew labels on the
Flushing cars. The door and end sash arrangement follows [WALLS.md](WALLS.md).

The two non-driving ends use 30 × 75 in bi-parting doors with a rubber centre
seal. [6979 at Bowling Green](https://www.nycsubway.org/perl/show?72492)
shows the separate drip edge above the fixed quarter light, the pull below
the light and the guard fitting on the corner post. The
[6303 and 6304 connection](https://www.nycsubway.org/perl/show?3427) shows
the contrasting end digits, three pale spring guards per side and upper
electrical leads. The exact wiring and pin locations are visual fits.

* The two end meshes `guard_eyes_1` and `guard_eyes_2` store `cableEyes`
  as three triples of absolute transverse position, height above floor and
  setback, bottom to top. The fittings mirror across the centreline.
* Upper cable sockets on the blind ends sit at X ±0.487, height 1.540,
  setback 0.232. The sockets, clevises and pins belong to the fixed meshes.
  Spans between adjacent cars are assembled by the simulator.
* Both sides have three amber door pilots. Coach pilots follow the staggered
  doors, including the reversed door row on the left wall.

## Roof

Both sheets specify a stainless roof with two integral 6.5-ton air conditioning
units. The [Corona Yard overhead](https://nyc.urbanize.city/post/mta-get-slim-slice-federal-infrastructure-bill-cars-outpace-mass-transit),
[side view across the yard](https://queenseagle.com/all/2018/10/31/the-l-train-shutdown-date-is-now-official)
and [7240 behind 1954](https://www.flickr.com/photos/95914888%40N07/52192233058/)
show the short checkered gratings, the longer smooth lids, the narrow
centreline openings and the row of supports below each lip. We use the
Kawasaki overhead views for the general equipment arrangement of both orders.
Screen pitches, lid lengths, fasteners and mould lines are approximate.

The two caps share their outer section with the longitudinal roof skin.
The centre sheet runs through shallow formed valleys so that the ribs remain
within the 3.623 m height above rail. [CEILING.md](CEILING.md) covers the
interior liner and changes in height under the equipment bays.

## Verification

Generate into a separate directory, then run the geometry checks on those
same six cars.

```sh
python3 -B scripts/train/nyc/generate.py --out artifacts/irt-check R142 R142A R188
TRAIN_MODELS=artifacts/irt-check node --test --test-name-pattern='R142|R188' tests/nyc-models.test.mjs tests/nyc-ntt-irt.test.mjs
node --test tests/nyc-ntt-led.test.mjs
```
