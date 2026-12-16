# Fulton Street and Pitkin Avenue, Brooklyn

This section covers the A and C from [Hoyt–Schermerhorn](Hoyt-Schermerhorn.md) to Euclid Avenue. Franklin Avenue and Broadway Junction have separate interchange models. The A continues through all the local stops. At Euclid, the Queens-bound C edge is for arrivals. Cross the mezzanine to the other island for Manhattan-bound C trains.

## Walking the line

The [IND Fulton Street guide](https://nycsubway.org/wiki/IND_Fulton_Street_Line), the linked station photographs, [MTA entrances](https://data.ny.gov/d/i9wp-a4ja) and [OpenStreetMap](https://www.openstreetmap.org/copyright) inform the station architecture. The November 2026 [MTA amenities inventory](https://data.ny.gov/d/6yjv-fk7g) supplies current totals for turnstiles, high entry gates, Help Points and OMNY vending machines. Where photographs predate fare equipment replacement, the placement of individual units is approximate.

| Station and reference photographs | Details in the game |
| --- | --- |
| [Lafayette Av](https://subwaynut.com/ind/lafayettec/) | Five stairs on the Manhattan side and four on the Brooklyn side, mint and black tile, two paid paths separated by the middle of the mezzanine. Look for the South Portland and South Oxford signs at opposite ends. |
| [Clinton–Washington Avs](https://subwaynut.com/ind/clinton_washingtonc/) | Separate fare controls at platform level near Clinton and Washington, with different gate equipment at the two ends. The long two-line tile names sit under a pale green band. |
| [Nostrand Av](https://subwaynut.com/ind/nostranda/) | Four stairs per direction connect the A above and C below. At the Nostrand end, six glazed pilot gates on the Manhattan side reflect the [reopened entrance](https://www.reddit.com/r/crownheights/comments/1qer3xi/nostrand_ac_entrance_has_reopened/). The two long ramps at the other end lead to the crossover and four turnstiles at Bedford. |
| [Kingston–Throop Avs](https://subwaynut.com/ind/kingston_throopc/) | Two staggered platforms and a separate mid-platform control area for each direction. The simulated midpoint difference is 76 m. The wall signs retain the two street names. |
| [Utica Av](https://subwaynut.com/ind/uticaa/) | Red and brown express walls and two islands. Inner stairs open to lower crossovers, and the long outer stairs rise directly to the two high control areas. The inclined passages go past arched tile panels to Fulton Park and Utica. See also the [upper halls](https://subwaynut.com/ind/uticaa/p2.php). |
| [Ralph Av](https://subwaynut.com/ind/ralphc/) | Wine-colored trim, three accessible stair mouths on each side and a gated flight near the closed Howard Avenue end. |
| [Rockaway Av](https://subwaynut.com/ind/rockawayc/) | Shared Boyland entrance with the historic Hopkinson tile legends. Separate eastern controls with high rotors include an exit-only side. |
| [Liberty Av](https://subwaynut.com/ind/libertyc/) | Dual stairs in each side alcove, ochre railings, tan rectangular tile and a blue border. The small common hall opens toward Pennsylvania and Liberty. |
| [Van Siclen Av](https://subwaynut.com/ind/van_siclenc/) | A wide recessed stair with a middle rail on each side. The street survey and mapped platform midpoint disagree by about 80 m, so the stair alcoves use the middle of the in-game platforms. |
| [Shepherd Av](https://subwaynut.com/ind/shepherdc/) | Wide flights in side alcoves lead the other way into a short Pitkin Avenue hall with street stairs at both sides. |
| [Euclid Av](https://subwaynut.com/ind/euclidc/) | Lilac and violet bands with vertical EUCLID tablets, paired tile piers giving way to single rows, raised crew rooms, a newsstand, restroom doors and the N128 booth facing the gates. The operative crossover is on the mezzanine. |

[Empire State Development’s station plan and measured stair widths](https://esd.ny.gov/sites/default/files/ESD-BDC-FEIS-14-Transportation.pdf#page=76) locate P1–P6, E1–E3 and all four street stair approaches at Euclid. The figure is schematic. The model uses the widths from table 14-15, adds side walls, fits the stair runs to the simulated rise and places the elevator pair between the first two stair groups when approaching from the gates.

The [MTA equipment inventory](https://data.ny.gov/d/94fv-bak7) identifies EL345 and EL346 at Utica and EL342 and EL343 at Euclid. All four lift cars connect the paid halls and platforms. At Utica the accessible path continues up the ramp between the elevator landing and the high fare hall. Four short steps reach the adjacent lower hall. EL344 and EL341 serve the street beyond fare control. The unpaid flights and street elevator fronts are visible scenery. Fare equipment, office interiors and service passages are outside the walking area.

The ten ceramic panels and grilles at Utica use original neighborhood illustrations. The arched format, palette and location draw on the [MTA collection entry for Children’s Cathedral](https://www.mta.info/agency/arts-design/collection/childrens-cathedral) and [installation photographs](https://subwaynut.com/ind/uticaa/art/index.php). The game contains no reference photographs, artwork scans or map images.

## Trackwork

[Andrew Lynch’s track map](https://www.vanshnookenraggen.com/_index/docs/NYC_full_trackmap.pdf) supplies the layout. [MTA DOS track geometry](https://catalog.data.gov/dataset/mta-dos-track-linear-referencing-system-lrs) locates the switches along the IND-A axis. The line runs east from Hoyt. A1 and A2 are the outer local roads and A3 and A4 are the inner express pair.

* East of Lafayette, A1 connects to A3 and A4 to A2. The A5 storage road begins at A4 and ends at A3. Its two leads are centered about 174 and 430 m east of the station midpoint.
* West of Utica, a single express crossover precedes the A2/A4 scissors. The A1/A3 scissors are at the eastern platform end. The second A5 layup has lead centers about 188 and 443 m east of the midpoint.
* Broadway Junction has express scissors on either approach and a staggered pair of local/express scissors serving opposite sides. The eastern switch starts clear of the platform.
* The approach to Euclid has a middle scissors near 360 m west followed by the two outer pairs. The A and C use their respective through and terminal layouts on the Pitkin side.

The running track pitch, switch lengths and room sizes are fitted to the game's train and walking clearances. The storage leads are lengthened around their mapped centers. Trackwork doesn't create new passenger services. Building dimensions, colors and the split of fare equipment between entrances remain visual approximations.

The `nyc-fulton-*.test.mjs` checks exercise the crossovers, rail contacts, stair and lift paths, fleet boarding choices and equipment totals. `scripts/test-station-lifts.mjs` can exercise each new car in a browser using EL345, EL346m, EL342 and EL343m.
