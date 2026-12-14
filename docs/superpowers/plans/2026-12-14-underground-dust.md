# Underground Dust Layer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make all underground spaces read as dusty: continuous haze, a visible headlight beam, wider lamp halos, lit floating motes, and faint City Hall daylight shafts, scaled by the Graphics setting.

**Architecture:** A pure module (`src/scene/dust.ts`) turns the world's existing underground state into one dust density and a quality tier. The world feeds the density to the existing aerial fog chunk (haze), to the `Film` result shader (halos), to a new half-res beam pass in `Film` (headlight and City Hall shafts), and to a new `DustMotes` points object.

**Tech Stack:** TypeScript, three ^0.187 (WebGL, GLSL ShaderMaterial), node --test, Playwright scripts in `scripts/`.

**Spec:** `docs/superpowers/specs/2026-12-14-underground-dust-design.md`

## Global Constraints

- WebGL only. No new dependencies. No three EffectComposer; extend the hand-rolled `Film` in `src/scene/post.ts`.
- Tiers: `low` = haze only; iOS (any quality) = haze and halos; desktop `auto`/`high` = haze, halos, beam and motes. Desktop `auto` drops beam and motes when `resolution.scale <= .64`, the same threshold AO uses (`minScalePercent` in `adaptive.ts`).
- Outdoors the density must be exactly 0, so outdoor frames stay identical to today.
- Tunnels must stay dark. Haze may tint distance but must never lift the black level by more than 2% at the far plane.
- The repo has uncommitted work from other agents. Stage only this plan's files, by path. Commit only when the user has said to.
- Code style: match the repo (no semicolons, terse names, `/* glsl */` template strings, `mix`/`smoothstep`/`clamp` from `src/lines.ts`).

## Review Focus

1. **Portal crossing at speed.** The density must ramp with `outside` and must not step. Task 1 tests that the value is monotonic over the `outside` range.
2. **The City Hall loop and walk modes.** Here `underground` comes from `loop.room`, not `c.tunnel`. Task 2 verifies a City Hall shot shows haze.
3. **The SDR path.** When `Film.colorSpace==='SDR'` the halo uniform must be a no-op, with no shader compile error outside `#ifdef HDR_GLOW`. Task 3 tests that the SDR shader compiles.
4. **Switching quality at runtime.** Going High→Low mid-tunnel must hide the motes and skip the beam pass the next frame. Task 5 tests that `DustMotes.visible` follows the tier.
5. **Camera far plane.** In tunnels `camera.far` is about 120 m, so beam marching must clamp to the scene depth and never sample past far. Task 4's shader uses `min(eyeDepth, 60.)`.

---

### Task 1: Dust state module

**Files:**
- Create: `src/scene/dust.ts`
- Test: `tests/dust.test.mjs`

**Interfaces:**
- Produces:
  - `export type DustTier={haze:boolean,halo:boolean,beam:boolean,motes:boolean}`
  - `export function dustTier(quality:Preferences['quality'],ios:boolean,scale:number):DustTier`
  - `export function dustDensity(s:{underground:boolean,outside:number,station:number}):number` returns 0..1, where tunnel = 1 and station = `STATION_DUST`.
  - `export const STATION_DUST=.55`
  - `export function hazeCoefficient(density:number):number` gives the `aerialDust` uniform. It is `.002*density`, so at `STATION_DUST` it equals today's station value .0011.
  - `export function haloGain(density:number):number` returns `1+1.6*density`.

- [ ] **Step 1: Write the failing tests** in `tests/dust.test.mjs`:
  - `dustDensity({underground:false,outside:1,station:0})===0`
  - `dustDensity({underground:true,outside:0,station:0})===1`
  - `dustDensity({underground:true,outside:0,station:1})===STATION_DUST`
  - Sample `outside` from 0 to 1 in .05 steps with underground true. The density must be non-increasing and must reach 0 at `outside===1`.
  - `dustTier('low',false,1)` deep-equals `{haze:true,halo:false,beam:false,motes:false}`.
  - `dustTier('high',true,1)` deep-equals `{haze:true,halo:true,beam:false,motes:false}`.
  - `dustTier('high',false,.5).beam===true`.
  - `dustTier('auto',false,.6).beam===false` and `dustTier('auto',false,.8).beam===true`.
  - `haloGain(0)===1`.
  - `hazeCoefficient(1)` equals `.002`.
- [ ] **Step 2:** Run `node --test tests/dust.test.mjs`. Expected: FAIL because the module is not found.
- [ ] **Step 3:** Implement `src/scene/dust.ts`. Density is `(underground ? mix(1,STATION_DUST,station) : 0)*(1-outside)`.
- [ ] **Step 4:** Run `node --test tests/dust.test.mjs`. Expected: PASS.
- [ ] **Step 5:** Commit `src/scene/dust.ts` and `tests/dust.test.mjs` (subject to the Global Constraints).

### Task 2: Continuous underground haze

**Files:**
- Modify: `src/scene/world.ts` (around :935, where `aerial.aerialDust` is set; and near :772-830, where `underground`, `outside` and `station` are known)
- Modify: `src/scene/aerial.ts:78` (dust cap)
- Test: `tests/dust.test.mjs`, plus a new screenshot script `scripts/dust-shots.mjs`

**Interfaces:**
- Consumes: `dustDensity`, `hazeCoefficient`, `dustTier` from Task 1.
- Produces: `World` private fields `dust:number` (the current density) and `dustTier:DustTier`, both updated each frame in `update()` before lighting. Later tasks read them.

- [ ] **Step 1:** Add the failing test `hazeCoefficient grows with density and stays under the station cap`. It asserts `hazeCoefficient(STATION_DUST)` is within ±15% of the legacy `.0011`.
- [ ] **Step 2:** Run it. Expected: PASS (it guards the constant against drift).
- [ ] **Step 3:** In `world.update`:
  - Compute `this.dustTier` from `prefs.quality`, `ios` and `this.resolution.scale`.
  - Compute `this.dust` from `dustDensity({underground,outside,station})`. Use the City Hall `loop.room` result as `underground` when the loop is active.
  - Replace the `aerialDust` line with `aerial.aerialDust.value=hazeCoefficient(this.dust)`.
  - In `aerial.ts`, change the cap from `.3` to `.22+.1*aerialDust/.002`. This lets tunnels go a little thicker while stations keep their current look.
- [ ] **Step 4:** Create `scripts/dust-shots.mjs`, modelled on `scripts/shading-shots.mjs`. It writes PNGs to `tmp/dust/` for four views:
  - cab mid-tunnel
  - platform in an NYC station
  - cab 10 m inside a portal
  - City Hall loop platform

  Run it. Expected: the tunnel shot shows a lighter, dusty tint toward distance where it was pure dark fog before. The black level of the nearest wall corners is unchanged to within 2%.
- [ ] **Step 5:** Run `npm test`. Expected: all pass. Then commit.

### Task 3: Dust-scaled lamp halos

**Files:**
- Modify: `src/scene/post.ts` (the `result` uniforms around :344-348; the shader at :167; a setter next to `set lift` at :323)
- Modify: `src/scene/world.ts` (next to `this.film.lift=outside`, :952)
- Test: `tests/dust.test.mjs`

**Interfaces:**
- Consumes: `haloGain`, `World.dust`, `World.dustTier`.
- Produces: `Film.dust` setter, `set dust(v:number)`, which writes uniform `dustHalo` (float, default 1).

- [ ] **Step 1:** Add the failing test `Film result shader compiles without HDR_GLOW`.
  - Import `Film` with the `mockKit` from `tests/nyc-render-helpers.mjs`.
  - Construct it with a stub renderer that reports SDR.
  - Assert `result.uniforms.dustHalo.value===1`.
  - Assert the fragment shader declares `dustHalo` outside any `#ifdef`.
- [ ] **Step 2:** Run it. Expected: FAIL (no uniform).
- [ ] **Step 3:** Add `uniform float dustHalo;`.
  - At :167, scale the halo term by `dustHalo`.
  - Scale `veil` by `mix(1.,1.4,clamp(dustHalo-1.,0.,1.))`. Wide blur grows a little, the near halo grows more.
  - In `world.update` set `this.film.dust=this.dustTier.halo?haloGain(this.dust):1`.
- [ ] **Step 4:** Run the test and `scripts/dust-shots.mjs`. Expected:
  - The test passes.
  - Station lamps and signals show visibly wider soft halos underground.
  - Outdoor shots are pixel-identical to Task 2's output, with density 0 and gain 1.
- [ ] **Step 5:** Commit.

### Task 4: Headlight beam and City Hall shafts (half-res scattering pass)

**Files:**
- Create: `src/scene/dust-beam.ts`
- Modify: `src/scene/post.ts`:
  - `Film` ctor: allocate the target in `resize`.
  - `render()`: run the pass after AO and before `result`.
  - `result` shader: add the beam texture to `hdr` before exposure.
- Modify: `src/scene/world.ts`: feed the lamp and skylight state each frame.
- Test: `tests/dust.test.mjs`

**Interfaces:**
- Consumes: `World.dust`, `World.dustTier.beam`, the headlight `this.lamp` (SpotLight: position, target, angle .38, penumbra .64, intensity, color), and `CityHallDaylight` (oculus/skylight world position and the sun colour, `world.ts`~783).
- Produces:
  - `export function beamMaterial():T.ShaderMaterial` in `dust-beam.ts`, with these uniforms:
    - `zMap`, `planes`
    - `invProj`, `camToWorld` (mat4)
    - `spotPos`, `spotDir` (vec3, world)
    - `spotCos` (vec2: cos outer, cos inner)
    - `spotColor` (vec3, pre-multiplied by intensity)
    - `shaftPos`, `shaftColor` (vec3)
    - `density` (float)
  - `Film.beam(state:{density:number,spot?:T.SpotLight,shaft?:{pos:T.Vector3,color:T.Color}}|null)`. Passing `null` skips the pass and makes `result` read a 1×1 black texture.

- [ ] **Step 1:** Add the failing test `beamMaterial exposes the uniforms Film writes`. It asserts the uniform keys above exist and `density.value===0`.
- [ ] **Step 2:** Run it. Expected: FAIL.
- [ ] **Step 3:** Implement the shader. It runs at half resolution, into an RGBA16F target where the renderer is HDR and RGBA8 otherwise.
  - Reconstruct the view ray. March 12 steps from the eye to `min(eyeDepth,60.)`, with blue-noise or interleaved-gradient jitter per pixel.
  - At each step, accumulate in-scattering from the spot cone: `smoothstep(cosOuter,cosInner,dot(dir,spotDir))/dist²`, attenuated by `exp(-1.5*density*.025*t)`. Use a Henyey-Greenstein phase with g=.55.
  - If `shaftPos` is set, add a vertical cylinder of radius 3 m under it that fades with distance below the opening.
  - Multiply by `density*.06`.
  - In `result`, add `texture2D(beamTex,tc).rgb` to `hdr` before exposure. Bilinear upsampling is enough.
- [ ] **Step 4:** In `world.update`, call `this.film.beam(this.dustTier.beam&&this.dust>0?{density:this.dust,spot:this.lamp,shaft:cityHallShaft}:null)`. `cityHallShaft` is defined only while the loop room is lit by daylight.
- [ ] **Step 5:** Run the test and `scripts/dust-shots.mjs`. Expected:
  - A soft cone is visible ahead of the cab in the tunnel and fades out within about 50 m.
  - Faint shafts show under the City Hall oculus.
  - There is no beam on the low or iOS tier.
- [ ] **Step 6:** Measure frame time with `scripts/test-world-light.mjs`, or whichever existing perf script fits, on High in a tunnel, before and after. Expected: the beam pass adds at most 1.0 ms at 1080p. Commit.

### Task 5: Floating motes

**Files:**
- Create: `src/scene/dust-motes.ts`
- Modify: `src/scene/world.ts` (construct, add to the scene, update per frame)
- Modify: `src/scene/traffic.ts` (expose the gap to the nearest other train)
- Test: `tests/dust-motes.test.mjs`

**Interfaces:**
- Consumes: `World.dust`, `World.dustTier.motes`, `this.lamp`.
- Produces:
  - `export class DustMotes{readonly points:T.Points; update(dt:number,camera:T.Camera,state:{density:number,enabled:boolean,speed:number,wake:number,spot:T.SpotLight}):void}`. `speed` is in m/s and `wake` is 0..1.
  - `Traffic.passingGap(d:number):number` returns the along-track distance in m from `d` to the nearest other running consist, or `Infinity`.

- [ ] **Step 1: Write the failing tests** in `tests/dust-motes.test.mjs` (use `mockKit`):
  - New `DustMotes` has 1200 points.
  - `update` with `enabled:false` sets `points.visible===false`.
  - With `enabled:true,density:0`, `points.visible===false`.
  - After `update` moves the camera 20 m, every particle position lies inside the 12 m cube centred on the camera. The particles wrap around the camera.
  - `wake:1` raises the mean particle speed above that of `wake:0` after 1 s of updates.
- [ ] **Step 2:** Run `node --test tests/dust-motes.test.mjs`. Expected: FAIL.
- [ ] **Step 3:** Implement `DustMotes`.
  - Use a CPU-integrated drift: slow Brownian motion plus a slight settling, with a wake impulse along the track axis scaled by `wake`.
  - Wrap positions modulo the cube.
  - The point material is an additive `ShaderMaterial` sized 1.5–3 px with `depthWrite:false`.
  - Brightness = spot-cone term (same falloff as Task 4) + a dim ambient `.04*density`. Particles are visible only when lit.
  - Implement `Traffic.passingGap`.
  - In `world.update`, `wake=1-smoothstep(10,45,traffic.passingGap(camd))`.
- [ ] **Step 4:** Run the tests and `scripts/dust-shots.mjs`. Expected:
  - Specks glint inside the headlight cone in the tunnel.
  - There are no specks outdoors.
  - Switching quality to Low hides them on the next frame.
- [ ] **Step 5:** Run `npm test`. Expected: all pass. Commit.

### Task 6: Final check

- [ ] Run `npm test` and `npm run test:browser`. Expected: all pass.
- [ ] Run `scripts/dust-shots.mjs` on each tier (`low`, `high`, iOS emulation) and look over the PNGs against the spec's Goals and Anti-goals:
  - the haze is dark
  - nothing pops at portals
  - the grade still reads orange/teal
