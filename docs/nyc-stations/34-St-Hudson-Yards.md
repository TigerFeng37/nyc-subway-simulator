# 34 St–Hudson Yards

The local and express 7 share a column-free island under Eleventh Avenue. Walk up any of eight staircases to a full-length arched mezzanine, or call EL600 at the center. Three eastbound passages lead toward Hudson Boulevard.

| Passage | Lower to upper mezzanine | Upper mezzanine to street |
| --- | --- | --- |
| 34 St, northern tunnel | ES621–624 | Four escalators and two stairs |
| 34 St, southern tunnel | EL601 and EL602, plus the up escalator ES625 | Same fare hall, including the wide gate and EL603 |
| 35 St | ES633–636 | Three escalators and one stair |

The elevators open on approach. Step through the doors, stand inside, then walk out through the opposite doors at the next landing. The two inclined cars stay level as they climb on separate guideways. One starts upstairs and the other downstairs. The escalator motors carry the player in their posted directions. Fare gates and the street landings are included so players can walk the full vertical route. The surrounding park and other streets are outside the walkable area.

## Measurements and references

The [November 2026 MTA amenities inventory](https://data.ny.gov/d/6yjv-fk7g) lists 26 turnstiles, four OMNY vending machines and two accessible entry and exit pairs. The split between the two upper halls is estimated, with 15 ordinary lanes near 34 Street and 11 near 35 Street.

- The [MTA opening fact sheet, pp. 2–3](https://assets1.cbsnewsstatic.com/i/cbslocal/wp-content/uploads/sites/14578484/2015/09/no-7-extension-fact-sheet.pdf#page=2) gives the 585 by 36 ft platform, 50 ft wide lower hall, 125 ft depth, 16 ft rise from the platform to the lower hall, and 172 ft inclined cab travel. The high-rise equipment inventory gives 81 ft 8 in of rise. The model derives horizontal car travel from those two lengths and fits the street rises to the remaining height.
- [Dattner Architects](https://www.dattner.com/projects/view/hudson-yards-station/) shows the [station layout](https://www.dattner.com/wp-content/uploads/2020/05/7Line_Axon-1200x800.jpg), platform lighting, paired stair rails, louvered coves, vaulted corridors, ticket booth, canopy framing and transverse section. The [engineering study, pp. 3–5](https://siny.org/wp-content/uploads/2017/06/7_Line_Station_at_34th_Street_Hudson_Yards.pdf#page=4) describes the five-foot structural rhythm, three-panel sets and elevator trusses.
- The [September 2025 elevator lobby](https://commons.wikimedia.org/wiki/File%3ATop_of_incline_elevators_at_34th_Street_Hudson_Yards_station%2C_September_2025.jpg) and the architecture photographs show the glazed cars and the separate escalator beside them. The [35 St entrance account](https://www.6sqft.com/the-second-entrance-at-34th-street-hudson-yards-7-station-is-finally-open/) covers the later low-rise and high-rise escalators. The [station atlas](NYC-Station-Atlas.json) supplies equipment IDs, directions and entrance coordinates for complex 471.
- The three original radial patterns evoke the colored glass and circular motifs in Xenobia Bailey’s [Funktional Vibrations](https://news.artnet.com/art-world/new-york-newest-subway-xenobia-bailey-334475), set in an oval dome and the two entrance ceilings. They are procedural illustrations. No reference images are shipped.
- [Andrew Lynch’s NYC track map](https://www.vanshnookenraggen.com/_index/docs/NYC_full_trackmap.pdf) shows two tracks, scissors on both sides of the island and storage extending south. The [Federal Railroad Administration, p. 6](https://railroads.dot.gov/sites/fra.dot.gov/files/2021-05/05B%20Transportation%20Services_2021-05-27.pdf#page=6) describes the tails under Eleventh Avenue to West 25 St. Their limit is modeled about seven short blocks beyond the southern switches, outside the rendered passenger-station area.

Stair spacing, tunnel and hall profiles, equipment order within the banks, upper fare arrays, service rooms, glazing, screen graphics, surface surroundings and switch distances are estimates. Elevator timing uses the simulator's accelerated travel. The station represents regular service. Passenger routes remain usable independently of temporary equipment outages.

## Checks

Run `ATLAS_RAYS=1 node --test tests/hub-lift.test.mjs tests/nyc-hudson-yard.test.mjs tests/nyc-terminal.test.mjs`. Both routes in both directions check the 33 car door locations, published island dimensions, departures, rail heads through both scissors, power breaks, storage limits, head clearance, all 16 escalators, 24 stair lanes, street stair flights and four elevator round trips.
