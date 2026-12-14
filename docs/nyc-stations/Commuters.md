# Passengers and boarding

Try the **7 toward Manhattan at Queensboro Plaza**. Look along the train with the doors open. The platform agents turn, walk from the waiting area and cross the threshold at an actual car door. Riders who board move with the car. At later stops some walk back out. On the curved downtown 6 at Union Square each crossing corresponds to a moving gap filler.

## Crowd estimates

The source is the [MTA Subway Hourly Ridership dataset](https://data.ny.gov/d/5wq4-mkjj). The collector requests totals by complex, local hour and day of week. It uses the three full weeks starting September 26, October 3 and October 17, 2026. The compiler computes 24 weekday and 24 weekend means for each of the 426 fare-collecting complexes in this network. Missing hours count as zero. The remaining SIR stations share an estimated profile derived from St George.

The renderer follows the simulated New York time. The platform estimate divides some complexes by line group and deck count, accounts for a typical half headway, and adds a transfer allowance. Queensboro Plaza gets a larger allowance because people change divisions across the platform. These are visual estimates. The fare data cannot tell us how many people are waiting for a given train or where each passenger will exit. Peak counts are compressed, especially at low graphics quality. Car seating uses a separate time-of-day profile.

## Layout and motion

- A seeded placement pass reserves space around platform edges, stairs, columns, equipment and the starting camera. Seated riders use the actual bench positions. Each walking lane is checked across its full length.
- Car centres follow their truck chords. The door calculation accounts for car reversal, left/right staggering on the R188, platform side, and the length and number of cars selected by the player. A traveller crosses the sill squarely. When the train changes platform sides they cross the aisle to the corresponding door.
- A close command during movement causes an uncommitted rider to turn back. Those already near the threshold clear it before the leaves move. The visual population cannot control the train. The simulator does not model real crowd capacity, individual travel itineraries or the dispatch consequences of boarding.
- Seated figures appear on the player and neighbouring trains. Only the player's train exchanges riders. The model leaves room for the camera and shortens drawing distances at low quality.
- Sixteen fully clothed adult figures share an atlas and four geometry resolutions. The renderer updates the joint transforms through an instanced texture and blends the current step, eye direction and arm pose. Time is the simulation clock. Different users of the same mesh can have different outfits, accessories and movements.

## Credits and rebuild

Figure data and morphs come from the [MPFB 2.0.18 data directory](https://github.com/makehumancommunity/mpfb2/tree/v2.0.18/src/mpfb/data) under the [asset license](https://github.com/makehumancommunity/mpfb2/blob/master/LICENSE.md). Garments, eyes, shoes, hair and textures use the [MakeHuman system assets](https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html), [shirts01](https://static.makehumancommunity.org/assets/assetpacks/shirts01.html), [pants01](https://static.makehumancommunity.org/assets/assetpacks/pants01.html) and [suits01](https://static.makehumancommunity.org/assets/assetpacks/suits01.html) CC0 packs. Credits include the MakeHuman team, MRT / Margaret Toigo, Data Collection AB, Joel Palmius and Jonas Hauquier. The source asset data use [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). The game includes its own runtime and clothing fit, poses, personal items and animation. The mesh simplifier comes with Three.js.

The generated files are in `public/models/`. To regenerate with NumPy and a browser installed, run from the repository root. The first run downloads and checksums the packs. It caches sources and intermediate meshes under `artifacts/station-work/humans`. The ridership collector caches only the grouped responses.

```sh
python3 scripts/nyc-stations/ridership.py
python3 scripts/nyc-stations/commuters.py
CHROME=chrome node scripts/nyc-stations/commuters.mjs
node --test tests/nyc-commuters.test.mjs
```

The tests check every hourly profile and mesh, sampled foot positions throughout the stride, accessible bays, door crossings, early closes and platform clearance at several station types.
