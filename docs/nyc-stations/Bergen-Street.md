# Bergen Street on the IND Culver Line

## Tracks and access

[Andrew Lynch’s New York City subway track map](https://www.vanshnookenraggen.com/_index/docs/NYC_full_trackmap.pdf) shows the Crosstown connection from Hoyt–Schermerhorn joining the local roads under Smith Street. At F20, southbound F and G trains use the west platform, northbound trains use the east platform. Change between the two local services without leaving the platform. Each direction has separate fare controls at platform level. There is no public mezzanine or paid crossover.

The diamond F passes the closed lower pair. The simulator draws those platforms as [trackside scenery](../../src/nyc-disused.ts). The [upper station](../../src/scene/bergen-street.ts) gives each side two pairs of closed stainless steel doors, with hinges, flush panels and pull handles. There is no walking path through the doors or passenger stop below. [Joseph Brennan’s station history](https://www1.columbia.edu/~brennan/abandoned/bergenst.html) describes the former express stop. [Untapped New York’s photographs](https://www.untappedcities.com/inside-the-abandoned-bergen-street-lower-level-subway-platform-in-brooklyn/) show the steel doors, stairs, stripped walls and surviving lower platforms.

## Four fare controls

The [Gowanus FEIS, chapter 14, page 14-49 and figure 14-23](https://www.bers.nyc.gov/assets/planning/download/pdf/applicants/env-review/gowanus/14-feis.pdf#page=72) provides the street access and turnstile inventory for the [gate models](../../src/scene/bergen-control.ts). A high entry and exit turnstile can be used in both directions. The high exit turnstile is one-way.

| Street and platform | Waist-high | High entry and exit | High exit | Street stairs |
| --- | ---: | ---: | ---: | ---: |
| Bergen, east | 3 | 0 | 0 | 2 |
| Bergen, west | 4 | 2 | 0 | 2 |
| Warren, east | 0 | 2 | 1 | 1 |
| Warren, west | 0 | 1 | 1 | 1 |

Walk up to each bank of gates. The visible street flights and their railings beyond the gates suggest the approaches from Smith Street. The playable area ends at fare control. The booth remains at the east Bergen entrance. The west Warren entrance has a tiled closure opposite its remaining street stair.

The [November 2026 MTA station amenities inventory](https://data.ny.gov/d/6yjv-fk7g) lists 11 regular and two high entry and exit turnstiles. That differs from the seven regular and five high entry and exit lanes in the FEIS. The model retains the entrance-by-entrance FEIS geometry above. It uses the newer totals for the two OMNY machines and nine Help Points. Individual fixture positions are estimates.

## Finishes and dimensions

[Jeremiah Cox’s station survey](https://www.subwaynut.com/ind/bergenf/index.php) and [platform photographs](https://www.subwaynut.com/ind/bergenf/p2.php) guided the [ceramic and metalwork](../../src/scene/bergen-local.ts). The upper platforms have green I-beams, a two-course bottle-green tile band with a lighter border, a matching base, mint checks in the former poster recesses and green-framed BERGEN ST. tablets. One tablet has small patches of missing glass. The 2023 photographs informed the dark platform edge, single yellow stripe and two narrow orange lines. [G stopping-position signs](https://commons.wikimedia.org/wiki/File:Bergen_St_G_stops_at_center_of_platform_vc.jpg) help identify the part of the platform served by the shorter train.

The [east](https://www.openstreetmap.org/way/903989647) and [west](https://www.openstreetmap.org/way/903989648) platform outlines and nearby street entrances are from [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The local station axis runs north toward Bergen Street. The platforms span about 190 m. The openings center roughly 79 m north and 69 m south of the station midpoint. The game allows about 3.68 m for each platform, including the columns and waiting space. This is wider than the mapped strips. The two closed stair pairs on each side are near the middle and about 61 m toward Bergen Street. Gate ordering, room depth, stair pitch, door positions, column spacing, tablet damage and sign locations are estimates. The gate inventory and photographs describe different dates. All station-specific surfaces and objects are drawn in code. No reference photos or map images ship with the scene.

## Verification

Run `ATLAS_RAYS=1 node --test tests/nyc-bergen-street.test.mjs` to check both local services in both directions. The tests cover roof clearance, the two side aisles, approaches to all four gate banks, the barriers at the tracks and closed stairs, same-side boarding and the absence of an express stop.
