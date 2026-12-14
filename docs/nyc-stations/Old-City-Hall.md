# Old City Hall on the 6

## Ride the loop

Search the map for **Old City Hall** and select **Ride**. A local server also accepts [the direct loop link](http://127.0.0.1:5287/?line=6&station=640&loop=1). To see the whole approach, start a downtown 6 or 6X at Canal St or farther north. At Brooklyn Bridge–City Hall, choose **Ride through Old City Hall**. You keep the same train, selected car and elapsed time.

Look out the right window for the name tablets and the stair arch. The left window faces three bronze plaques. The train goes around the closed platform with the doors locked, then returns to the uptown side of Brooklyn Bridge. Use **Continue uptown** there to start the northbound run.

| View | What to try |
| --- | --- |
| **Window** (3) | Select **Swap sides** or press **O**. Change cars to watch a second pass from farther back in the train. |
| **Platform** (6) | Open **Views** to select a fixed camera, or press **O** to cycle through all 15. Drag to look around and zoom with the wheel or a pinch. These cameras never open the doors or hold the train. |
| **Mezzanine** and **Glass dome** | Look up through the cast frame at the glass, then zoom in on the fine ribs and the eight lamps around the opening. |
| **Platform skylights** and **Leaded glass detail** | Follow the checkerboard tile ribs across the vault. The second view looks straight up between the tracks and the stair arch. |
| **Skylight shadows** | Select **Settings → Outdoor lighting → Day** for solar noon. Watch the pattern stay on the platform and move across the stainless steel as the cars pass. Try **Night** to compare. |
| **Bronze tablets** | Wait for the last car to clear, then zoom in. Press **H** to hide the controls, or **P** and **Photo mode** for a still. |

## Alignment and scale

Old City Hall closed in 1945. The [New York Transit Museum](https://www.nytransitmuseum.org/old-city-hall/) describes the tight curve and the difficulty of adapting the platform for longer trains. The model uses the [240 ft platform length](https://en.wikipedia.org/wiki/City_Hall_station_%28IRT_Lexington_Avenue_Line%29#Design) measured along the outside edge. That gives 73.152 m of coping and about 70.29 m along the track centre. The [IRT route drawings and history](https://www1.columbia.edu/~brennan/abandoned/cityirt.html) inform the 44.88 m radius and the return below the express pair.

The playable alignment in [nyc-city-hall.ts](../../src/nyc-city-hall.ts) fits circular arcs and tangents to the IRT-ML-LOOP feature in the [MTA track data](https://data.ny.gov/download/dyuj-5if7/application/x-zip-compressed), checked against [OpenStreetMap](https://www.openstreetmap.org/way/821671638). The return ends at the opposite local rail of the existing Brooklyn Bridge station. The ramp, clearances, speed profile and transitions to the simulator's main line are estimates. The route planner treats the loop as an optional ride between visits to Brooklyn Bridge. It adds no scheduled stop or transfer at the disused station.

## Architectural references

* The [Landmarks Preservation Commission's description](https://s-media.nyc.gov/agencies/lpc/lp/1096.pdf#page=6) guided the masonry, stone trim, floor, skylights and stair. The ceiling follows the [photographed sequence of bays](https://travelanguist.com/Reflections.php?MusNo=8.00&Year=2011) and [Framberger's description of the lighting](https://www.nycsubway.org/wiki/Architectural_Designs_for_New_York%27s_First_Subway_%28Framberger%29). The model has three glazed bays and twelve herringbone tile vaults. Each of the twelve chandeliers mounts to tile.
* The [1972 platform detail](https://culturenow.org/site/irt-city-hall-station) guided the three curved fields within each skylight. Each field has a 29 by 19 pane grid, a flower with eight petals, corner diamonds, end roundels and projected metal ribs. The grid bends over the vault and meets the side arches.
* The [overhead photograph of the mezzanine](https://commons.wikimedia.org/wiki/File:Skylight_in_the_abandoned_City_Hall_Station_%2832155%29.jpg) and [views from the stair](https://hyperallergic.com/inside-new-yorks-most-beautiful-subway-station-abandoned-since-1945/) guided the shallow glass crown, bowed cross, rings, scalloped leads, tiled collar and bulb positions. For the model, the clear glass radius is about 0.89 m and the outer tile radius about 1.61 m.
* The [East Side Line photographs](https://www.nycsubway.org/wiki/IRT_East_Side_Line#City_Hall) and the [Chamber of Commerce account](https://www.nycsubway.org/wiki/Chapter_22%3A_Appreciation_of_the_Chamber) informed the bronze crests, portraits, lettering and frames. The [opening account](https://www.nycsubway.org/wiki/Chapter_17%3A_Opening_the_Subway) gives additional historical context.

The station is a reconstruction. The relief patterns, lettering, proportions, deposits on the glass and surviving finishes were drawn from reference material. Small features and the closed entrance beyond the stair are approximate. No station photographs are embedded in the scene.

## Light and rendering

The two rooms are enclosed. Neutral lights above the glazing reuse the existing light pool. The solar clock changes the diffuse glow and controls the strength and direction of a projected daylight pattern. [The daylight shader](../../src/scene/city-hall-daylight.ts) follows the curved vault and samples the same pane and lead textures used overhead. The projected bars soften with distance. Each car's current pose controls how much light reaches the platform edge. The R62A and R142 bodies supply the position and width of each side and door window. These openings limit the patches that reach the seats and interior floor. At night the direct pattern fades away and the warm fixtures remain on. This approximates transmission through a light well without fetching an outdoor scene for the loop.

Regular service builds the two connecting tunnels. The detailed chamber and stair load on entry to the loop. Visibility tests hide the rooms behind bends and crop repeated geometry to the camera for the main display. The full meshes remain available for reflection and photo passes.

## Checks

Run `node --test tests/nyc-city-hall.test.mjs tests/nyc-terminal.test.mjs` for the ride, alignment, vehicle clearance, glazing, fixture positions and resource cleanup. With a local server on port 5287, run `npm run test:city-hall` to exercise the mobile search, the continuation from Canal St, the view selector, photo mode and both return choices. Set `PORT` for another port and `CITY_HALL_SHOTS` to save screenshots.
