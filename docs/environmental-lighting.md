# Environmental lighting

Try the **7** along Roosevelt Avenue in daylight. Look down between the rails at the repeated shadows of the ties, then across the rooftops at the windows and parapets. On the **Q** over the Manhattan Bridge, compare the track under the upper deck with the walkway exposed to the sun. At dusk, watch the light fall on the brickwork, crosswalks and steel columns below the **7**.

## Direct sunlight

The moving shadow map covers 68 m across outdoors. It follows the view and includes nearby trains and passengers. A second, 320 m wide projection records solid structures from the direction of the sun. Only scenery batches are eligible. Vehicles in motion, passengers, transparent glass and cutout artwork stay out of the cache.

The receiver interpolates between the two visibility estimates near the sides and depth limits of the small map. Multiplying them would darken the same shadow twice. The wider projection fades between 78 and 126 m from the eye. At this distance, building façades can return to the surveyed skyline, and district pavement uses the shadow of each building footprint. The district texture stores this mask in its alpha channel by day. At night the same channel stores streetlamp falloff.

This follows the [cascade blending approach](https://learn.microsoft.com/en-us/windows/win32/dxtecharts/cascaded-shadow-maps#blend-between-cascades) with a fixed world-space cache for the second projection. Snapping the projection in the light's coordinate system keeps texels aligned as the train moves.

Shadow edges use [percentage-closer soft shadows](https://developer.download.nvidia.com/shaderlibrary/docs/shadow_PCSS.pdf) ([soft-shadows.ts](../src/scene/soft-shadows.ts)). The shadow maps keep raw depth, with no hardware comparison. A blocker search (9 taps, 5 on auto) finds the average distance to the occluder, and the penumbra is that distance times the size of the light. A Vogel disc of that radius then gives the lit fraction: 8 bilinear-weighted comparisons in a fixed orientation while the radius is under 3 texels, which keeps close sun patches smooth, otherwise 16 nearest taps with per-pixel noise (auto halves both). The disc never shrinks below 1.3 texels. The sun is 0.0093 wide (0.53°) and grows by up to 75% towards the horizon to stand in for haze. The tunnel light is a 0.16-wide stand-in for overhead strips. The cab spot lamp is a 0.4 m source with a perspective penumbra of size × (d<sub>receiver</sub> − d<sub>blocker</sub>) / d<sub>blocker</sub>. A light opts in with `userData.sourceSize` (angular tangent for directional lights, metres for spots), which `softLight` publishes through the shared `softDirectional` and `softSpot` uniforms. A receiver-plane depth slope offsets every tap, so large filters do not self-shadow. The noisy wide-penumbra pattern uses screen-space gradient noise. A hash of the map texel looked blocky from half a metre away. Inside a train car in sunlight, [near-sun.ts](../src/scene/near-sun.ts) adds a 6 m map around the eye (1024², or 512² on auto, so about 6 mm texels) holding only that car's opaque casters, with millimetre biases. Fittings a few centimetres proud of a wall, such as the cab light panel, then throw contact shadows that the 3 cm texels of the view map lose. It is snapped in the car's own frame, so nothing crawls as the train moves, and fades into the view map over the outer 15% of the box. The wide cached projection uses the same filter, so the seam between the two maps stays invisible.

## Skylight and surface detail

Screen-space ambient occlusion handles small contacts such as a column meeting the platform. To estimate broader shelter, [StructureLight](../src/scene/structure-light.ts) renders the highest solid surface into a top-down depth texture. A filter samples the horizon in eight directions at three distances and stores 16 height levels, spaced 2 m apart. The street and the platform can therefore receive different amounts of sky at the same horizontal coordinates.

This adapts the [overhead height technique in *Rendering the World of Far Cry 4*](https://media.gdcvault.com/gdc2015/presentations/McAuley_Stephen_Rendering_the_World.pdf#page=25). A single height per location cannot describe the open sides of every bridge. The inner samples have less influence to preserve light under narrow overhangs. The result attenuates indirect diffuse and roughness-dependent indirect specular light separately, following [Filament's occlusion model](https://google.github.io/filament/main/filament.html#lighting/occlusion). It leaves headlamps, local light sources and emissive signs independent.

The [façade shader](../src/scene/nyc-glazing.ts) checks the eye and sun rays against window recesses. It estimates lit interiors with [interior mapping](https://www.proun-game.com/Oogst3D/CODING/InteriorMapping/InteriorMapping.pdf). The [material shaders](../src/scene/surface-finish.ts) round the shading normals along the edges of instanced boxes, similar to [bevel shading](https://docs.blender.org/manual/en/latest/render/shader_nodes/input/bevel.html). The effect tapers as the edge becomes smaller than a pixel. Recess depths and the 7 mm and 12 mm maximum bevel radii are visual estimates. Silhouettes and collision geometry stay unchanged.

## After dark

The [street shaders](../src/scene/street-lamps.ts) sample the same district light pattern on asphalt, crosswalk paint, paving, column bases and lower walls. Building façades carry their surveyed coordinates. The other surfaces recover those coordinates and street height from nearby points along the surveyed road, so the pools of light stay fixed on curves as the train passes. This is an estimate of reflected light. It fades up the wall and cuts out at 6.5 m to keep street lighting off the track.

Where [individual fixtures](../src/scene/street-lighting.ts) provide direct lighting, the road materials reduce the mapped contribution. The district mask uses the existing pavement texture and adds no render pass. Small contact shadows below the piers share the existing soft shadow material. At Jackson Heights and Court Square the street strips end at the boundary of the station's custom pavement, so rebuilding a longer or shorter section preserves the same lights.

## Controls and cost

| Setting | Wider sunlight map | Outdoor skylight field |
| --- | --- | --- |
| High | 2048 × 2048 | Enabled with ambient occlusion |
| Auto | 1280 × 1280 | Follows the ambient occlusion setting and adaptive resolution |
| Low | Off | Off |

Low keeps the district shadow mask. The separate screen-space contact effect can still be forced on. Darkness and enclosed tunnels skip the outdoor captures. The renderer reuses the projections until the eye moves about 26 m or changes height by more than 4 m. Turning the camera alone does not trigger a capture. Moving the sun only refreshes the directional projection.

The [street map](../src/map-blocks.ts) uses the [cartographic convention of northwest illumination](https://doc.esri.com/en/arcgis-online/latest/analyze/hillshade-function.html) so the same building remains readable at every simulation time. At close zoom it shades edges and casts short shadows according to four building-height bands. It [batches canvas paths](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas) per visible cell and draws labels and transit lines separately. The overview keeps its lighter treatment.

## Verification

Run from the project root with the project dependencies and a Chromium browser installed.

```sh
node --test tests/structure-light.test.mjs tests/nyc-map-shading.test.mjs tests/street-corners.test.mjs
node scripts/test-world-light.mjs
node scripts/test-glazing.mjs
node scripts/test-structure-shading.mjs
node scripts/test-ao.mjs
```

The WebGL tests read pixels from the real material shaders. When updating Three.js, check the directional shadow call in `ShaderChunk.lights_fragment_begin` against the injection in [sun-shadow.ts](../src/scene/sun-shadow.ts). A changed shader chunk can compile successfully while silently dropping the outer shadow.
