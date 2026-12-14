# R62, R46 and R68 families

The simulator uses a cab and an intermediate car for each of five series.
All distances below describe the models. The underframe, sign boxes and
small fittings represent selected service configurations. Individual cars
have changed over time.

## Inspect the results

Open `artifacts/NYC-SMEE-Study.html` in a WebGL 2 browser. **Nose** gives
a platform view of the front. **Bonnet** looks down on the leading edge of
the roof. Switch between **Lead cab**, **Rear cab** and **Full train** to
see white headlights, red markers and the profile along the consist. Use
**Coupled ends** and the curve control to see the guards and trucks move.
In **Operator**, move the controller and watch the instruments. The study
uses ten short cars or eight long cars. The simulator follows each line's
own formation.

`artifacts/NYC-SMEE-Curvature.png` compares the two profile revisions from
matching camera positions. The earlier column shows the first pass on
these models. The revised column shows the meshes used in the game.

| Blender frames | Series | Cab / coach | Example service | Saloon seats, cab / coach |
| --- | --- | --- | --- | --- |
| 1–5 | R62 | 1551 / 1552 | 3 to Harlem–148 St | 38 / 44 |
| 6–10 | R62A | 1961 / 1962 | 6 to Pelham Bay Park | 38 / 44 |
| 11–15 | R46 | 5482 / 5483 | N to Coney Island | 70 / 76 |
| 16–20 | R68 | 2704 / 2705 | D to Coney Island | 70 / 72 |
| 21–25 | R68A | 5001 / 5002 | B to Brighton Beach | 70 / 72 |

In `artifacts/NYC-SMEE-Review.blend` each group of five frames covers
exterior, front, aisle, seats and desk. Use the arrow keys to switch cameras.
`artifacts/NYC-SMEE-Models.zip` contains individual GLBs with the sample
lettering and textures embedded. The game uses separate GLBs in
`public/models/trains/` so the service, car number and controls can change.

## Measured layout and fitted profiles

Use the [NYCT car sheets](https://www.nycsubway.org/wiki/Contents) and
[project reference](reference/README.md) for the elevations and floor plans.
[Dimensions](DIMENSIONS.md) lists the opening positions and assumptions
about unreadable intervals. The origin is at rail height halfway along
the car. Local +Y points up and −Z points towards the front.

| Drawings | Pitch | Body / steps | Floor / crown above rail | Truck centres | Doors on each side |
| --- | ---: | ---: | ---: | ---: | --- |
| [R62](https://images.cf.nycsubway.org/images/cars/sheet-r62.jpg), [R62A](https://images.cf.nycsubway.org/images/cars/sheet-r62a.jpg) | 15.6464 m | 2.621 / 2.704 m | 1.111 / 3.623 m | 10.9728 m | 3 × 1.270 by 1.8923 m |
| [R46](https://images.cf.nycsubway.org/images/cars/sheet-r46.jpg) | 22.860 m | 2.972 / 3.048 m | 1.156 / 3.696 m | 16.4592 m | 4 × 1.270 by 1.905 m |
| [R68](https://images.cf.nycsubway.org/images/cars/sheet-r68.jpg), [R68A](https://images.cf.nycsubway.org/images/cars/sheet-r68a.jpg) | 22.860 m | 2.972 / 3.048 m | 1.156 / 3.696 m | 16.4592 m | 4 × 1.270 by 1.905 m |

The curves, lamp positions, reveals, weathering and trim are visual fits.
The two supplied views set the targets for the R62 silhouette and the
three-quarter view of the R68 cab. The models contain original geometry
and procedural surface finishes. Reference photos are excluded from the assets.

### R62 and R62A

The straight side ends 522 mm below the crown, just above the door headers.
The previous profile began 370 mm below it. `legacy._section` blends the
broad middle of the roof into a steep shoulder. The curved vent frames,
roof ribs, tapered liner and both rounded end castings follow that section.
The joint sits 300 mm from each end of the side sheet. Compare the
[head-on view](https://commons.wikimedia.org/wiki/File:NYCS_R62_front.jpg),
[1409 and 1408](https://www.nycsubway.org/perl/show?161494),
[R62A end](https://www.nycsubway.org/perl/show?114455) and
[side number plate](https://www.nycsubway.org/perl/show?59673).

`r62.py` places the recessed storm door between the two raked windows.
The lamp centres sit 687 mm either side of the centreline, with the white
light 356 mm and red marker 789 mm above the floor. The short cars retain
the route blind, folding gates and corner equipment at intermediate ends.
The orange and green yard strips represent the selected 3 and 6 examples.

### R46

Compare [the storm door](https://www.nycsubway.org/perl/show?107095),
[the smooth roof](https://www.nycsubway.org/perl/show?161092),
[the offset door row](https://www.nycsubway.org/perl/show?133068)
and [WNYC’s close-up](https://project.wnyc.org/subway-fieldguide/img/door_flush.jpg).
The centre leaf sits within 3 mm of the face. The red markers flank the
headlights in individual round cups. Two chains cross the door. The front
has a swept outer panel and short eyebrows. The lower sides have two groups
of flutes. The four door centres are 447.675 mm off a symmetric layout.
The [four-car number sequence](https://www.nycsubway.org/wiki/R-46_%28Pullman-Standard%2C_1974-1975%29)
starts 5482, 5483, 5485, 5484.

### R68 and R68A

Compare the [recessed entrance](https://project.wnyc.org/subway-fieldguide/img/door_recess.jpg),
[car 2866](https://commons.wikimedia.org/wiki/File:R68_2866_to_Brighton_Beach_entering_Sheepshead_Bay.jpg),
[R68 side](https://www.nycsubway.org/perl/show?86190) and
[R68A side](https://www.nycsubway.org/perl/show?159019).
The brow rolls back into the roof. The storm door sits 276 mm behind the
middle of the casting. Three chains cross the opening and three more hang
on the route side. Each marker sits directly above its headlight in a shared
recess. The R68 has a continuous gutter and divided window below the roll.
The R68A has short rain lips and a clear lower pane.

On all three long cars `smees.py` forms the cab against the finished
cross-section. Each metre outboard of the door jamb sets the face back
109 mm on the R46 and 118 mm on the R68 family. Above the waist the face
also leans back 25 and 39 mm per metre respectively. The glazing, signs,
wipers and seams follow these planes. The bowed, three-rib anti-climber
spans 1.20 m on the R46 and 1.25 m on the R68 family. Its centre projects
74 or 92 mm beyond its edges. The model measures 22.770 m over the ribs,
leaving a 90 mm gap on straight track.

## Inside the car and below the floor

- The [R62A general arrangement, section A–A](https://data.ntsb.gov/Docket/Document/docBLOB?FileExtension=pdf&FileName=8.+Car+Class+Spec+R62A-00500_PART+01+OF+02-Rel.pdf&ID=17356201#page=1)
  supplies the two liner heights for both short cars. The
  [familiarization handout](https://data.ntsb.gov/Docket/Document/docBLOB?FileExtension=pdf&FileName=R-62A+FAMILIARIZATION+Conductor+induction+hand+out-Rel.pdf&ID=17890526)
  and [interior view](https://commons.wikimedia.org/wiki/File:Interior_of_R62_Subway.jpg)
  guide the lamp housings, paper maps, aisle posts and banks of eight seats.
- The [R68 specifications](https://data.ntsb.gov/Docket/Document/docBLOB?FileExtension=pdf&FileName=R68+Car+Specificatoins-Rel.pdf&ID=17770008#page=1),
  [seating diagrams](https://lexciestuff.net/Papers/13-1639_Seating_20130308.pdf#page=21),
  [R46 interior](https://commons.wikimedia.org/wiki/File:NYCS_R46_interior.jpg) and
  [D train interior](https://commons.wikimedia.org/wiki/File:From_the_D_train_td_04.jpg)
  guide the moulded seats, woodgrain dividers, open guards and staggered or
  central posts. See [seating](SEATING.md) and [ceilings](CEILING.md).
- The [WNYC field guide](https://project.wnyc.org/subway-fieldguide/) and
  [3 roll](https://project.wnyc.org/subway-fieldguide/img/sign_single.jpg)
  guide the side inserts. The R46 cycles through three yellow LCD pages on
  the sample N. The R62 and R68 families have two printed terminal rolls.
  The wall map is a simplified diagram from the project's station atlas.
  [Display notes](DISPLAYS.md) describe how the trip controls the inserts.
- The [R68 desk](https://commons.wikimedia.org/wiki/File:R68_unused_full_cab.jpg)
  and [R46 cab study](https://onlinepubs.trb.org/Onlinepubs/nctrp/rpt13/13.pdf#page=24)
  guide the controls. The game uses a combined handle on the R46 and
  separate power and brake handles on the other two families. The red speed
  indicator, gauge and handles respond to the simulation. The small auxiliary
  screen provides game information. Its presence is a simulator concession.
- [Overhaul shop photos](https://www.chrispaynephoto.com/mta-overhaul-shops)
  and [a truck close-up](https://erausa.org/img/photos/2017/08-05/16.jpg)
  guide the equalizer bars, axle boxes, suspension, shoe beams and collectors.
  The trucks follow the track independently. Wheel rotation and the movement
  of the end guards, couplers and cables use the car transforms. Equipment
  boxes, valve locations and wear patterns are representative.

## Rebuild and inspect

Run from the repository root with the project's Node dependencies installed.
The mesh generator needs Python 3.10 or later. The offline lettering proofs
also use Pillow, Helvetica on macOS and Node 22.18 or later. The review
scene was tested in Blender 5.3.1. Rendering uses the CPU by default.
Append `--device METAL` on a compatible Mac.

```sh
python3 scripts/train/nyc/generate.py R62 R62A R46 R68 R68A
node scripts/fleet-study/build.mjs --smee
npm test
npm run test:cab
python3 scripts/train/nyc/review_signs.py R62 R62A R46 R68 R68A
python3 scripts/train/nyc/lettered.py
node tests/nyc-lettered.mjs
blender -b --factory-startup --disable-autoexec --python-exit-code 1 --python scripts/train/nyc/blender_review.py -- --smee
blender -b artifacts/NYC-SMEE-Review.blend --python scripts/train/nyc/blender_render.py -- --view nose
blender -b artifacts/NYC-SMEE-Review.blend --python scripts/train/nyc/blender_render.py -- --view review
blender -b artifacts/NYC-SMEE-Review.blend --python scripts/train/nyc/blender_render.py -- --view cards
```

The last three commands write to `artifacts/nyc-smee-nose`,
`artifacts/nyc-smee-review` and `artifacts/nyc-smee-cards`. Inspect the
cards before using them. Use `--out` to stage
a separate set or `--width` and `--samples` for quick lighting checks.
