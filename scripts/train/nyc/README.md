# NYC Subway Sim rolling stock

The 32 self-contained binary glTF files and their manifest live in `public/models/trains/`. The models are original procedural meshes. They are built entirely by the NYC generator, including the PBR textures. Each MTA roundel has a two-colour mesh with perspective lettering and a UV set for a high-resolution runtime decal. The remaining service signs and ad slots accept interchangeable artwork. Each GLB uses eight PBR materials with linear vertex colors. The combined Blender scene keeps a separate blue vinyl material for the R211. The brushed steel and speckled vinyl each have embedded color, roughness/metallic and normal maps. Light the game meshes with an environment map so the metal has a scene to reflect.

## Passenger interiors

Open `artifacts/NYC-Interior-Study.html` in a WebGL 2 browser. The file includes the 16 cab cars and their 16 coaches. **Interior** starts in the aisle. Use the small arrows above or below the view to move between positions. The yellow dot on the floor plan marks the selected fitting. Left and right follow the car's own orientation.

* On an R143, choose **Route board** and cycle through three bays. Try the L, J and Z in the service menu. **Next stop** advances the lamps. Open the doors to hold the current lamp steady. **LED matrix** moves to the other side of the destination box.
* On an R62 or R62A, look at both ends under **Route board**. The R46, R68 and R68A have **System map** in that position in the menu.
* **Window recess** looks along the liner toward the 76.2 mm recessed fixed glass. On the R46, R68 and R68A, **Armrest** moves between the two moulded elbow pockets under each picture window. The moving door leaves carry their own shallower panes.
* With **R211A** and **Cab car** selected, choose **A · 4060 pilot · Yellow rails** in the service menu. The first **Window recess** view faces the blue bench at L7. Switch back to the A to see the service fittings from the same position. The pilot is an optional pair for the interior study.
* **Ads** and **Seats** step through individual bays. The straight-on ad view temporarily hides an obstructing upright. Drag to restore it. **End wall** shows the operator compartment from the passenger side and the coupled end. On an R211T coach, use **Gangway** instead.
* Toggle **Tunnel** to dim the surrounding studio at the same camera exposure. Select another class to compare the warmer SMEE lamps with the cool white NTT lamps. The active screens have their own light.
* Drag to turn and scroll or pinch to zoom. **Reset view** returns the camera to the selected fitting.

For photo sources and model-specific layout decisions, see [SMEE passenger fittings](INTERIOR-SMEE.md), [R142 through R188](INTERIOR-NTT.md) and [R211A, T and S](INTERIOR-R211.md). The [ceiling and lighting notes](CEILING.md) and [display programs](DISPLAYS.md) describe the runtime.

## Inspect the models

For the [R62, R46 and R68 families](SMEE.md), open `artifacts/NYC-SMEE-Study.html`. Try **Nose**, **Rear cab** and **Full train** to inspect the ends and roofline. `artifacts/NYC-SMEE-Curvature.png` compares the earlier and revised profiles. `artifacts/NYC-SMEE-Review.blend` has 43 camera positions. `artifacts/NYC-SMEE-Models.zip` holds ten self-contained models with signs and lettering.

Open `artifacts/NYC-Revised-Comparison.html` for the before and after side views. `artifacts/NYC-Revised-Measurements.json` contains both walls of each updated car. For the original [rolling stock reference](reference/README.md), open `artifacts/NYC-Photo-Comparison.html` or `artifacts/NYC-Rolling-Stock-Reference.pdf`. Page 5 compares door spacing and window counts across the fleet. The browser viewer can overlay the model on the scanned NYCT side elevations. `artifacts/NYC-Door-Window-Comparison.json` records the measured glass and door positions on both walls of each car.

Open `artifacts/NYC-Fleet-Study.html` in a WebGL 2 browser. Select a class and switch between **Cab car** and **Coach**. Use **Left side**, **Right side** and **Open doors** to compare door banks against the plan. **Same scale** keeps the camera distance fixed across the 51, 60 and 75 ft families. Switch between the R188, R179 and R46 for a direct comparison. **Front** and **Nose** show the roof and cab contours. **Doorway** looks at the first pair from the platform. **Vestibule** faces the second opening from inside the car. Toggle **Open doors** in either view. **Interior**, **Seats** and **Route board** place the camera inside. Use **Next stop** to advance the sample trip. The standalone viewer embeds the same 32 models used by the simulator.

Use `artifacts/NYC-Light-Study.html` to inspect the R188 from the track, platform and interior at different times of day. Its sample displays use the 7 service on the existing test alignment.

Extract `NYC-Subway-Previews.zip` and open `NYC-Subway-Gallery.html`. Keep `nyc-renders/`, `nyc-fleet/` and the top-level PNGs beside the HTML file. Start with **Interior close-ups** or select a class to compare its exterior and passenger compartment. Expand the class for the front, profile, cab, aisle and open-door checks from Three.js. Open any image and use the arrow keys to browse or Escape to close. The gallery works offline. Only the reference photo links need an internet connection.

Open `artifacts/NYC-Subway-Review.blend` in Blender 5.3. Press the left or right arrow over the 3D viewport to switch cameras. The first four views for each class are the exterior, aisle, seating and operator desk. Frame 5 looks through the R211T passage. Use F12 for a full Cycles render. The packed review scene includes lighting, track, cameras, fictional ads, door lettering and sample route displays. The paired close-ups at frames 71–102 follow the class order below. The first shows the route board or framed map, and the second shows the window sign from inside the car. These static examples are independent of the active simulation.

| Frame | Car | Interior details to inspect |
| --- | --- | --- |
| 46 | R211T | Yellow folding seats, hinges, accessibility pictograms, priority seating plaque and wheelchair space beside the door |
| 47 | R160 | Movable door notices, window channels, divider rails, overhead map and framed posters |
| 48 | R142 | Service locker, intercom, car number and tip-up seats by the cab partition |
| 69 | R211A | Both leaning ledges and service lockers at the passenger end |
| 70 | R211S | Ledge profile, wear plate, framed map and grab handle beside L8 |
| 103–118 | All 16 classes in index order | Oblique views of the fixed windows, retaining strips and seals |
| 119–121 | R46, R68, R68A | Moulded armrests, the level ledge and the seat beside each pocket |

Use `artifacts/NYC-Subway-Fleet.blend` for a clean assembly, or select individual cab and coach files in `public/models/trains/`. The models retain the physical fixtures, pictograms and UVs for applying custom graphics. The sample textures live separately from the GLBs.

For the common-scale elevations, open `artifacts/NYC-Car-Lengths.png`. To regenerate them, open the packed review in background mode with `--python scripts/train/nyc/blender_scale.py`. It places the three models under one orthographic camera using their actual lengths and a shared leading coupling plane.

## Fleet and photograph index

The classes are ordered by the camera positions in the review scene. Each pair of links opens exterior and passenger-compartment references used to compare proportions, fittings and finishes.

| Frames | Class | Service in brief | Model details | Photos |
| --- | --- | --- | --- | --- |
| 1–5 | R211T | G | Wide passage with folding gaiters, steel jambs, floor plates and grab rails | [Exterior](https://commons.wikimedia.org/wiki/File:R211T_Inaugural_run.jpg) · [Interior](https://commons.wikimedia.org/wiki/File:From_the_G_Train_td_%282026-01-07%29_02a_-_R211T_Gangway.jpg) |
| 6–9 | R211A | A, C, Rockaway Park Shuttle | Diagonal lamps, swept blue front, wide doors, blue benches, yellow priority seats and a blue floor | [Exterior](https://files.mta.info/s3fs-public/2023-02/8-020323r211008.jpg) · [Interior](https://commons.wikimedia.org/wiki/File:R211A_A_Train_Interior_4070.jpg) |
| 10–13 | R211S | Staten Island Railway | R211A geometry and closed coach ends with separate class, signs and filenames | [Exterior](https://commons.wikimedia.org/wiki/File:Staten_Island_Railway_R211S_at_Jefferson_Av_Station.jpg) · [Interior](https://media.timeout.com/images/106055400/image.webp) |
| 14–17 | R160 | E, F, J, Z, M, N, Q, R, W | Refurbished layout with three-way yellow poles, fixed overhead rails and LCD cases | [Exterior](https://commons.wikimedia.org/wiki/File:R160_F_train_at_Bay_Parkway.jpg) · [Interior](https://commons.wikimedia.org/wiki/File:R160_refurbished.jpg) |
| 18–21 | R143 | L, J, Z | Three shared L and J/Z strips, tricolour window matrices, digital coves and printed cards | [Exterior](https://commons.wikimedia.org/wiki/File:R143_L_Train_Entering_Broadway_Junction.jpg) · [Interior](https://commons.wikimedia.org/wiki/File:NYC_Subway_R143_8283_Interior.jpg) |
| 22–25 | R188 | 7 | Arched crown, smooth steel sides, staggered coach doors and inset lamp pockets | [Exterior](https://commons.wikimedia.org/wiki/File:R188_7811-7821_Testing_on_Dyre_Avenue_Line.jpg) · [Interior](https://commons.wikimedia.org/wiki/File:R188_7_Local_Train_Interior_7865.jpg) |
| 26–29 | R142A | 4 | Narrow body, divided cab sash, pale benches and stainless dividers | [Exterior](https://www.nycsubway.org/perl/show?158333) · [Interior](https://commons.wikimedia.org/wiki/File:R142A_5_Train_Interior.jpg) |
| 30–33 | R142 | 2, 5 | Tapered red lamp panels, wider body and letterboard, cantilever benches | [Exterior](https://commons.wikimedia.org/wiki/File:R142_2_train_at_East_180th_Street.jpg) · [Interior](https://commons.wikimedia.org/wiki/File:R142_%285%29_Train_via_7th_Avenue_Line.jpg) |
| 34–37 | R68 | B, D, Franklin Av Shuttle | Projecting brow, deep sill, ribbed lower sides and back-to-back transverse seats | [Exterior](https://commons.wikimedia.org/wiki/File:R68_2866_to_Brighton_Beach_entering_Sheepshead_Bay.jpg) · [Interior](https://commons.wikimedia.org/wiki/File:R68_G_Train_Interior.jpg) |
| 38–41 | R62A | 1, 6, 42 St Shuttle | R62 profile with an indicator ring around the roll sign for the 6 | [Exterior](https://commons.wikimedia.org/wiki/File:R62A_1_train_at_Dyckman.jpg) · [Interior](https://commons.wikimedia.org/wiki/File:R62A_6_Train_Interior.jpg) |
| 42–45 | R62 | 3 | Outboard gates, rubber seals, side roll sign and molded orange, red and yellow buckets | [Exterior](https://commons.wikimedia.org/wiki/File:NYCS_R62_front.jpg) · [Interior](https://commons.wikimedia.org/wiki/File:R62_3_Train_Interior.jpg) |
| 49–52 | R46 | N, Q, W | Flush storm door, horizontal lights, yellow dot-matrix side LCD and woodgrain transverse dividers | [Exterior](https://www.nycsubway.org/perl/show?107095) · [Interior](https://commons.wikimedia.org/wiki/File:Interior_of_R46_New_York_Subway_Train.jpg) |
| 53–56 | R68A | B | Recessed door, vertical lamp pockets, stacked terminal rolls and short rain lips | [Exterior](https://www.nycsubway.org/perl/show?128411) · [Interior](https://commons.wikimedia.org/wiki/File:R68A_G_Train_Interior.jpg) |
| 57–60 | R160A | M | Alstom factory layout, steel stanchions, short end benches and three FIND units | [Exterior](https://commons.wikimedia.org/wiki/File:NYC_Subway_8524_on_the_J.jpg) · [Interior](https://commons.wikimedia.org/wiki/File:R160_Interior.jpg) |
| 61–64 | R160B | F | Kawasaki factory layout, brighter trim and a relocated jumper rack | [Exterior](https://commons.wikimedia.org/wiki/File:NYC_Subway_R160B_8888_on_the_N.jpg) · [Interior](https://commons.wikimedia.org/wiki/File:R160_Interior.jpg) |
| 65–68 | R179 | C | Silver brow, rounded cab sash, split steel grips, three FIND displays and white legends | [Exterior](https://commons.wikimedia.org/wiki/File:R179_C_train_at_Broadway_Junction.jpg) · [Interior](https://commons.wikimedia.org/wiki/File:R179_C_Train_Interior_3218.jpg) |

The R160 selection shows the refurbished interior. R160A and R160B show the factory layouts. The detailed notes cover [seating and handrails](SEATING.md), [displays](DISPLAYS.md), [ceiling equipment](CEILING.md), [walls](WALLS.md), [R62, R46 and R68 families](SMEE.md) and [R143, R160 and R179 profiles](BDIVISION.md).

See [DIMENSIONS.md](DIMENSIONS.md) for measurements, sources, pitch and door-centre approximations. Where the written styling and the photographed cars differ, the exterior uses the photographed window layout, lamp arrangement, route location and livery. This includes a single main side window between doorways, a cab-end blue and gold sweep on the R211 and a window-mounted route sign on the R62, R62A, R68 and R211. Related models share components. Small fittings, consoles, equipment cabinets and underbody components are approximations. No serial-number-specific rebuild is implied.

## Couplings on curves

Open `artifacts/NYC-Coupling-Study.html` to compare the R160, R160A, R160B,
R211A and R211S. It opens on two R211A coaches. Drag **Car angle** through
±12° or choose **Straight** to return to zero. Look below the end steps to
see the two coupler heads pivot together. The black straps follow the lower
two cables on each side. **Cab car** shows the facing cabs between units,
or the passenger end of the lead car on the five-car R211S. Choose
**Cab car** and **Front** to switch between **Lead cab** and **Rear cab**.

Rebuild the offline viewer and the two optional 12° inspection views from
the repository root. The R211S has only the coach view on a curve.

```sh
node scripts/fleet-study/build.mjs --couplings
TRAIN_PREVIEW_VIEWS=curve,curve-cabs node scripts/train/preview.mjs artifacts/nyc-fleet R211A R160
```

## R160 car study

Open `artifacts/NYC-R160-Study.html` locally. **Nose** shows the moulded
cab face, **Bonnet** looks down over the roof seam and storm-door step,
and **Route LED** looks across the curved lens on either outer cab.
**Side LED** follows the destination and service pages, and
**Coupled ends** shows the inner cab pair. Select **Coach** to inspect
the non-driving joint. Adjust **Car angle** to see the joint on a bend.
Choose **HVAC** to look along the aisle at the recessed message panel,
return grille and fixed grab rails. The R160, R160A and R160B examples
run E, M and F services respectively.

Rebuild the six GLBs and the self-contained study from the project root.

```sh
python3 scripts/train/nyc/generate.py R160 R160A R160B
node scripts/fleet-study/build.mjs --r160
```

For an editable straight-track assembly open `artifacts/NYC-R160-Curved.blend`.
The first four frames show the cab, roof return, facing cabs and joined
coaches. The same views start at frame 12 for R160A and 23 for R160B.
Frame 34 shows the R160B coach ceiling at Bay Pkwy. Frame 35 shows
the route bullet flush with the black fascia.
The display artwork and guard cables are static in Blender.

The packed `artifacts/NYC-R160-Studio.blend` uses static display artwork.
Frames 1–8 cover the R160, 9–16 the R160A and 17–24 the R160B. Each set
shows the cab, front elevation, bonnet, side display, lamps, coach end,
profile and high-angle view in that order.

## R211 reference views

Open `artifacts/NYC-R211-Study.html` for all six R211 models. Build it with
`node scripts/fleet-study/build.mjs --r211` from the repository root.
Select **Bonnet** to see the cab hardware. Choose **Coach** and then
**Coupled ends** to inspect the six cables between R211A or R211S coaches.
Move **Car angle** to see the inside and outside cables respond to a bend.
Switch to the R211A cab in the same view for the two inward-facing cabs.
Each single-car GLB contains the mounting points. The simulator creates
the cables when two cars are coupled. Select **HVAC** to see the flush
aisle display, service panels and return grille. See [CEILING.md](CEILING.md) for the end
treatments. The preview command also produces this view as `hvac`.

Run `node scripts/train/nyc/reference/r211_pair.mjs` to export
`artifacts/NYC-R211A-Coupled.glb` and `artifacts/NYC-R211S-Coupled.glb`.
Each file contains two coaches on straight track, one open passenger doorway,
six static cables and a **Coupled ends** camera. Use the simulator to see
the cables move through curves and changes of grade.

`artifacts/NYC-R211-Profile.png` overlays the previous and revised R211A
cab meshes at a common scale. To rebuild the comparison, supply a folder
containing the previous `R211A-cab.glb` with
`python3 scripts/train/nyc/reference/r211_profile.py --before /path/to/previous/models`.
The revised file defaults to the current export in `public/models/trains`.

Choose **End perch** in the offline fleet study for an R211A or R211S cab or
coach. The preview command also produces `perch` for the L7/L8 doorway,
`perch-detail` for the locker and `perch-pair` for the view across both ledges.

Open `artifacts/NYC-R211.png` for twelve views of the cab, passenger compartment and both end treatments. The [NoneCG demo gallery](https://www.renderhub.com/nonecg/new-york-city-r211-subway-trains) helped establish the proportions of the molded cab (01, 05, 17), closed ends (04, 12), roof and equipment housings (08, 16, 19, 20), seating and overhead lighting (02, 07, 09), and operator desk (03, 10, 13, 14). The generator builds the shapes and materials locally. The gallery images are visual references only. Details without drawings are estimates.

The in-service photos guide the cab wrap, rounded door openings, glazing and sign placement. The R211A and R211S have closed ends. The R211T keeps an open passage with folding bellows. The center and right cab screens use simulator data. The left screen carries a fixed diagram. The screens and bezels are fitted as a rigid unit after forming the sidewall, so the inward slope leaves the rectangular panels flat.

## Simulator integration

The simulator keeps the service keys, schedules and stops in place when the train changes. The R143 is the default L and an eight-car alternative on J and Z. Both Nassau Street services retain the R179 as their default. For the original R160 interiors choose the R160A on M or the R160B on F and F express. Each retains the refurbished R160 as its default. See `src/nyc-services.ts` for default assignments, `src/rolling-stock.ts` for the model selector, `src/train/fleet.ts` for the car profiles, `src/train/index.ts` for train assembly and `src/train/nyc-signs.ts` for runtime displays. The offline preview loads the GLBs directly.

The runtime loads a single pair per trip via `src/train/stock.ts`. The same geometry and PBR maps serve the lead car, intermediate coaches, reversed rear cab and opposite service. Moving leaves are batched by side and direction of travel. The occupied car retains its complete interior. Other cars switch to reduced indices outside 42 m and restore near detail inside 36 m. `nyc-cab.ts` binds the driver controls and instruments to the player’s leading cab. `nyc-signs.ts` redraws the changing service screens independently of the livery. `tests/nyc-runtime.test.mjs` exercises the full consist, reverse commands, printed graphics, distance transitions and disposal.

Route boards and plaques use the palette in [MTA Brand Colors](https://www.mta.info/document/168976). The letter outlines on the MTA roundel follow [Simple Icons](https://github.com/simple-icons/simple-icons/blob/develop/icons/mta.svg). This simulator is an independent work.

## Rebuild and inspect

Run these from the repository root. The GLB generator uses Python 3.10+ and only the standard library. The tests and preview use the project's Three.js dependency and a recent Node.js release. For the sample lettering and station diagrams, run `python3 scripts/train/nyc/review_signs.py` before the preview. That optional step uses Pillow and macOS Helvetica.

```sh
python3 scripts/train/nyc/generate.py
node --test tests/nyc-models.test.mjs
node scripts/train/preview.mjs artifacts/nyc-fleet R160 R211T
```

Omit the class names to preview all cars. The preview draws temporary signs, a track, studio shading and floor grain for inspection. It loads the exported binaries, slides the left-side leaves and places two coaches one car length apart for the R211T gangway view. The generator also accepts class names and an optional `--out` directory.

The preview reads the project ad sheets from `public/art/` and sample signage from `artifacts/nyc-review-signs/`. Missing sheets leave the affected inserts unprinted. Overhead displays fall back to simple test patterns. The headless reader expects non-interlaced RGB8 or RGBA8 PNGs up to 3072 × 2048 within a 4,194,304 pixel budget.

To include the yellow-rail R211A comparison in the interior study, generate its cab and coach first. The last two commands below create and verify the optional static examples using the same review sheets as the service fleet.

```sh
python3 scripts/train/nyc/generate.py --pilot-4060
python3 scripts/train/nyc/review_signs.py
python3 scripts/train/nyc/lettered.py --pilot-4060
node tests/nyc-lettered.mjs --pilot-4060
```

To rebuild the standalone studies after changing the GLBs or the scene, run the following from a checkout with the project dependencies installed.

```sh
node scripts/fleet-study/build.mjs
node scripts/fleet-study/build.mjs --interiors
node scripts/train/fronts.mjs R143 R160A R160B
node scripts/light-study/build.mjs
node scripts/walkthrough/build.mjs
node --test tests/nyc-{runtime,models,smee-seats,ntt-saloon,ntt-panels,displays,cab-light,planner}.test.mjs
```

After a full set of previews, run `python3 scripts/train/nyc/reference/r211_review.py` and `python3 scripts/train/nyc/reference/doorway_review.py` for the two detail sheets. For the B Division sheets, run `python3 scripts/train/nyc/reference/profile_review.py --before PATH` with the previous preview directory. Run `python3 scripts/train/nyc/gallery.py` to rebuild the local HTML index. It uses the Three.js views when a studio exterior or interior is missing. For the close-up row, save Cycles frames 46–48 as `R211T-accessible.png`, `R160-vestibule.png` and `R142-bulkhead.png` under `artifacts/nyc-renders/` before rebuilding. The index includes each available close-up.

For the optional editable Blender collection on macOS, run the following in a fresh background session. This regenerates `artifacts/NYC-Subway-Fleet.blend` and replaces any edits in that file. Save edits under a different name first.

```sh
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --disable-autoexec --python-exit-code 1 --python scripts/train/nyc/blender_fleet.py
```

Each class has a collection with separate cab and coach subcollections. A parent empty places each car on the rail. Mesh names in the combined scene are prefixed to keep them unique. The original names are in the `glb_node` custom property. Use Material Preview for glass and metals. The GLBs are the drop-in assets.

To regenerate the optional camera review, first build the fleet file, then run these commands on macOS. Only the sample sign creator uses Pillow and the local Helvetica font. The review file packs all images. These commands replace the review file.

```sh
python3 scripts/train/nyc/review_signs.py
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --disable-autoexec artifacts/NYC-Subway-Fleet.blend --python-exit-code 1 --python scripts/train/nyc/blender_review.py
```

## Runtime conventions

- Units are metres. The local origin is at rail level at the body midpoint. Up is +Y, forward is −Z, left is −X. Wheel flanges extend slightly below the running plane. Rotate the trailing cab of each unit by π about Y, including the inward-facing cab at a coupled pair. Use the nominal car length as the center spacing.
- Scene extras contain `code`, `variant`, `length`, `width`, `thresholdWidth`, `height`, `floor`, `doors` and `doorWidth`. Staggered coaches also have `doorCentres.L` and `doorCentres.R`. For all other cars, both walls use `doors`. The non-cab R211T ends meet at exactly half the nominal length on straight track. The GLBs contain the straight bellows. In the simulator, `src/train/gangway.ts` flexes the joints between adjoining cars.
- Each leaf is one named root glTF mesh with several primitives. Three.js imports this as a group. Move the named parent, including the glass. For `door_L1_a` subtract `doorWidth * openFraction / 2` from its closed Z position. Add that distance for `b`. Count doorways from −Z. Swap left and right commands for a reversed car.
- Each R211 door opening has six light segments on each interior jamb, grouped by side in `indicator_inner_L` or `indicator_inner_R`. The exterior and header have no indicator strips. Replace the shared white paint on each of these nodes with a separate material per side and set green while open and red while closing. The static GLBs have no animation logic.
- Replace sign materials at runtime. Sign UVs use top-left texture origin. Set Three.js canvas textures to `flipY = false` and disable vertex colors on the new material. Match numbered copies by prefix, since Three.js strips dots in names. Use `sign_front_route`, `sign_front_destination`, `sign_front_service`, `sign_side_destination`, `sign_car_number`, `display_door` and `strip_map`. Only cabs have front signs. Following the end photographs, the pre-R211 bonnets expose the route bullet alone. The destination and service slots sit behind the opaque end panel. R211s expose a separate front destination display and keep the service slot behind the end panel. Each NTT car has two additional `display_aisle` faces for LED announcements. The R143 has a separate pair of `display_ad` matrices.

### Interior graphics

Each fixed insert type is batched into one mesh per car where present. Assign its own material to that mesh, leaving the shared `paint` material intact on the rest of the train. Use sRGB color textures with `flipY = false`. Read atlas cells from the top left across each row. The UVs already contain each tile offset, a small inset against color bleed and the curvature of the printed racks. Apply the complete sheet without further cropping.

| Target | Columns × rows | Sheet and layout |
| --- | --- | --- |
| `ad_cove` | 2 × 4 | Short, curved paper inserts from `public/art/car-ads.png` |
| `ad_cove_wide` | 1 × 4 | Bowed 46 × 11 inch cards |
| `ad_poster` | 2 × 2 | Square prints from `public/art/posters.png` |
| `ad_screen_wide` | 1 × 4 | 16∶3 digital coves |
| `ad_screen_poster` | 2 × 2 | Square wall LCDs |
| `ad_screen` | 1 × 4 | Refurbished R160 window LCDs |
| `rider_map`, `rider_map_screen` | 1 × 1 | Framed and backlit versions of the simplified system diagram |
| `rider_art`, `rider_art_short` | 1 × 2 | Original illustrated cards for the long frames and shorter R211 frames |
| `rider_guide` | 1 × 1 | Square courtesy poster on the classic cars |
| `rider_notices` | 1 × 4 | Intercom, priority seating, individual car number and emergency brake rows |
| `end_decals` | Variable | UV islands for door warnings, priority labels, brake plaques, car-end numbers and jamb plates |
| `paint` on each door leaf | 1 × 2 | `door_notices.png` with the lower notice in the top row and the upper notice in the bottom row |

The review sheets come from `artifacts/nyc-review-signs/`. The three LCD advertising atlases rotate through four tiles at 15 second intervals. Changing the UV offset keeps the image resident. The R143's 160 × 32 red, green and amber lamps use their own 7.5 second clock. Both intervals are simulation choices. The lettered GLBs and Blender examples hold a single frame.

The door lettering occupies four triangles per leaf. Select only the paint triangles with positive U. The remaining paint vertices use UV `(0, 0)` and retain their vertex colors, including the prohibition symbol. Both notices move with the door. See `insert()` in `blender_review.py` for a material assignment example.

## Further references

The example station order and selected transfers follow the [MTA subway line maps](https://www.mta.info/maps/subway-line-maps) and [Staten Island Railway timetable](https://www.mta.info/schedules/subway/staten-island-railway). The fictional ad sheets are project artwork covered by [the art notes](../../../public/licenses/art.md).

The three supplied catalogs provided class and variant references. No add-on meshes, textures or sounds were included.

- [OpenBVE News & Development](https://www.openbvenews.com/downloads/)
- [TheTransitNetwork](https://sites.google.com/view/thetransitnetwork/trains)
- [OpenBVE Train and Route Downloads](https://sites.google.com/view/openbvetraindownloads/trains)

Public photographs and design references informed the shapes, finishes and layout.

- [WNYC subway field guide](https://project.wnyc.org/subway-fieldguide/) and [Kawasaki rolling stock](https://answers.khi.co.jp/en/mobility/20220131e-01/)
- [R62A interior](https://commons.wikimedia.org/wiki/File:R62A_interior.jpg), [R68 interior](https://commons.wikimedia.org/wiki/File:R68_G_Train_Interior.jpg) and [R68 cab](https://commons.wikimedia.org/wiki/File:R68_unused_full_cab.jpg)
- [Antenna Design R142 and R142A](https://www.antennadesign.com/work/transit/r142-r142a-subway-car) and [R142A interior](https://commons.wikimedia.org/wiki/File:R142A_5_Train_Interior.jpg)
- [R160 panel](https://erausa.org/img/photos/2015/06-13/22.jpg) and [R160 passenger display](https://commons.wikimedia.org/wiki/File:R160_FIND.jpg)
- [Antenna Design R211](https://www.antennadesign.com/work/transit/r211-subway-car) and [R211A interior](https://commons.wikimedia.org/wiki/File:R211A_A_Train_Interior_4070.jpg)
- [Truck and body dimensions](https://web.wpi.edu/Images/CMS/FPE/DHS_Rail_Vehicle_Fire_FINAL.pdf#page=17) and [third-rail equipment photographs](https://www.railway-technical.com/infrastructure/electric-traction-power.html)

- Front views of [R62A](https://www.mta.info/article/subway-service-changes-january-24-27-2025), [R68](https://www.nycsubway.org/perl/show?159738), [R142](https://www.railfanwindow.com/gallery2/picture.php?/1007), [R142A](https://www.nycsubway.org/perl/show?57822), [R188](https://www.nycsubway.org/perl/show?158923), [R143](https://www.railworks.com/projects/canarsie-line), [R160](https://commons.wikimedia.org/wiki/File:MTA_NYC_Subway_F_train_arriving_at_Avenue_P.JPG) and [R211](https://www.nyctransitforums.com/topic/57219-r211a-general-discussion/)
- [R143 cab](https://www.nycsubway.org/perl/show?3639), [R142 controls](https://www.nyctransitforums.com/topic/54404-train-specification-documents-for-the-r142-r142a-and-plans-for-r211/) and [R211T gangway](https://www.mta.info/press-release/icymi-governor-hochul-launches-first-open-gangway-train-service-and-announces-1000)
- Seating comparisons for [R62A](https://commons.wikimedia.org/wiki/File:R62A_1_Train_Interior.jpg), [R68](https://commons.wikimedia.org/wiki/File:R68_D_train_interior.jpg), [R188](https://commons.wikimedia.org/wiki/File:R188_7_train_interior.jpg), [R143](https://commons.wikimedia.org/wiki/File:R143_Interior.jpg), [refurbished R160](https://commons.wikimedia.org/wiki/File:R160_refurbished.jpg) and [Staten Island cars](https://www.timeout.com/newyork/news/staten-island-is-officially-getting-new-subway-cars-for-the-first-time-in-half-a-century-101923)
