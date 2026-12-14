# Union Square above the Lexington Avenue tracks

On the **4 or 6**, look up beside a stair. The passage carries people over the trains, with a second, much higher ceiling visible between crossings. Go upstairs to see both islands at once through the steel grilles.

## Walk the complex

Start a ride at [635](NYC-Station-Atlas.html#station/635) with `?station=635`. Use **6** for the platform, drag to turn and move with **WASD**. Hold **Shift** to walk faster. Take a stair between its railings. The narrower routes around a central handrail are separate. The west side of the gallery links both cross passages beside the yellow and blue historic piers. Follow the black transfer signs. In the full routes, keep walking through the doorway to reach a different line. The transfer action is also available on the marked landings.

| From | Walk to | Connection |
| --- | --- | --- |
| 4 or 6 | North crossing, west end | N or R on Broadway |
| 4 or 6 | South crossing, west end | L on 14 St |
| Broadway | South mezzanine stairs | Lexington Avenue |
| Broadway | Down at the south end | L |
| L | Central pair of stairs | Directional Broadway platforms |
| L | Eastern stairs or the moving ES219 | Lexington Avenue |

### Continuous transfers on the full routes

The two crossings above the curved IRT lead west. At the north crossing follow the turn, then the 15 St passage to Broadway. At the south crossing step into the hall above the eastern end of the L. A pair of stairs turns twice on the way down. ES219 carries passengers up in a single ride. From the middle of the L, two separate staircases reach the two Broadway directions. The doors at the opposite end of the L lead to the University Place control, separate from the Broadway fare hall.

The moving edge plates and both clock sets also work when approaching Lexington Avenue from another service. Select a departure beside the desired boarding edge. Approaching from Broadway or the L keeps both IRT islands on their real simulated curves. The interchange loads the visible platforms as the player approaches. The shorter preview routes retain their compact transfer thresholds. Elevator doors, street flights beyond the controls, and the unpaid sides of gates remain scenery.

| Surface in the full route model | Height above the Broadway train platform |
| --- | --- |
| Northern Broadway controls | +4.627 m |
| Broadway south controls and both IRT crossings | +3.98 m |
| Broadway and Lexington Avenue train platforms | 0 m |
| Lower Broadway turns and Canarsie intermediate landings | −4.367 m |
| Canarsie platform | −8.347 m |

These are model fits. They preserve train clearance, the headroom of the two deep 14 St turns and a shallow change of grade under Union Square West. The [BMT room geometry](../../src/scene/square-broadway.ts) includes the long ramp, molded trim, tile numbers and green tablets. The [Canarsie rooms](../../src/scene/square-canarsie.ts) carry the west gate, the separate lower turns, the eastern stairwell and the orange framing at ES219. The [15 St connection](../../src/scene/square-lexington.ts) uses a tapered turn at the end of each curved crossing. The three course models, including their independent trains and stopping marks, meet in this one walking space.

The station reconstruction and mapped stair clusters below give the relative orientation and turning order. The exact widths of the lobbies, rise of the ramp, east stair switchbacks and counter locations are approximations. The modeled 15 St passage follows a simplified bend. Compare the [Broadway](https://www.openstreetmap.org/way/509025036) and [Canarsie](https://www.openstreetmap.org/way/509025055) footprints with the [eastern turn](https://www.openstreetmap.org/way/509025053) and [lift footprint](https://www.openstreetmap.org/way/509025052). The [architect’s gallery](https://www.lhparch.com/14th-street-union-square-subway), [mezzanine photographs](https://subwaynut.com/ct/union_sqn4/p2.php) and [ES219 installation](https://patch.com/new-york/west-village/new-escalator-opens-union-square-l-train-station-photos) informed the glazed walls, cast column heads, low beams and orange posts.

## Reading the section

Distances below describe the simulator. Its working origin is the center of the downtown island, with longitudinal offsets increasing south. The opposite island is staggered by 96 m. Its platform is 6.2 m across, compared with 8 m downtown. Both follow the track curve, including the gallery slabs, stair treads and wall profiles.

| Element | Working dimensions |
| --- | --- |
| Platform pavement | 1.097 m above rail |
| Deck underside, before projecting beams and fittings | 3.61 m above pavement |
| Upper walkway | 3.98 m above pavement |
| Exposed high ceiling | 6.89 m above pavement |
| Taller chamber | −35 to +96 m, interrupted by both crossings and their arms |
| Cross passages | +11 to +19 m and +57 to +74 m |
| Stair centers downtown | −27, +3, +33, +52 and +66 m |
| Stair centers uptown | +24, +38, +55, +68 and +88 m |

The [gallery plan](../../src/scene/union-gallery-layout.ts) supplies the upper slabs, holes, walking boundaries, guardrails and full-height grilles. [Stair flights](../../src/scene/union-stairs.ts) share the same openings. Each flight has a flat intermediate landing. On the L the simulation carries a stationary passenger up ES219 along its stepped belt, with flat runs at both ends.

[Track walls](../../src/scene/union-gallery-walls.ts) separate the earlier platform footprint from the public space. The model includes narrow red viewing slots, framed recesses, vertical tile, dark grilles and conduit. On the downtown edges the [moving plates](../../src/scene/union-fillers.ts) have individual checker-plate covers, worn stencils and door-aligned moving lips. The grillwork, decorative piers, panels and plate graphics are drawn in code.

Heights, framing sections, colors, lettering, artwork interpretations, access spacing and chamber limits are estimates. In particular, the narrow north downtown flight follows the reconstruction. The gallery arms and old side-platform rooms simplify the historic plan. The upper wall positions and fare halls are fitted to the simulated track curvature. The plates and escalator have illustrative speeds and dimensions.

## Evidence

- The [May 2024 station reconstruction](https://commons.wikimedia.org/wiki/File:14_St-Union_Square_(NYC_subway_station_map).png) by Where as a Rose I will Wake, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), informed the circulation and stair groupings. Cross-checked against the [downtown](https://www.openstreetmap.org/way/509025007) and [uptown](https://www.openstreetmap.org/way/509025013) platforms and associated stair clusters, © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The [City Planning record](https://www.nyc.gov/assets/planning/download/pdf/about/cpc/850001.pdf#page=4) describes the 15 St passage.
- Compare the [overtrack view](https://commons.wikimedia.org/wiki/File:14_St_Union_Sq_IRT_3D_2_vc.jpg), [stair and sign](https://commons.wikimedia.org/wiki/File:14_St_Union_Sq_IRT_staircase_vc.jpg), [layers of grilles](https://commons.wikimedia.org/wiki/File:14_St_Union_Sq_IRT_levels_vc.jpg) and [exposed cable runs on the curve](https://commons.wikimedia.org/wiki/File:14_St_Union_Sq_IRT_curvature_2_vc.jpg) with the simulated changes in headroom.
- [Lee Harris Pomeroy Architects](https://www.lhparch.com/14th-street-union-square-subway), [MTA Arts & Design](https://www.mta.info/agency/arts-design/collection/framing-union-square), [Mary Miss](https://marymiss.com/projects/14th-street-union-square-subway-station/) and [Village Preservation](https://villagepreservation.org/2024/01/31/framing-union-square-by-mary-miss-where-public-art-meets-preservation/) document the red framing, earlier station fragments and six eagle panels. The model groups six freestanding piers along the west link.
- Platform-level studies include the [folding grilles](https://commons.wikimedia.org/wiki/File:NYCS_IRT_LexAve_14St.jpg), [track wall](https://commons.wikimedia.org/wiki/File:Operation_Track_Sweep_%2829364495050%29.jpg), [north end](https://commons.wikimedia.org/wiki/File:IRT_North_end_Union_Sq_plat_jeh.jpg) and [moving-edge video](https://commons.wikimedia.org/wiki/File:14_Street_moving_platforms_video_vc.ogg). The L escalator follows the [MTA installation photographs](https://www.flickr.com/photos/mtaphotos/50332108261) and [ERA Bulletin](https://erausa.org/pdf/bulletin/2020s/2020-11-bulletin.pdf#page=4).

## Checks

Run `node --test tests/union-gallery.test.mjs tests/union-fillers.test.mjs`. The gallery checks raycast the built ceiling at both heights, traverse both islands, test the grille boundaries and check transfer landings in both directions. A manual check at the east end of the L is to step onto ES219, release movement, ride up, then use the transfer prompt at the top.

Run `ATLAS_RAYS=1 node --no-maglev --test tests/nyc-square.test.mjs` for the complete 602 route set. The tests follow the IRT bridge, both 14 St routes, the 15 St passage, every stair and the moving escalator in all six entry directions. They probe headroom in the rendered geometry, check both downtown gap fillers independently on the projected 635 and check the available departures at each platform.
