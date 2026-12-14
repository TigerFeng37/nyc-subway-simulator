# New Technology Trains

The fleet includes R142, R142A, R188, R143, refurbished R160, R160A, R160B, R179, R211A, R211T and R211S cars. Each has a driving cab and an intermediate coach. Representative units show the features of a particular build or refurbishment. Curved profiles, small fittings, printed artwork and equipment locations are estimates from drawings and photographs. The models are for simulation.

- [IRT cars](IRT.md) covers the three narrow bodies.
- [B Division](BDIVISION.md) covers the wider cars and equipment layouts.
- [Sidewalls](WALLS.md), [seating](SEATING.md), [ceiling](CEILING.md) and [displays](DISPLAYS.md) describe the interior and sign references.

## Review

Open the offline NTT study in a browser with WebGL 2. Choose the class at top right. For R211A select the service below the car number. Use Side LED for the repeating exterior message or Displays for the screen over the doors. Open doors to switch to the station page. Choose a car beneath the screen to move the position marker. The F to Avenue X and Q to 96 St begin at their respective Kings Hwy stops. The examples in the viewer do not change the simulator timetable.

## Rebuild from the project root

Use the Python dependencies in the train generator guide and Node 22.18 or newer. The static export uses macOS fonts. The simulator uses the unlettered files in public/models/trains and supplies the running information at runtime.

```sh
python3 scripts/train/nyc/generate.py R142 R142A R188 R143 R160 R160A R160B R179 R211A R211T R211S
node scripts/fleet-study/build.mjs --ntt
python3 scripts/train/nyc/review_signs.py R142 R142A R188 R143 R160 R160A R160B R179 R211A R211T R211S
python3 scripts/train/nyc/lettered.py --ntt
node tests/nyc-lettered.mjs --ntt
```
