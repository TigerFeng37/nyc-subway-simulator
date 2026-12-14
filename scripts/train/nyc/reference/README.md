# Rolling stock reference

Open `artifacts/NYC-Revised-Comparison.html` in a browser. It starts on the R160A coach so you can compare its end panels, destination sign and three passenger windows with car 9185. Switch between **After revision** and **Before revision** to change the model, notes, markers and measurements together. The photos tab uses the revised geometry throughout. The source `NYC-Photo-Comparison.html`, PDF and JSON are snapshots. The original edition documents the cars before the side layouts changed. Its embedded model views stay unchanged when the GLBs are rebuilt.

- **Doors and windows** compares the existing cab or coach with the NYCT drawing. Overlay superimposes the two side views at the same displayed length. The slider changes model opacity. Markers flag door seams, window centers and the window carrying the destination.
- **Both sides of the model** aligns the two walls in the same direction as the side elevation. The diagram shows the clear door openings, fixed glass spans and centers of the side signs. Expand the measurements for both sides to read the coordinates. The stagger on R142, R142A and R188 coaches is a model estimate. The drawing shows a single wall.
- **Photos and interiors** pairs a photograph with a model view. You can change either selection. The photo index includes the original author and license. Select any drawing twice to inspect it at native resolution.
- **NYC-Rolling-Stock-Reference.pdf** has a clickable index on page 2, an overhead plan on page 4 and a fleet comparison on page 5. The class entries start on page 9. The R160 photographs on page 57 precede the nine unabridged NYCT sheets on pages 58–66.
- **NYC-Door-Window-Comparison.json** records both walls of each exported GLB, including the original file hash. Use this snapshot to locate changes after a model rebuild.

## How the measurements work

The PDF and viewer use the NYC review scene for the model elevations. The measurement script reads the GLBs directly and checks each door center against the two leaf pivots. It extracts the fixed glass from side-wall triangles and locates the destination panel from its anchor. In the JSON, the wall intervals and door coordinates run along local Z in meters. Negative Z points toward the front of an unrotated cab car. Left and right refer to the view looking along negative Z.

Car pitch measures the distance between cars’ centers. Door spacing measures the interval between neighboring door seams on one wall. The report preserves each exported center and computes intervals before rounding. The decimal places describe the model. Estimates from scanned drawings and photographs have lower precision.

- R62 and R62A use the printed 15 ft 9 in interval. R46 uses 18 ft 2¼ in and an offset from the centerline marked on the B car sheet.
- R68 and R68A use the printed 18 ft 2¼ in outer interval. Repeating that interval around the car center is a modeling assumption. The resulting end margins differ from the No. 1 end dimension.
- R142 and R142A use estimated door centers with opposite offsets on the two coach walls. R143 and the three R160 configurations use separate cab and coach rows estimated from the A and B elevations. The comparison shows spacing for each role separately.
- R179 and the R211 family have provisional door positions. Widths and counts come from the linked specifications. The photographs help identify the window sequence and the position of the sign within a bay.

The display uses the original orientation of the scan. Horizontal marker positions run from zero at the left edge to one at the right. This aligns side views for comparison. It does not compensate for paper skew, differently drawn car ends or inconsistent vertical scale. Compare interval lengths against printed dimensions first.

The original sheets are available through the [nycsubway.org index](https://www.nycsubway.org/wiki/Contents). The R62, R62A, R68 and R68A have one side elevation apiece. Both simulator variants use that elevation. The R188 uses the R142A as a visual proxy. The R179 and R211 comparisons use photographs and separately linked door specifications. Missing values are left unverified. A car end seen in a photograph may belong to a different car role than the model under review.

Keep the original `NYC-Door-Window-Comparison.json` next to the original HTML. The builder checks the illustrated wall against that snapshot before using its opposite wall for the earlier model. If neither input includes both walls, the earlier edition omits the diagram. New exports carry both walls in the HTML.

The Blender import records each model’s SHA-256 on its parent object. The side view renderer carries this hash into each PNG. Revised verification checks the embedded side views against the PNGs and checks their hashes against the current models. Older, unmarked PNGs trigger a warning. To restore traceability, rebuild both Blender scenes and render the affected sides again.

## Rebuild from the project root

Use Python 3.10 or newer and Pillow. The PDF requires ReportLab. The browser build requires WebP support. Verification also uses pypdf. Copy any editions you want to retain before running the rebuild commands, which replace their corresponding files in `artifacts/`.

To inspect the current GLBs without replacing a snapshot or loading renders, run the following command.

```sh
PYTHONPATH=scripts/train/nyc/reference python3 -c 'from measurements import comparison; print(comparison("R160A")["cars"]["coach"]["door_spacing"])'
```

If the photo cache is missing, restore it from a previously generated standalone HTML file with `python3 scripts/train/nyc/reference/verify.py --restore`. Restoration never overwrites a source image. Keep the photo metadata with its corresponding edition of the HTML file.

First [rebuild the GLBs, signs, Three.js previews and packed Blender scenes](../README.md#rebuild-and-inspect). Then use these commands to keep the supplied originals and update the comparison. The last step validates the original elevations, new dimensions and embedded images. It does not require the PDF dependencies.

```sh
blender -b artifacts/NYC-Subway-Review.blend --python-exit-code 1 --python scripts/train/nyc/reference/views.py
blender -b artifacts/NYC-Subway-Review.blend --python-exit-code 1 --python scripts/train/nyc/reference/lineup.py
blender -b artifacts/NYC-Subway-Review.blend --python-exit-code 1 --python scripts/train/nyc/reference/elevations.py -- R46 R62 R62A R68 R68A R142 R142A R188 R143 R160 R160A R160B R179 R211A R211T R211S
python3 scripts/train/nyc/reference/measurements.py --revised
python3 scripts/train/nyc/reference/compare.py --baseline artifacts/NYC-Photo-Comparison.html
python3 scripts/train/nyc/reference/verify.py --revised
```

### Replace the original edition

After regenerating the GLBs, [refresh the signs, Three.js previews and packed Blender scenes](../README.md#rebuild-and-inspect). Re-render the matching studio views, fleet lineup and common-scale side views. These are separate image inputs. The comparison scripts reuse the supplied images and draw position markers from the current GLBs. In particular, omitting the class names from `elevations.py` fills only missing images. Pass all changed classes explicitly to replace prior views.

```sh
blender -b artifacts/NYC-Subway-Review.blend --python-exit-code 1 --python scripts/train/nyc/reference/elevations.py -- R46 R62 R62A R68 R68A R142 R142A R188 R143 R160 R160A R160B R179 R211A R211T R211S
python3 scripts/train/nyc/reference/measurements.py
python3 scripts/train/nyc/reference/guide.py
python3 scripts/train/nyc/reference/compare.py
python3 scripts/train/nyc/reference/verify.py
```

Review the editorial notes in `catalog.py` and `layouts.py` after geometry changes. Verification checks source images, internal PDF destinations, reference links, exported hashes, measured coordinates and offline images. Visual observations still need a fresh comparison with the underlying photographs.
