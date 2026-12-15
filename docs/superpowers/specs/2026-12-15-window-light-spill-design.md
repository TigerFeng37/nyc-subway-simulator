# Train window light spill — design

## Intent
At night, light from lit subway car windows should spill out of the train onto the
trackbed (ballast, ties, rails), nearby platform edges and, underground, tunnel walls —
the classic el-train-at-night look of glowing patches riding along beside the cars.

## Goals
- Soft, rounded/blurred window patches (user: need not be square; blur is fine) that move
  with each car, brightest right beside the car and fading and widening with distance.
- Colour matches each train model's interior lighting (warm R46-era, cool white R160/R211,
  etc.), taken from the existing per-model saloon lighting profiles.
- Every car within ~150 m casts spill: the player's train and passing trains on adjacent
  tracks (my call; user did not restrict it).
- Outdoors it fades in from dusk to full at night; in tunnels and underground stations it is
  always on.
- Dark breaks at door bays and between cars so it reads as windows, not a glowing strip.

## Non-goals / anti-goals
- No shadows of the spill (occlusion by columns etc.) in this pass.
- Stabled yard stock with baked night glow is out of scope.
- Must not add a shader program variant or trigger recompiles when it fades in/out — first-draw
  pipeline creation stalls 0.4–13 s on Metal. Gate by uniform only.
- Must not visibly cost frame rate on High; Low may simplify.

## Constraints
- All lit world materials pass through one patch point (`softenShadowBoundary` in
  `src/scene/sun-shadow.ts`); ballast, tie and rail materials are currently excluded from the
  local-fixture term and must receive the new term.
- Train materials must not receive their own spill.
- Night signal: `sun.windows` (0 day → 1 night), `outside`/`exterior` in `src/scene/world.ts`.
- Window band ≈ 2.0–3.0 m above railhead; car lengths 15.6 m / 22.86 m; door centres in
  `src/train/dimensions.json`; interior colours in `src/train/saloon-lighting.json`.

## Approaches
1. **Analytic per-car spill term in the shared shader patch (picked).** A small fixed-size
   uniform array (one record per nearby car: position, axis, length, half-width, colour,
   strength, door layout encoded compactly). In the fragment shader each record evaluates a
   soft "window band" emitter: distance to the car's side plane, a smooth along-car falloff
   modulated by a periodic window/door pattern with heavy blur, and cosine/inverse-square-ish
   falloff to the receiver. Cheap, no textures, no recompiles, updated every frame.
2. Register cars as line sources in the existing street-light table. Reuses code, but the
   table is packed per scenery cell and would need per-frame repacking, is outdoor-only, and
   gives one soft strip per car with no window breaks.
3. Projected window-texture "light cookies" per car. Crispest shapes, but needs new samplers
   (program variants), projection matrices per car and more fill cost — overkill now that
   blurred shapes are acceptable.

## Decided
- Approach 1; blurred patches; per-model colour; all nearby cars; dusk fade outdoors,
  always on underground.

## Left to the builder
- Exact falloff curves, record count cap (aim ≤ 16 cars), how door positions are encoded,
  Low-quality simplification (e.g. drop the window pattern to a single soft band), tuning
  brightness against the night exposure fix so ties read but don't blow out.
