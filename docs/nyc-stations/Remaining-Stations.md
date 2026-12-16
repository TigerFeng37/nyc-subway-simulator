# Remaining station interiors

**15 December 2026 · Local build** · [Station inventory](Station-Inventory.csv) · [Game gallery](../../artifacts/Station-Walks/index.html) · [Cab and track guide](Track-Map.md)

All 472 subway stations are playable. **157 still rely on shared platform access for the main walk.** Some already have distinctive tile, track layouts, views or terminal buildings. This list asks where a dedicated walk between the platform and concourse would add value. It does not rate every model for visual accuracy.

## Where to resume

Start with **Times Square–42 Street**, where the existing transfer halls and the 7 already meet. Give the Broadway and Seventh Avenue elevators working cars, confirm which landings EL232 actually serves and test the connection through the lower hall. Keep the next new builds to **Rockefeller Center, DeKalb Avenue and Queens Plaza**. Those three show different types of movement from a platform, across a mezzanine and from a passing train.

## First ten stations for dedicated interiors

The order combines weekday entries, what a rider sees from the train and how much a station-specific walk would change the game. The entry figures use the [MTA hourly series](https://data.ny.gov/d/5wq4-mkjj) already sampled by the [project](../../scripts/nyc-stations/ridership.py). They are rounded weekday averages from three weeks in autumn 2026. They exclude transfers inside fare control. The [Lynch track map](https://www.vanshnookenraggen.com/_index/docs/NYC_full_trackmap.pdf) is the reference for track order and connections. Use plans and photographs to size the rooms.

| Order | Station and services | Weekday entries | First thing to model or verify |
| ---: | --- | ---: | --- |
| 1 | 47-50 Sts-Rockefeller Ctr (B D F M) | 46,737 | Join the two islands to the [long Sixth Avenue mezzanine](https://www.nyc.gov/assets/planning/download/pdf/applicants/env-review/gem/12_feis.pdf#page=153). Check the stair groups, lift landings and Rockefeller Center passage. |
| 2 | DeKalb Av · Downtown Brooklyn (B Q R) | 21,736 | Keep the [two central bypass tracks](https://www.nycsubway.org/wiki/BMT_4th_Avenue_Line#DeKalb_Avenue) visible between the islands. Complete the north mezzanine, crossover and approaches from the bridge and tunnel. |
| 3 | Queens Plaza (E F R) | 16,908 | Build the [open balconies](https://en.wikipedia.org/wiki/Queens_Plaza_station#Station_layout) above the locals. Check the two control areas and the approach from the 63 Street connection. |
| 4 | 23 St · Sixth Avenue (F M) | 25,029 | Give the two Sixth Avenue side platforms separate fare areas. Check the structure enclosing PATH between them and the express tracks below. |
| 5 | 68 St-Hunter College (6) | 23,133 | Match the [rebuilt mezzanine, stairs and lifts](https://www.citnalta.com/post/68th-street-hunter-college-station-reaches-substantial-completion) at Hunter College. |
| 6 | 77 St (6) | 24,641 | Check the separate northbound and southbound control areas, the ceiling mosaics and the approach to the stairs. |
| 7 | Grand St · Chrystie Street (B D) | 19,015 | Fit the existing mezzanine at Grand and Chrystie to the two side platforms and their shared stair landing. |
| 8 | 23 St · Eighth Avenue (C E) | 18,179 | Keep the 23 Street underpass open and the 25 Street connection closed on Eighth Avenue. |
| 9 | Bowling Green (4 5) | 16,833 | Connect the asymmetric platforms through the lower room. Keep the former shuttle area separate from the active passenger path. |
| 10 | Canal St · Eighth Avenue (A C E) | 15,034 | Map the stairs around the two IND islands and check the approach towards Chambers Street. Keep this distinct from the Canal Street complex east of here. |

## Follow-ups at already modeled stations

The following locations already have dedicated features. Keep street scenery, PATH and commuter rail beyond the station boundary out of the next interior pass.

| Priority | Location | Remaining work |
| --- | --- | --- |
| 1 | [Times Square–Port Authority](Times-Square.md) and [Bryant Park](42-Street-Shuttle.md) | Operate the in-station lifts, verify the paid route between levels and review the two ends of the shuttle passage. |
| 2 | [Atlantic Avenue–Barclays Center](Atlantic-Avenue.md) | The three platform groups are connected on foot. Put working cars in the six platform shafts and verify the trip between the IRT, Pacific Street and Brighton levels. |
| 3 | [South Ferry–Whitehall](Lower-Manhattan.md) | Check step-free routes between levels and the transfer to the Broadway platforms. |
| 4 | [Columbus Circle](Columbus-Circle.md) to Seventh Avenue | Resolve the simplified four-to-six-track split south of the station. The five northern diagonals are in place. |
| 5 | [Grand Central](Grand-Central.md), [Herald Square](Herald-Square.md) and [Court Square](Court-Square.md) | Refine the shuttle connection and mezzanine artwork, smaller works along the ramps, and the present ramp geometry at Court Square. |
| 6 | [Howard Beach–JFK](Outdoor-Stations.md), [Broad Channel](Broad-Channel.md) and Hammels Wye | Inspect the AirTrain-facing passage and branch geometry together. Howard Beach has a dedicated bridge. Broad Channel still uses shared platform access and appears below. |
| 7 | [Central Park West and 145 Street](Stacked-Platforms.md) | Compare the finishes at 72, 81, 86, 96 and 103 Streets with photographs. Review the transfer surfaces at 145 Street. The stacked track levels already exist. |

## All 157 by borough and line

**1** marks the ten above. **2** marks the next 44, including the other stops averaging at least 10,000 weekday entries and selected terminals, junctions and distinctive stations. **3** marks the remaining 103. Station codes distinguish similarly named platforms. The service labels in the [CSV](Station-Inventory.csv) follow the simulator.

| Borough | First ten | Next group | Later | Total |
| --- | ---: | ---: | ---: | ---: |
| Brooklyn | 1 | 15 | 57 | 73 |
| Queens | 1 | 11 | 26 | 38 |
| Manhattan | 8 | 14 | 14 | 36 |
| Bronx | 0 | 4 | 6 | 10 |
| **Total** | **10** | **44** | **103** | **157** |

### Manhattan

| Line | 1 · First | 2 · Next | 3 · Later |
| --- | --- | --- | --- |
| 6th Av - Culver | 47-50 Sts-Rockefeller Ctr (`D15`)<br>23 St (`D18`)<br>Grand St (`D22`) | 2 Av (`F14`)<br>East Broadway (`F16`) | 57 St (`B10`) |
| 8th Av - Fulton St | 23 St (`A30`)<br>Canal St (`A34`) | Spring St (`A33`) | — |
| Broadway | — | City Hall (`R24`) | Rector St (`R26`) |
| Broadway - 7Av | — | 28 St (`129`)<br>23 St (`130`)<br>Christopher St-Stonewall (`133`)<br>Houston St (`134`) | 18 St (`131`)<br>Canal St (`135`)<br>Franklin St (`136`)<br>Rector St (`139`) |
| Concourse | — | — | 155 St (`D12`) |
| Jamaica | — | Broad St (`M23`) | Bowery (`M19`) |
| Lenox - White Plains Rd | — | 125 St (`225`)<br>Harlem-148 St (`301`) | 135 St (`224`)<br>116 St (`226`)<br>110 St-Malcolm X Plaza (`227`)<br>145 St (`302`) |
| Lexington Av | Bowling Green (`420`)<br>77 St (`627`)<br>68 St-Hunter College (`628`) | Wall St (`419`)<br>116 St (`622`)<br>96 St (`625`) | 110 St (`623`)<br>103 St (`624`) |

### Brooklyn

| Line | 1 · First | 2 · Next | 3 · Later |
| --- | --- | --- | --- |
| 4th Av | — | 36 St (`R36`)<br>59 St (`R41`)<br>Bay Ridge-95 St (`R45`) | Union St (`R32`)<br>Prospect Av (`R34`)<br>25 St (`R35`)<br>45 St (`R39`)<br>53 St (`R40`)<br>Bay Ridge Av (`R42`)<br>77 St (`R43`)<br>86 St (`R44`) |
| Broadway - Brighton | DeKalb Av (`R30`) | — | — |
| Canarsie | — | DeKalb Av (`L16`)<br>Canarsie-Rockaway Pkwy (`L29`) | Graham Av (`L11`)<br>Grand St (`L12`)<br>Montrose Av (`L13`)<br>Morgan Av (`L14`)<br>Jefferson St (`L15`)<br>Bushwick Av-Aberdeen St (`L21`)<br>Atlantic Av (`L24`)<br>Sutter Av (`L25`)<br>Livonia Av (`L26`)<br>New Lots Av (`L27`)<br>East 105 St (`L28`) |
| Crosstown | — | Greenpoint Av (`G26`)<br>Bedford-Nostrand Avs (`G33`) | Nassau Av (`G28`)<br>Broadway (`G30`)<br>Flushing Av (`G31`)<br>Myrtle-Willoughby Avs (`G32`)<br>Classon Av (`G34`)<br>Clinton-Washington Avs (`G35`)<br>Fulton St (`G36`) |
| Eastern Pky | — | New Lots Av (`257`) | Sutter Av-Rutland Rd (`251`)<br>Saratoga Av (`252`)<br>Rockaway Av (`253`)<br>Junius St (`254`)<br>Pennsylvania Av (`255`)<br>Van Siclen Av (`256`) |
| Jamaica | — | Myrtle Av (`M11`)<br>Marcy Av (`M16`) | Cypress Hills (`J19`)<br>Crescent St (`J20`)<br>Norwood Av (`J21`)<br>Cleveland St (`J22`)<br>Van Siclen Av (`J23`)<br>Alabama Av (`J24`)<br>Chauncey St (`J28`)<br>Halsey St (`J29`)<br>Gates Av (`J30`)<br>Kosciuszko St (`J31`)<br>Flushing Av (`M12`)<br>Lorimer St (`M13`)<br>Hewes St (`M14`) |
| Myrtle Av | — | — | Knickerbocker Av (`M09`)<br>Central Av (`M10`) |
| Nostrand | — | Flatbush Av-Brooklyn College (`247`) | Sterling St (`242`)<br>Winthrop St (`243`)<br>Church Av (`244`)<br>Beverly Rd (`245`)<br>Newkirk Av-Little Haiti (`246`) |
| Sea Beach | — | 8 Av (`N02`)<br>Kings Hwy (`N08`)<br>86 St (`N10`) | Fort Hamilton Pkwy (`N03`)<br>18 Av (`N05`)<br>20 Av (`N06`)<br>Bay Pkwy (`N07`)<br>Avenue U (`N09`) |
| West End | — | 9 Av (`B12`) | — |

### Queens

| Line | 1 · First | 2 · Next | 3 · Later |
| --- | --- | --- | --- |
| 63rd St | — | 21 St-Queensbridge (`B04`) | — |
| Astoria | — | Astoria-Ditmars Blvd (`R01`)<br>Astoria Blvd (`R03`)<br>30 Av (`R04`) | Broadway (`R05`)<br>36 Av (`R06`)<br>39 Av-Dutch Kills (`R08`) |
| Canarsie | — | — | Halsey St (`L19`) |
| Crosstown | — | — | 21 St (`G24`) |
| Jamaica | — | — | 121 St (`J12`)<br>111 St (`J13`)<br>104 St (`J14`)<br>Woodhaven Blvd (`J15`)<br>85 St-Forest Pkwy (`J16`)<br>75 St-Elderts Ln (`J17`) |
| Myrtle Av | — | Middle Village-Metropolitan Av (`M01`) | Fresh Pond Rd (`M04`)<br>Forest Av (`M05`)<br>Seneca Av (`M06`) |
| Queens Blvd | Queens Plaza (`G21`) | 65 St (`G15`)<br>46 St (`G18`)<br>Steinway St (`G19`) | Northern Blvd (`G16`)<br>36 St (`G20`) |
| Rockaway | — | Broad Channel (`H04`)<br>Far Rockaway-Mott Av (`H11`)<br>Rockaway Park-Beach 116 St (`H15`) | Aqueduct Racetrack (`H01`)<br>Aqueduct-N Conduit Av (`H02`)<br>Beach 67 St (`H06`)<br>Beach 60 St (`H07`)<br>Beach 44 St (`H08`)<br>Beach 36 St (`H09`)<br>Beach 25 St (`H10`)<br>Beach 90 St (`H12`)<br>Beach 98 St (`H13`)<br>Beach 105 St (`H14`) |

### Bronx

| Line | 1 · First | 2 · Next | 3 · Later |
| --- | --- | --- | --- |
| Concourse | — | Norwood-205 St (`D01`)<br>Bedford Park Blvd (`D03`)<br>Fordham Rd (`D05`)<br>Tremont Av (`D07`) | Kingsbridge Rd (`D04`)<br>182-183 Sts (`D06`)<br>174-175 Sts (`D08`)<br>170 St (`D09`)<br>167 St (`D10`) |
| Jerome Av | — | — | 138 St-Grand Concourse (`416`) |

## Outside the subway count

**Staten Island Railway** has 21 playable stops with shared access. Start with St George and Tottenville if that system becomes a priority. The intermediate stations, north to south, are Tompkinsville, Stapleton, Clifton, Grasmere, Old Town, Dongan Hills, Jefferson Avenue, Grant City, New Dorp, Oakwood Heights, Bay Terrace, Great Kills, Eltingville, Annadale, Huguenot, Prince’s Bay, Pleasant Plains, Richmond Valley and Arthur Kill.

## How to read the inventory

The audit constructed each of the 496 playable records using its default route and a served direction in the [station fixture](../../tests/atlas-station.mjs). It traced platform construction through the [interchange plans](../../src/scene/interchanges.ts), [station builder](../../src/scene/nyc-platform.ts) and [shared access code](../../src/scene/atlas-access.ts). It groups duplicate station IDs at Queensboro Plaza, West 4 Street and 145 Street. The [citywide counts](Citywide.md#counting-stations) explain why a complex can contain several stations.

* Of the 472 subway stations, 270 use a dedicated circulation plan, 22 use stacked levels, 15 use line-specific interiors and eight have other site-specific builds. This includes [Smith–9 Streets](Smith-Ninth.md), whose local stair helper leads to a dedicated crossunder and two banks of escalators.
* The remaining 157 use the shared access layout. Of these, 138 fit stairs using entrance positions, eleven use preset offsets and eight use mapped platform landings. Their existing work stays in place. For example, a station can already have accurate track spacing while its mezzanine is still approximate.
* Entries are counted once per **complex**. The same entry number can appear on multiple station rows. The game query in each row can be appended to the game address. Blank priority means that the location has a specialized layout and is outside this particular list.
* For a new interior, check both walking directions, platform edge and doorway clearance, powered elevators and escalators where provided, and cab views through the approaches. A passing test confirms the modeled behavior. A photo or drawing review is still needed to confirm the visual match.
