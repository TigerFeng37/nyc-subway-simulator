# Authored car models

Optional GLB models that replace the built-in car of a class. List each class in manifest.json; classes without an entry use the cars built in src/train. The prompts used to generate these models are kept with the project's prompt pack (astra-train-models.md).

## File conventions (the loader depends on these)

- **Format:** glTF 2.0 binary (`.glb`), PBR metallic-roughness materials. Textures PNG, JPEG or WebP, no larger than 2048 x 2048. Meshopt compression is allowed (`gltfpack -cc`); Draco and KTX2 are not.
- **Units and axes:** metres. +Y up. The car's front (the cab end) faces -Z, and the car's left side is -X.
- **Origin:** on the track centreline, at the top of the rail, halfway along the car body.
- **Two files per class:**
  - `<CLASS>-cab.glb`: a car with the full-width cab at the -Z end and a plain end (end door, or gangway for R211T) at +Z.
  - `<CLASS>-coach.glb`: a car with no cab, plain ends at both ends.
  - The game turns the cab car around for the rear of the train.
- **Length:** the body, including end details, must fit between z = -L/2 and z = +L/2 (L in the table below). For R211T, model half of the bellows at each gangway end, ending exactly at ±L/2, so two cars placed end to end meet.
- **Exterior and interior in the same file.** The player rides inside, so model the full interior: floor, walls, ceiling, seats, stanchions and grab rails, light fixtures, end walls, over-door display housings and the ad frames. For the cab car, the cab interior can be simple (desk, controller, seat, back wall).
- **Door leaves:**
  - Each sliding leaf is its own mesh, a direct child of the scene root, with its pivot at the leaf centre in the closed position. Include the outer skin, the inner skin and its window.
  - Name each leaf `door_<side><n>_<leaf>`:
    - side: `L` for -X, `R` for +X.
    - n: the doorway number counted from the -Z end, starting at 1.
    - leaf: `a` for the leaf nearer -Z, `b` for the leaf nearer +Z.
    - Example: `door_L1_a`.
  - The game slides each leaf away from the doorway centre by half the door width.
- **Sign meshes:** flat rectangles with UVs covering exactly 0 to 1, named as below and given any plain material. The game replaces the material with its printed sign. Keep these width-to-height ratios:
  - `sign_front_route` 1:1 (route bullet on the cab end)
  - `sign_front_destination` 4:1
  - `sign_front_service` 4:3 (local or express)
  - `sign_side_destination` 4:1 (one per side; on older cars put it behind the glass of the end windows)
  - `sign_car_number` 2.5:1
  - `display_door` 6:1 (one over each doorway, inside)
  - `strip_map` 2:1 (printed or lit route map, inside)
  - Numbered copies are fine, such as `display_door.001`.
- **Glass:** use one material named `glass` with alpha blending, double sided.
- **Budget:**
  - Cab car: at most 120,000 triangles (about 50,000 exterior and 70,000 interior).
  - Coach: at most 100,000 triangles.
  - At most 8 materials per file, and at most 15 MB per file.
- **Leave out:** lights, cameras, animations and skinning.
- **Trucks:** include two trucks with wheels, third-rail contact shoes and no pantograph.

Dimensions the game uses (metres; door centres are measured along Z from the car centre):

| Class | Length L | Width | Roof height | Floor height | Doors per side | Door width | Door centres (z) |
|---|---|---|---|---|---|---|---|
| R62, R62A | 15.56 | 2.621 | 3.624 | 1.13 | 3 | 1.27 | -4.9, 0, 4.9 |
| R68 | 22.77 | 3.048 | 3.682 | 1.13 | 4 | 1.27 | -8.85, -2.95, 2.95, 8.85 |
| R142 | 15.65 | 2.68 | 3.624 | 1.13 | 3 | 1.372 | -4.9, 0, 4.9 |
| R142A, R188 | 15.65 | 2.621 | 3.623 | 1.13 | 3 | 1.372 | -4.9, 0, 4.9 |
| R143, R160 | 18.352 | 2.979 | 3.665 | 1.146 | 4 | 1.27 | -6.9, -2.3, 2.3, 6.9 |
| R211A, R211T, R211S | 18.35 | 3.048 | 3.658 | 1.146 | 4 | 1.473 | -6.9, -2.3, 2.3, 6.9 |

Use these door centres even where photos suggest slightly different spacing; the game's stopping positions and door animation depend on them.

## Delivering

1. Save the files as `public/models/trains/<CLASS>-cab.glb` and `<CLASS>-coach.glb`.
2. Add the class to `public/models/trains/manifest.json`, for example `{"R160": {"cab": "R160-cab.glb", "coach": "R160-coach.glb"}}`.
3. Run the game, or `node scripts/train/preview.mjs out R160`, and check the doors, signs and interior.

