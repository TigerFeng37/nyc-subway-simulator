# NYC Subway Sim

Choose a station on the New York map, then ride, drive or get out on the platform. The model covers all 472 New York City Subway stations and 21 Staten Island Railway stations. The 30 selectable service patterns include branches, peak expresses and the three shuttles. The project is independent of the MTA.

- [Citywide coverage and survey methods](docs/nyc-stations/Citywide.md)
- [Environmental lighting, building materials and street map shading](docs/environmental-lighting.md)
- [Queensboro Plaza](docs/nyc-stations/Queensboro-Plaza.md) and the [Union Square gallery](docs/nyc-stations/Union-Gallery.md)
- [Station signage and wayfinding](docs/nyc-stations/Platform-Signage.md)
- [Passengers and boarding](docs/nyc-stations/Commuters.md)
- [Fleet, model references and rebuild instructions](scripts/train/nyc/README.md)
- [Measured dimensions and approximations](scripts/train/nyc/DIMENSIONS.md)
- **Settings → Train announcements** controls speech on equipped New York cars. Try the 6 from Union Square with an R62A for chimes only, then an R142 for the automated PA. Listen for the difference in motor pitch as you leave, or ride through Old City Hall for the wheel squeal. See [train sounds and previews](scripts/audio/README.md).
- **Settings → Outdoor lighting** selects the current New York time, dawn, solar noon, dusk or night. The chosen starting light advances with simulation time. Try the A across Jamaica Bay for open views of the sky and water.
- On the **7** between 82 St–Jackson Heights and 74 St–Broadway, look down from **Exterior** for Roosevelt Avenue street signs, hydrants and parking rules. Streetlights come on at dusk. Traffic signals and pedestrian indicators follow simulation time. One-way arrows follow city street data. Mapped signals and stops take priority, with estimates for missing controls, signal timing and parking rules.
- **Settings → Ambient occlusion** adds soft contact shadows under seats, at column bases and around cab controls. **Auto** skips it on Low and at the lowest adaptive resolution. **On** and **Off** override this independently of graphics quality.
- The cab, HUD, speed limits and target speeds use mph. The simulation and track data keep their original units.

## Reflections and photo mode

Choose **Settings → Graphics → High** to see the R211’s polished front and brushed sides reflect the station together. Try **Exterior** at 34 St–Penn Station, then **Interior** as the doors close. On HDR-capable devices, screen-space reflections pick up visible passengers and moving doors. Reflections outside the frame use the car, station and sky maps. **Auto** scales back the extra passes as resolution drops. **Low** keeps the directional metal finish and the [baked interior lighting](scripts/train/nyc/CEILING.md#passenger-lighting).

In **Cab** or **Front** view, look along a straight stretch of tunnel. The polished running rails catch light well beyond the point where the ties and walls fade into darkness. This works at every graphics setting.

For a still, frame a view, press **P** and choose **Photo mode**. The train, passengers and camera stay put while the renderer accumulates 24 lighting passes. **Save PNG** saves the displayed image without the HUD. **Refine** doubles the pass count up to 192. **Back** or **Esc** returns to the paused trip.

Photo mode keeps the game’s textured first view and traces up to three further bounces through nearby geometry. Distant scenery uses the environment map. Devices without floating-point render targets can save a standard still.

## Fleet study

Use `artifacts/NYC-Revised-Comparison.html` to check cab and coach elevations against the original exports, NYCT car sheets and photos. Select **R188 → Coach** to see the staggered door rows under **Both sides of the model**, then switch to **Cab car** to see the openings align. The [measurement notes](scripts/train/nyc/DIMENSIONS.md) identify printed dimensions and estimates.

Open `artifacts/NYC-Fleet-Study.html` in a WebGL 2 browser to inspect 32 cab and coach models across 16 configurations. Choose **Same scale** and switch from the R188 to the R179 and R46 to compare the 51, 60 and 75 ft families. **Nose**, **Seats** and **Route board** show the cab folds, passenger fittings and service information. Rebuild with `node scripts/fleet-study/build.mjs`.

For a closer look, open `artifacts/NYC-Interior-Study.html`. Try **Armrest** on the R46, **Window recess** on the R211A and **LED matrix** on the R143. Switch on **Tunnel** to compare the interior lighting. The [interior guide](scripts/train/nyc/README.md#passenger-interiors) covers the service programs, camera positions and optional yellow-rail 4060 comparison. Rebuild with `node scripts/fleet-study/build.mjs --interiors`.

The train selector offers compatible alternatives on a number of routes. Car length, door spacing, boarding positions and the number of cars follow the selected consist.

In the offline simulator, select the amber model name below the station while stopped. Try the J or Z at Myrtle Av to switch between the R179 and R143 from the interior view. A route with only one model shows its name in white.

## R211T walkthrough

On a G ride, select **Interior** and stand to walk through all five cars. The car number follows you across each gangway. The other models have closed ends, so use the car arrows to change cars.

For a stationary tour, open `artifacts/NYC-R211T-Walkthrough.html` in a WebGL 2 browser. You start in car 3 facing car 2. Hold **W** to walk forward or **S** to back up. Drag to look around, use **1–5** to jump to a car, and try **Curve** to see how the connections flex. Rebuild with `node scripts/walkthrough/build.mjs`.

## Lighting study

Run `node scripts/light-study/build.mjs` after installing dependencies. Open `artifacts/NYC-Light-Study.html` in a WebGL 2 browser. The page embeds the R188 cab and coach, materials and scenery for offline inspection. It uses the simulator renderer with eight fixed viewpoints and sample 7 line names on the test alignment. Drag to look around or scroll to zoom. The time slider covers June 21 in New York. **Play day** runs a full day in about a minute. The train stays in place to make the lighting easy to compare.

[Contributing](CONTRIBUTING.md)

## First ride

1. Search for **Queensboro Plaza**. Choose **7** toward Manhattan and select **Ride**. You start on the lower island. The N and W use the other edge. Take a staircase up for Flushing and Astoria.
2. To drive, use **C** or start with **Drive**. Close the doors with **Space**. When they lock, use **↑** for power, **N** to coast and **↓** to brake.
3. Try **14 St–Union Sq** on the downtown 6. Cross the island to the express edge, walk up to an open door and press **E** to board that car. Get off at the next stop or step back out while the doors are still open. Trains keep moving while you explore. You can wait in real time or skip to the next approach.
4. Search for **Old City Hall** and select **Ride**, or stay aboard a downtown **6** at Brooklyn Bridge and choose **Ride through Old City Hall**. The [loop guide](docs/nyc-stations/Old-City-Hall.md) shows where to see the dome and how to catch the skylight patterns on the moving train.
5. Ride the Manhattan-bound **Q** from DeKalb Av. In Interior or Window, tap the **Myrtle Av** camera button or press **O** to see the moving colors through the slits. The [guide to closed platforms and unfinished lines](docs/nyc-stations/Disused-Infrastructure.md) has more rides, including Worth St on the **6** and Bergen St on the express **F**.

| Control | Action |
| --- | --- |
| **1–6** or **V** | Cab, Interior, Window, Exterior, Front and Platform views |
| **O** by a closed platform or the Steinway loop | Look out from your car when the camera button appears. In Platform, cycle views at Myrtle Av–Broadway, 9 Av or City Hall on Broadway. |
| **O** on the Old City Hall loop | Swap sides in Window or cycle the station cameras in Platform |
| **W A S D** | Walk on the platform or in the passenger area while standing |
| **Shift** | Walk faster on the platform |
| **E** | Board at an open door, get off, request or cancel the next exit, or take a marked transfer |
| **Space** on foot | Skip ahead to the next train at your platform edge |
| **X** | Choose a service to wait for at this edge, or a connecting platform at a stair |
| **Drag** / **wheel** / **R** | Look around, zoom or reset the view |
| **G** / **L** | Map or route profile |
| **P** / **H** | Pause or toggle the HUD |

On a touchscreen, use the walking pad and tap **Board**, **Get off here** or **Wait for next**. Transfers keep the same trip clock, mileage, renderer and loaded train models. New models and scenery stream in as you reach them.

## Run locally

Use Node.js 24, npm and a WebGL 2 browser. The repository includes the map, train geometry, sound bank, textures and fallback service data. No API key is required.

```sh
git clone https://github.com/TigerFeng37/nyc-subway-simulator.git
cd nyc-subway-simulator
npm ci
npm test
npm run build
npm start
```

Open [127.0.0.1:5287](http://127.0.0.1:5287/). For development, run `npm run dev` instead of the build and start commands. Stop one server before starting the other. Both listen on loopback and accept a `PORT` override.

- `npm test` runs offline tests for route geometry, all train types, driving, audio and feed handling.
- `node scripts/test-ao.mjs` checks ambient occlusion in WebGL 2 with a stationary camera, a nearby surface and a distant wall.
- `npm run test:browser` checks station search, boarding, settings, shared trip links, acceleration, driving and exiting. Leave the server running in another terminal. Set `CHROME` to a local Chrome executable or run `npx playwright install chromium` first.

## Play on iPhone

On a Mac with Xcode and the npm dependencies installed, run `npm run ios`. Choose your signing team and iPhone in Xcode, then press **⌘R**. The app bundles the game for offline play. See the [iPhone setup and graphics guide](docs/ios.md) for signing, simulator tests and troubleshooting.

## Cloudflare Pages

Run `npm ci` and `npm run build:pages` with Node.js 24. The upload directory is **`dist/pages`**. It contains the playable site, a bundled Pages Worker for link previews and `/api/health`, and the static asset rules. Run `npm run deploy` to build and publish with Wrangler (`wrangler.jsonc` holds the project settings). See [Cloudflare Pages deployment](docs/cloudflare-pages.md) for local checks and upload options.

## Offline station viewer

Run `node scripts/union-study/build.mjs` to generate `artifacts/NYC-Subway-Simulator.html`. Open it locally in a WebGL 2 browser. **All lines** finds any station. **Approach** shows the last part of a run and **Ride** advances one stop. Press **M** or select **Sound** to hear the train. The viewer uses the same stations and audio as the full simulator. Use the full simulator for manual driving. The [coverage notes](docs/nyc-stations/Citywide.md) include checks and known approximations.

## What the map shows

The map and the 3D courses use a common geographic projection. The service patterns come from a regular MTA schedule snapshot. Train movements, operating times, countdown clocks, passengers and transfer times are simulated. Street exits and equipment records are references for the model. Use current MTA information for travel.

## Contributing

To report a station issue, include the station, line, destination, view and a screenshot or station link. The [research atlas](docs/nyc-stations/NYC-Station-Atlas.html) groups platform layouts and references by station record.

## License

The original code is under the [MIT License](LICENSE). Media, marks and data have [separate terms and credits](ASSETS.md). Adapted map databases are available under [ODbL 1.0](public/data/README.md). See the [geographic sources](public/licenses/data.md) and [audio credits](public/licenses/audio.md).
