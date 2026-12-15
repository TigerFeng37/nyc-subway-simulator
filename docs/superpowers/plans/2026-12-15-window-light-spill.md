# Train Window Light Spill Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** At night, lit subway car windows cast soft, blurred, model-coloured light patches onto the trackbed, platform edges and tunnel walls beside each nearby car.

**Architecture:** A CPU-side packer (`WindowSpill`) turns up to 16 nearby cars into a small uniform array every frame. One GLSL term, injected at the existing shared patch point `softenShadowBoundary`, evaluates each record as a soft emitter band on both sides of the car and adds diffuse light. It fades by uniform only, never by recompiling.

**Tech Stack:** TypeScript, three.js 0.187 `MeshStandardMaterial.onBeforeCompile`, `node --test`, Playwright shot harness `scripts/shading-shots.mjs`.

**Spec:** `docs/superpowers/specs/2026-12-15-window-light-spill-design.md`

## Global Constraints
- No new shader program variants and no `customProgramCacheKey` change driven by time of day, quality or car count: fade and Low simplification are uniform-gated.
- Train materials (car body, glass, interior) never receive spill.
- Colour per model comes from `src/train/saloon-lighting.json` (`tint`), keyed by the train spec's series (e.g. `R62A`, `R188`, `R211A`).
- Cap 16 cars; cars beyond 150 m from the eye get nothing.
- Outdoors strength follows `smoothstep(.1,.6,sun.windows)`; underground (`outside`=0) strength is always 1.
- Window band ≈ 2.0–3.0 m above the railhead; car door centres from the spec's `doors`.

## Review Focus
1. Daytime outdoors: strength 0 must early-out the shader loop (count 0) — no cost, no faint glow. Test in Task 1 (`count is 0 when strength is 0`).
2. A car crossing the 16-car cap or the 150 m radius must not pop: weight fades over 120–150 m. Test in Task 1 (`weight fades between 120 and 150 m`).
3. Surfaces under or inside a car's footprint (between rails beneath it, its own body) must get no spill from that car. Covered by the shader's `lateral > halfWidth` gate; check in Task 4 shots and the Task 2 test that train materials stay unpatched.
4. Toggling night/day or Low/High must not recompile. Test in Task 2 (`cache key does not depend on spill state`).
5. A reversed (rotated 180°) car must light both sides identically. The emitter is symmetric in `side`; covered by Task 1 (`packs axis from the car's world matrix`) and Task 4 shots.

---

### Task 1: WindowSpill packer

**Files:**
- Create: `src/scene/window-spill.ts`
- Test: `tests/window-spill.test.mjs`

**Interfaces:**
- Produces:
  - `export const WINDOW_SPILL_MAX=16`
  - `export interface SpillCar{matrix:Matrix4;series:string;length:number;width:number;floor:number;doors:readonly number[]}` — `matrix` is the car root's world matrix (origin at car centre on the railhead, +X/−X along the car as in `makeTrain`; builder confirms the car's long axis from `makeTrain` in `src/train/index.ts` and documents it in the file header).
  - `export function spillTint(series:string):[number,number,number]` — `tint` from `saloon-lighting.json` scaled by `fill/2.5`; unknown series falls back to `R160`.
  - `export class WindowSpill{readonly uniforms:{windowSpill:{value:Vector4[]};windowSpillCount:{value:number};windowSpillPattern:{value:number}};update(cars:Iterable<SpillCar>,eye:Vector3,strength:number,pattern:boolean):void}`
  - Record layout, 3 × `Vector4` per car (`windowSpill` length `3*WINDOW_SPILL_MAX`):
    - `[3i]   = (centre.x, centre.y + floor + 1.375, centre.z, length/2)` — band centre height 1.375 m above the car floor
    - `[3i+1] = (axis.x, axis.z, width/2, doorPitch)`
    - `[3i+2] = (tint.r*w, tint.g*w, tint.b*w, firstDoor)` where `w = strength * (1 - smoothstep(120,150,dist))`
    - `doorPitch` = mean spacing of `doors` (0 if fewer than 2); `firstDoor` = `doors[0]`.

- [ ] **Step 1: Write the failing tests** in `tests/window-spill.test.mjs`:
  - `count is 0 when strength is 0` — two cars at 10 m, `update(..., 0, true)` → `windowSpillCount.value===0`.
  - `keeps the 16 nearest cars` — 20 cars at 5, 10, …, 100 m → count 16; the record for the car at 100 m is absent (no record centre.x === 100).
  - `weight fades between 120 and 150 m` — car at 100 m has `w===strength`; at 135 m `0<w<strength`; at 160 m it is not packed.
  - `packs axis from the car's world matrix` — car rotated π about Y: axis `(x,z)` is `(-1,0)` (or `(1,0)` — assert `Math.abs(axis.x)===1`, `axis.z≈0`).
  - `tint follows the model` — `spillTint('R62A')[2] < spillTint('R188')[2]` (warm vs cool), and the R62A value equals `[1,.781,.54]` × `1.56/2.5`.
  - `door pattern fields` — doors `[-7.87,-2.32,3.22,8.76]` → `doorPitch≈5.543`, `firstDoor===-7.87`.
- [ ] **Step 2: Run** `node --test tests/window-spill.test.mjs` — expected FAIL (module not found).
- [ ] **Step 3: Implement** `src/scene/window-spill.ts` per the Interfaces block. Sort by distance from `eye` to car centre; skip cars beyond 150 m; reuse preallocated `Vector4`s (no per-frame allocation); `windowSpillPattern.value = pattern?1:0`.
- [ ] **Step 4: Run** `node --test tests/window-spill.test.mjs` — expected PASS; `npx tsc --noEmit` exits 0.
- [ ] **Step 5: Commit** `git add src/scene/window-spill.ts tests/window-spill.test.mjs && git commit -m "Pack nearby cars into a window light spill table"`

### Task 2: GLSL spill term at the shared patch point

**Files:**
- Modify: `src/scene/window-spill.ts` (add the GLSL strings)
- Modify: `src/scene/sun-shadow.ts` (`softenShadowBoundary`)
- Test: `tests/window-spill.test.mjs`

**Interfaces:**
- Consumes: `WindowSpill.uniforms`, `WINDOW_SPILL_MAX` (Task 1).
- Produces:
  - `export const windowSpillShader:string` (uniform declarations + `vec3 windowSpillLight(vec3 p,vec3 n)`), `export const windowSpillResponse:string` (the line added before `#include <lights_fragment_end>`: `reflectedLight.directDiffuse+=material.diffuseContribution*windowSpillLight(worldPoint,worldFace);`).
  - `StructureLight` gains `readonly spill:WindowSpill` (constructed in `src/scene/structure-light.ts`), so `softenShadowBoundary` reaches it through its existing `light` argument.

- [ ] **Step 1: Write the failing tests** (same file, using `ShaderLib.standard` like `tests/nyc-gangway.test.mjs`):
  - `world materials receive the spill term` — `softenShadowBoundary(new MeshStandardMaterial({name:'sleeper'}), stubLight)` then `onBeforeCompile(source)`: fragment shader contains `windowSpillLight(`, and `source.uniforms.windowSpill` is the same object as `stubLight.spill.uniforms.windowSpill`. `stubLight` is a real `StructureLight` if constructible headless, else a minimal object exposing `uniforms`, `fixtures.uniforms`, `lamps.uniforms`, `spill`.
  - `cache key does not depend on spill state` — key before and after `spill.update(cars,eye,1,false)` and `update([],eye,0,true)` are equal.
  - `materials without a structure light are not patched` — `softenShadowBoundary(m)` (no light) → no `windowSpillLight`.
- [ ] **Step 2: Run** `node --test tests/window-spill.test.mjs` — expected FAIL on the three new tests.
- [ ] **Step 3: Implement `windowSpillLight`.** Loop `for(int i=0;i<WINDOW_SPILL_MAX;i++){if(i>=windowSpillCount)break;…}`. Per record:
  ```
  d   = p - centre;  along = dot(d.xz, axis);  side = dot(d.xz, vec2(-axis.y, axis.x));
  out = abs(side) - halfWidth;                      // distance outward from the car side
  if(out <= 0.) continue;                           // under/inside the car: nothing
  dy  = d.y;                                        // receiver height relative to band centre
  r2  = out*out + dy*dy;
  blur= .45 + .55*out;                              // patches widen and soften with distance
  box = smoothstep(-halfLen-blur, -halfLen+blur, along) * (1. - smoothstep(halfLen-blur, halfLen+blur, along));
  door= pitch>0. ? 1. - .85*windowSpillPattern*doorNotch(along-firstDoor, pitch, blur) : 1.;
  perp= vec3(-axis.y, 0., axis.x);                 // car's side direction in world space
  L   = normalize(-sign(side)*perp*out - vec3(0., dy, 0.));   // receiver → band
  cosR= max(0., dot(n, L));                         // receiver faces the band
  cosE= out*inversesqrt(r2);                        // band emits outward from the car side
  E  += tint * box * door * cosR * cosE * 1.6 / (1. + r2);
  ```
  `doorNotch(x,pitch,blur)` = `1. - smoothstep(.55, .55+blur, abs(x - pitch*round(x/pitch)))` (1 at a door centre, 0 in the window run); clamp so it only applies between the first and last door. The constant 1.6 is a starting point for Task 4 tuning.
  In `softenShadowBoundary`'s `lit()` branch, when `light` is present: `Object.assign(shader.uniforms, light.spill.uniforms)`, prepend `windowSpillShader`, and add `windowSpillResponse` before `#include <lights_fragment_end>` (compose with the existing `fixtureResponse` replace; do not add anything to `customProgramCacheKey` other than a constant `-wspill` suffix when `light` is present).
  Confirm train materials do not reach this branch with a `light` (`src/scene/train-finish.ts`); if any do, exclude them by name and add that case to the test.
- [ ] **Step 4: Run** `npm test` (all `tests/*.test.mjs`) — expected PASS; `npx tsc --noEmit` exits 0.
- [ ] **Step 5: Commit** `git commit -am "Light trackbed and platforms with train window spill"` (plus the test file).

### Task 3: Feed cars from the world each frame

**Files:**
- Modify: `src/scene/world.ts` (per-frame update next to `kit.fixtures(...)` / `structureLight.fixtures.update(...)` ≈ line 900)

**Interfaces:**
- Consumes: `WindowSpill.update`, `SpillCar` (Task 1); `structureLight.spill` (Task 2).

- [ ] **Step 1: Implement** a reusable `SpillCar[]` buffer filled each frame from the player's train `cars` and every train from `AdjacentTraffic.eachTrain` (and the other live-train traffic modules that build trains with `makeTrain`: `nyc-secondary.ts`, `hub-traffic.ts`, `nyc-coney-traffic.ts`). Use `car.matrixWorld`, `train.stock.spec.series`, `train.length`, `train.width`, `train.floor`, `train.doors`. Call `structureLight.spill.update(buffer, camera.position, mix(1, smoothstep(.1,.6,sun.windows), outside), prefs.quality!=='low')`.
- [ ] **Step 2: Verify** `npx tsc --noEmit` exits 0 and `npm test` passes.
- [ ] **Step 3: Verify in the harness:** `node scripts/shading-shots.mjs --out <scratch>/spill --only exterior-elevated-night` produces an image with visible lit patches on the ties/platform edge beside the 7 train, and `--only exterior-elevated-day` shows no change versus `main` (compare meters and eyeball).
- [ ] **Step 4: Commit** `git commit -am "Feed nearby trains into the window spill"`

### Task 4: Tune and verify across models and settings

**Files:**
- Modify: `src/scene/window-spill.ts` (constants only), `scripts/shading-shots.mjs` (add `exterior-underground` for the 6 at Grand Central)

- [ ] **Step 1:** Capture night elevated (7, R188), underground exterior (6, R62A), and day elevated shots. Tune the 1.6 gain and blur so: ties/platform edge within ~3 m of the car read clearly; nothing clips to white under the post-fix night exposure (`__film.meter()` exposure ≈ 0.7); patches show door breaks on High and a soft continuous band on Low (`--` set prefs quality `low`).
- [ ] **Step 2:** Confirm colour difference: R62A patches visibly warmer than R188.
- [ ] **Step 3:** Check frame cost: in the dev server on High, elevated night, compare frame ms with `windowSpillCount` forced to 0 vs live (via `__film`/console); report the delta.
- [ ] **Step 4:** `npm test`, `npx tsc --noEmit` pass. Commit `git commit -am "Tune window spill and add an underground shot"`.
