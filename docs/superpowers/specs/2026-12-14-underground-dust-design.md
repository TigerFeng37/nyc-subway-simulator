# Underground dust layer — design

## Intent
Real subway tunnels and stations hold dust in the air, so light behaves differently there: beams become visible, lamps bloom into halos, distance goes murky. Today the sim draws clean air underground (dark fog only; a faint dust tint exists on platforms only). Goal: make every underground space read as dusty, mainly for realism and atmosphere from the cab, without fighting the cinematic Oklab grade.

## Goals
- Continuous dust haze in all underground spaces (tunnels, stations, City Hall loop, terminals); tunnels denser than stations; smooth fade through portals.
- Visible headlight cone (in-scattering) reaching into the tunnel, strength tied to local dust density.
- Wider, softer halos around station lamps, signals and tunnel lamps underground than outdoors.
- Sparse floating motes around the camera, visible only where lit (beam, near lamps); stirred by passing trains.
- Faint daylight shafts under City Hall's skylights/oculus.
- Scales with the Graphics setting: low = tinted haze only; iOS = haze + halos; high = haze + halos + beam + motes.

## Non-goals
- Physically based volumetric lighting (froxels / ray-marched shadowed volumes).
- Dust on surfaces (grime textures already exist).
- Outdoor haze changes.

## Anti-goals
- Washing out the grade or lifting blacks into grey soup; tunnels must stay dark.
- Visible popping at portals or station boundaries.
- Measurable frame-time regressions on iOS / low.

## Constraints (from the codebase)
- WebGL, three ^0.187, hand-rolled post pipeline `Film` (`src/scene/post.ts`): main HalfFloat target with DepthTexture → optional SSR → HDR glare chain + exposure → AO → `result` (exposure/grade/sRGB) → FXAA.
- Existing station dust: `aerialDust` in `src/scene/aerial.ts:78`, driven at `src/scene/world.ts:935-937`.
- Underground signals: `outside`, `station`, `indoor` in `world.update` (~`world.ts:772-830`); City Hall room model `loop.room(camd)`.
- Lights are few (headlight `lamp` SpotLight, `fill`, 4 `dots`, `bounce`); most lamps are emissive meshes — halos must come from screen-space brightness, not light lists.
- Quality gating: `prefs.quality`, `ios`, `resolution.scale` (as AO does, `world.ts:1017`; `src/scene/adaptive.ts`).
- Tests: `node --test`, no WebGL; pure logic must live in a testable module; GPU checks in `scripts/`.

## Approaches considered
1. **Screen-space layered (chosen).** Extend the aerial fog dust to all underground; add an analytic headlight-cone scattering term and a dust-scaled halo in the post `result` stage using depth; a small GPU points cloud for motes. Cheap, fits the existing pipeline, gates cleanly by quality.
2. Ray-marched froxel volumetrics with shadowed lights. Most physically right, far too expensive for iOS and overkill for few real lights.
3. Billboard cones/sprites on each lamp. Cheap but looks fake up close and needs per-lamp authoring across every station.

## Decided
- Approach 1, with the six visible features in Goals and the quality tiers as listed.
- Dust density is a per-frame scalar derived from underground state (tunnel > station; 0 outdoors, portal-smoothed), computed in a pure module.

## Left to the builder
- Exact density/colour constants, halo radius curve, beam cone falloff, mote count and motion model.
- Whether halos reuse the existing glare mip chain (preferred) or a separate pass.
- How train passes are detected for mote stirring.
