# NYC Subway Sim · Station modeling handoff

**13 December 2026 · NYCT subway · 472 stations · 424 complexes · 475 GTFS stop records**

[Open the station atlas](NYC-Station-Atlas.html) in a browser. Search by GTFS stop ID, street, service, finish or artwork. Choose **Platform & layout**, **Finishes & displays** or **Access plan**. The figures are schematic. The photo guides, measured drawings, scans and equipment notes are the references for placing objects. The station sheets work offline. External reference images require a connection.

Use [NYC-Station-Atlas.json](NYC-Station-Atlas.json) for the modeling session. This handoff and the station atlas live in the project's documentation directory. The simulation code and generated train assets are unchanged.

## Read a complete station

Run from the repository root. Change the stop ID to retrieve another line record.

```sh
node -e '
  const a = require("./docs/nyc-stations/NYC-Station-Atlas.json")
  const stop = a.stops[process.argv[1]]
  if (!stop) throw Error("Unknown GTFS stop")
  const complex = a.complexes[stop.complexId]
  console.log(JSON.stringify({stop, complex}, null, 2))
' 635
```

Read the layout, the guide for the physical line and the recent photos before choosing a module. Follow the cross-links in `complex.stops` for the other levels. The JSON contains the narrative guides in `guide`, the data sources in `sources` and the schematic key in `legend`. A null measurement means unresolved. Never convert it to a zero.

| Record | Modeling use | Limits |
| --- | --- | --- |
| `stops[gtfs]` | Division, route signs, line, structure, anchor and station ID | GTFS positions are reference points. The daytime services can change. |
| `layout`, `decks` | Parts of the cross section, one string per level | T is a track, B is secondary track space, I is an island, S is a side, X is a remnant and _ indicates separation. Check handedness, grade and spacing independently. |
| `stairs`, `spatial`, `vertical`, `curve` | Connections, local details and vertical or alignment evidence | Approach bends can occur beyond the boarding face. Depth statements use different datums. |
| `column`, `wall`, `band`, `border`, `note`, `signage` | Independent finishes and graphics | The 94 named band and border pairs are historical. Use photo evidence for replacements. |
| `lighting`, `clockReference`, `displays` | Lamp housings, typical clock type, screen and kiosk references | The clock family is a suggestion. Service centers, advertising screens and kiosks are separate types. |
| `complexes[id].entrances` | WGS84 coordinates and relative east/north offsets for 2,054 street records | The 2024 survey predates some rebuilds. Inspect 12 flagged records. Skip the one marked `hold`. |
| `complexes[id].equipment` | 692 passenger elevator and escalator records, including 224 stated rises | Preserve the source units. A single escalator rise is only the change between its landings. |
| `complexes[id].artworks`, `plans` | 304 art entries and 65 diagram or reconstruction references | A shared concourse work belongs in one location. Proposed layouts and old work have to match the scene year. |
| `gapFillers`, `measured` | Explicit side and edge assignments with reserved geometry fields | Empty filler list means this build specifies no moving plates. No automatic radius, rail datum or plate geometry is supplied. |

### Where to start checking the world

| Stop | Scene test |
| --- | --- |
| [635 · Union Square](NYC-Station-Atlas.html#station/635) | Stop two trains at the curved downtown island. Animate the two edges independently and compare the R62A and R142 family door positions. |
| [R09 and 718 · Queensboro Plaza](NYC-Station-Atlas.html#station/R09) | Check the narrow and wide train envelopes against opposite faces of a shared island on each level. |
| [A32 and D20 · West 4 St](NYC-Station-Atlas.html#station/A32) | Build two separate four-track decks, transfer mezzanine and direct escalators. Keep the dark green steel independent of the tile stripe. |
| [F02 · 169 St](NYC-Station-Atlas.html#details/F02) | Compare lime green steel with the red-orange band and black border. Check the low soffit over the stair. |
| [L20 · Wilson Av](NYC-Station-Atlas.html#station/L20) | Two vertically aligned platforms need distinct daylight, retaining walls, canopy supports and viewpoints. |
| [D43 · Coney Island](NYC-Station-Atlas.html#station/D43) | Confirm four islands under the photovoltaic roof and daylight across the open ends. Walk the ramps and raised transfer route. |
| [726 · Hudson Yards](NYC-Station-Atlas.html#access/726) | Follow both fare halls down to the long lower mezzanine and island. Check the inclined lifts and stair groups. |
| [302 · 145 St on the 3](NYC-Station-Atlas.html#station/302) | Test selective door alignment on a short platform. Keep it distinct from both IND 145 St levels. |

### Evidence coverage

Every line record has platform topology, circulation notes and links to station photographs. Coverage varies across the other fields. There are 377 wall notes, 287 column notes, 282 signage notes, 129 lighting notes, 128 level or depth notes, 114 display or service-point notes and 56 alignment notes. A note may identify a material or arrangement without establishing its exact color or dimensions. The atlas does not supply a citywide surveyed mesh.

Ten entrance records were regrouped using the stop ID and coordinates after complex-ID conflicts. One more had a conflicting station number. A stair attributed to 86 St in Bay Ridge plots near 77 St and is withheld from the diagram. The original references remain in each review message. The art list merges two duplicate records and corrects the Bay 50 St attribution for *Internal Connectivity*. The [MTA installation photo](https://api.flickr.com/photos/mtaphotos/7704418318/) identifies the location.


## Building a station in NYC Subway Sim

Use the station sheet for one line and the access plan for its entire complex. The atlas targets the modern subway on 13 December 2026. Dates on drawings, entrance inventories and historical descriptions vary. Construction changes may have overtaken a record.

### Pick the right piece of track

- Open a stop by its GTFS code. For a train on the 6 at Union Square, use **635**. R20 and L03 describe the Broadway and Canarsie platforms. Link their concourses once through complex 602. Do not generate a single station from a list of routes.
- Use **stationId** for the 472 physical station records, **complexId** for the 424 connected groups and **gtfs** for the 475 line records. At 145 St, A12 is upstairs and D13 downstairs. At West 4 St, A32 is upstairs and D20 downstairs. At Queensboro Plaza, R09 and 718 share two decks, with different car envelopes on opposite faces.
- The source inventory calls some adjoining areas by a single line label. Check the platform article for the physical line. The IRT is A Division. Use B Division stock on IND and BMT tracks. Use the routes for daytime sign references only. Keep service changes separate from concrete geometry.
- Open platforms also occur below street level. A cut, a viaduct and an embankment need different sections. Follow the location notes where the MTA gives a single structure class to a mixed site, such as Wilson Av.

### Set coordinates and levels

The local access drawing uses WGS84 positions from the MTA. East and north offsets in metres use the first GTFS stop in the complex as origin. The two local axes are geographic. In a north-facing Three.js tile, a convenient starting transform is X = east, Z = −north, Y = up. Translate to the world origin once. Label each station level and transform its offset separately. The GTFS point may be off the track.

Use the [MTA track files](https://catalog.data.gov/dataset/mta-dos-track-linear-referencing-system-lrs) for initial tangents, stationing and curvature. Convert feet to metres with 0.3048. Check against the [track diagrams](https://www.nycsubway.org/wiki/New_York_City_Subway_Track_Maps), plans and dated views. Avoid fitting a curve to entrance dots or to a route map.

Keep sidewalk datum, top of rail, platform surface, fare floor and soffit separate. The model puts local rail at Y = 0. A depth below a street intersection, an elevator rise and a height over water have different origins. Use the correct reference before setting railZ. Leave unresolved dimensions null. Fit a radius only to a continuous span. For a circular arc with chord c and midpoint offset s, R = c²/(8s) + s/2, using consistent units. Break an S curve at its inflection.

### Block out the passenger route

- Read each deck across the tracks. The drawings show adjacency and level order. Widths, orientation and distances between tracks are schematic. The current scene builder assumes a limited number of decks. Build additional tracks and offset platforms explicitly.
- Place street assets from the access table, accounting for entry and exit restrictions. The 2024 inventory can predate later improvements. Work in from each end using the station stair note and a cutaway. An easement can be inside a building. A station house can contain multiple stairs.
- Use each elevator or escalator ID once. The landing note governs what it connects. The data service sometimes places many machines at a common station coordinate, so the atlas omits these points. Use reported rise only between the two named landings. A lower-to-upper escalator does not establish street depth.
- Test walking from each gate to the actual boarding side. Check unpaid passages, crossunders, ramps and one-way platform access separately. Confirm newer equipment against a dated view. Keep unknown interior coordinates open.

### Shape the platform edge

Use the pitch, truck spacing, floor, threshold and door data in **src/train/dimensions.json** and **scripts/train/nyc/DIMENSIONS.md**. Sample both truck centers as **Course.coach** does. Compare swept end overhang and center throw with each edge through the approach, stop and departure. Use door centers from **src/train/fleet.ts** for the actual formation. Check both door jambs and the midpoint, including reversed end cars.

- **src/course.ts** currently clamps the platform half-length to the half-train length plus 5–16 m. This can silently lengthen a short platform. Keep the surveyed platform span and stopping marker independent of the train, especially at 145 St on the 3.
- **src/scene/station.ts** currently derives plate placement from a modeled gap over 112 mm. For an NYC scene enable moving plates only on the two documented 635 faces. The current 490 mm animation stroke is a visual placeholder. Distinguish fixed edge barriers, tactile strips and static gap material from moving plates.
- The current renderer uses a 4.88 m repeat and a floor 26 mm below the selected train. Both are code choices. A historical 15 ft column interval is 4.572 m. Follow the station notes and separate the column, wall panel, sign and luminaire spacing. Lock built geometry across changes of stock.

### Match the materials

Separate structural paint, ceramic field, band, border, name tablet, poster recess, edge and wayfinding into distinct material slots. Never derive a station finish from a service bullet or select a historical style from the train width. In the IND chart a course is one horizontal row of tile. Chart names describe historical colors. The displayed RGB swatches are illustrative. Compare the latest photograph at the same bay before locking paint. Preserve original mosaic lettering even where the modern stop name differs.

Keep a reference view from the approaching cab, a coach window and the fare area. Check the last column before a staircase, sign spacing across a doorway, shadows under the canopy, and sightlines to the next display. Set the date of the scene before adding equipment shown in an older view. Retain lighting and color as editable values until the same materials look plausible in all three views.

### Reading the evidence

The street, structure, equipment and artwork data come from four MTA inventories. Level descriptions and layout schematics are condensed from the linked station articles, photo guides, drawings and individual studies. For a conflict, prefer a dated as-built drawing or matching current photograph. The [IND color survey](https://www.nycsubway.org/wiki/IND_Station_Tile_Colors) and old galleries preserve historical layers. Station article contributors and revision history are available through each linked Wikipedia page. Adapted station descriptions and schematics are shared under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Referenced photos, plans, artworks and MTA data retain their own terms. Links are for visual study. Confirm reuse rights before distributing textures.

## 14 St–Union Sq · Complex 602

Build three separate stations with five active islands and ten running tracks. The strongest spatial reference is the [May 2024 LiDAR reconstruction by Where as a Rose I will Wake](https://commons.wikimedia.org/wiki/File%3A14_St-Union_Square_%28NYC_subway_station_map%29.png). Open the 6,000 × 9,818 original for the relative positions of stairs, platforms, exits, gates, fare machines, benches and bins. It is an independent reconstruction, licensed CC BY-SA 4.0. Check the street footprint against the [MTA neighborhood map](https://www.mta.info/document/2451). Platform dimensions below are approximate historical figures from the [station layout and architectural account](https://en.wikipedia.org/wiki/14th_Street%E2%80%93Union_Square_station#Station_layout). No surveyed track radii or absolute rail elevations have been established here.

### Levels and routes through the complex

- Street. Anchor the main accessible entrance at the northeast corner of East 14th Street and Fourth Avenue, inside Zeckendorf Towers. Model a stair, escalators and elevator here. The [MTA accessibility guide](https://new.mta.info/sites/default/files/2019-01/Accessibility_Guide_8.pdf#page=11) calls the avenue Park Avenue South. Park entrances have polygonal glass and metal canopies. The northern Broadway stairs meet Union Square West near 16th Street.
- Concourse. A roughly 146 m mezzanine over Broadway slopes toward the south control area. Continue east down a roughly 6 m wide sloping passage to the Lexington mezzanine. Two bridges span the IRT with stairs from galleries to the islands. Connect the bridges along the west side. Retain the level change between the concourses. The [renovation architects](https://www.lhparch.com/14th-street-union-square-subway) show the transfer spaces.
- Upper platforms. Broadway cuts through the park on the west. Lexington follows Fourth Avenue and Union Square East on the east. Both run roughly north–south. Give them independent vertical profiles.
- Lower platform. Canarsie crosses below both along 14th Street. The western mezzanine has stairs on the south side between Broadway and University Place. Its former links to the Broadway concourse were closed. Keep the direct stairs between the platforms.
- Step-free route. From the street elevator, route passengers to both Broadway islands and the L island. The [MTA station list](https://www.mta.info/document/25961) excludes the 4/5/6 platforms from accessible service. A shared complex ID must never confer elevator access on every platform.

### 635 · Lexington Avenue · 4 5 6

Two curved, staggered islands, each about 160 m long and up to 9.1 m wide. The downtown island reaches farther north. In west-to-east order place the disused side platform, downtown local track, downtown island, downtown express, uptown express, uptown island, uptown local and second disused side platform. Only the islands accept passengers. Keep glimpses of the abandoned uptown side behind red-framed openings. See the [IRT gallery and track history](https://www.nycsubway.org/wiki/IRT_East_Side_Line#14th_Street/Union_Square) and [curve photograph](https://commons.wikimedia.org/wiki/File%3A14_St_Union_Sq_IRT_curvature_vc.jpg).

Start with white vertical glass tile, dark overhead steel, linear white fixtures, suspended fans, yellow tactile edges and black station signs with white lettering. The [north-end image](https://structurae.net/en/structures/14th-street-union-square-subway-station-lexington-avenue-line) suggests blue-painted steel and an overhead arrivals board. Other photographs suggest green paint in places. Keep the paint editable per bay. Reserve the blue and buff heritage tile scheme for preserved fragments.

### Moving platform detail · downtown island only

- Enable independent groups at the [local edge](https://commons.wikimedia.org/wiki/File%3ANYCS_IRT_LexAve_14St.jpg) and [express edge](https://www.nycsubway.org/perl/show?64167). Facing downtown from a train, the local opens left and the express opens right. Select by physical track because service patterns change. Leave the uptown island and both BMT stations free of moving plates.
- Recess short sliding sections into the edge. Add contrasting perimeter marks, floor warnings and a brief mechanical impact. Check the [2025 motion clip](https://commons.wikimedia.org/wiki/File%3A14_Street_moving_platforms_video_vc.ogg) and [close-ups](https://commons.wikimedia.org/wiki/Category%3ANew_York_City_Subway_platform_gap_fillers). The [accessibility study coverage](https://www.amny.com/news/union-square-curves-add-accessibility-challenge-to-100m-makeover/) identifies the downtown curve as the exceptional condition.
- Simulator test. Start retracted, extend at the stop, hold during boarding and retract for departure. Keep the opposite edge independent if two trains arrive together. Use fixed platform locations and test each door opening against them. Do not attach plates to the car or stretch the entire edge. Plate count, exact longitudinal positions, travel and timing still need measurement.
- Use the project's src/train/dimensions.json and scripts/train/nyc/DIMENSIONS.md. Compare ten R62A cars with ten R142 or R142A cars. All occupy 156.464 m of nominal pitch, but the intermediate R142 family doors are staggered. Transform each threshold using the car pose, side and reversed unit orientation. Check both door jambs and the centre against the curved platform, including during approach.

### R20 · Broadway · N Q R W

Two islands between outer locals and inner expresses. Approximate historical size per island is 187.5 × 5.69 m, around 9.1 m below street level. Each has two north stairs to the mezzanine. At the south end, distinguish three ascending stairs and an elevator from the stair descending to the L. Check the [rebuilt transfer stairs](https://www.masstransitmag.com/rail/infrastructure/press-release/21096085/metropolitan-transportation-authority-ny-mta-mta-announces-fall-schedule-for-l-project-accessibility-and-station-work) before matching older images.

Use green-painted steel as a [photo-based starting point](https://structurae.net/en/structures/14th-street-union-square-subway-station-broadway-line). Frame white ceramic panels with green trim and a geometric frieze. Repeat the square 1828 Broadway and Bowery junction scene every third panel. Keep [historic directional mosaics](https://www.nycsubway.org/wiki/BMT_Broadway_Line#14th_Street-Union_Square) pointing toward 14th and 16th Streets.

### L03 · Canarsie · L

One island between two tracks. At the east end, model the [2020 escalator](https://www.flickr.com/photos/mtaphotos/50332108261) ascending to the upper east mezzanine beside the IRT. Its [normal direction is up](https://erausa.org/pdf/bulletin/2020s/2020/2020-11-bulletin.pdf#page=4). Keep the adjacent stairs. Try muted yellow [riveted pillars](https://commons.wikimedia.org/wiki/File%3ANYC%2C_L_train_on_14_St_Union_Square.jpg), grey floor tile, a central bench, pipes and long light runs. Use green-edged white panels with [sky blue, sea green, lime and ochre mosaic](https://www.nycsubway.org/wiki/BMT_Canarsie_Line#Union_Square) and a hexagonal U every third bay.

### Shared details

Where the older platform columns and intertrack steel survive, start with a 4.57 m platform rhythm and 1.52 m intertrack bays. Break the repeat around stairs. Tune light levels from dated shots. Fixture type, colour temperature and paint codes remain open. Use bright red frames, mirrors, salvaged tile and six eagle reliefs for [Mary Miss’s Framing Union Square](https://villagepreservation.org/2024/01/31/framing-union-square-by-mary-miss-where-public-art-meets-preservation/). The [Transit Museum](https://www.nytransitmuseum.org/wp-content/uploads/2017/07/Shop-Gifts-for-Dads-Grads-This-June-Thoughout-the-NYC-Subway-System.pdf) documents On the Go kiosks here in 2017. Confirm current display locations separately from ticket machines.

## Light, signs and information displays

### Read the scene from the train

For a 2026 scene, start with LED station light. NYCT [completed its fluorescent conversion](https://www.masstransitmag.com/technology/facilities/lighting-equipment/news/55341247/metropolitan-transportation-authority-ny-mta-mta-completes-led-station-lighting-upgrade-ahead-of-schedule) across all 472 stations at the end of 2025. Older photographs still help locate housings, conduit and shadows. A converted fixture can retain a familiar linear silhouette. Avoid assigning one color temperature or uniform spacing to the whole network.

Block out light in three passes. First, make the platform edge, stair landings and fare array legible. Then add reflected light from tile and stainless steel, retaining shadows under beams and within the track bed. Finally, add the luminous faces of signs and screens. Test a side view through a train window and a cab view approaching the station. Keep the screen content legible without washing out adjacent mosaics.

- **Linear lighting.** A useful measured example is the [Enhanced Station Initiative platform assembly](https://clearvulighting.com/assets/specs/esi-style-platform-assembly.pdf?v=ec06c3b688). Model a black aluminum channel 528 mm wide × 165 mm deep, in 4.572 m sections with 1.524 m light modules. The drawing specifies 3000 K and at least 700 lm/ft for this assembly. Attach it over the edge under the canopy on the Astoria examples or suspend it below the ceiling as at 86 St on Central Park West. See the [supplier’s installation photos](https://clearvulighting.com/station-lighting) before selecting this profile.
- **Vaults and galleries.** At 168 St and 181 St on the 1, [a shared support](https://www.citnalta.com/copy-of-mass-transit) lights both the arch and the platform. The deep [Second Avenue stations](https://www.dgalight1.com/second-avenue-subway) use uplight and wall washing. Keep a separate contribution for the artwork.
- **Daylit exceptions.** At [Fulton Center](https://iesnyc.org/images/downloads/Lumen_2015/lumen2015_fultoncenter_skyreflectnet.pdf#page=1), the reflector panels scatter daylight and receive hidden electric light after dark. At [Coney Island](https://www.fxcollaborative.com/projects/37/stillwell-avenue-terminal/), let daylight pass through the photovoltaic canopy between the steel trusses.

### Distinguish the hardware

- **Arrival clock.** Use a long overhead unit, aimed along the platform. The [early LED and later LCD families](https://wnyc.org/story/last-mta-pilots-countdown-clocks-lettered-subway-lines/) have distinct faces. For 1–6, start with a limited-color dot matrix. Most lettered services use a graphic LCD reference. The [7 received clocks in the later rollout](https://qns.com/2018/01/7-line-stations-now-countdown-clocks-completes-installation-entire-subway-system/). The L had early LED units and [later replacements](https://en.wikipedia.org/wiki/Technology_of_the_New_York_City_Subway#Train_arrival_countdown_clocks). Check the individual platform. A [2024 field survey](https://pedestrianobservations.com/2024/08/04/new-york-has-too-few-subway-countdown-clocks/) found uneven coverage, including floor-mounted displays facing the tracks.
- **Information screen.** The [screen designer’s examples](https://www.adamfishercox.com/portfolio/mta-platform-screens/) show two vertical panels on the orange wall at 49 St and an entrance ad with a narrow arrival strip at Union Square. Keep the timetable consistent across faces. Let a route change affect the destination, stopping pattern and alert panel together.
- **Touch kiosk.** A [2014 On the Go unit](https://www.longisland.com/news/11-09-14/-mta-on-the-go-network.html) used a 47-inch interactive display in a 1.83 m stainless-steel enclosure. The [2017 Second Avenue version](https://www.digitalsignagetoday.com/news/new-york-second-avenue-subway-gets-mta-on-the-go-kiosks/) had two independent faces and side charging ports. These are dated references. Require a current view before placing one.
- **Digital ad.** [OUTFRONT’s 2025 sheet](https://assets.contentstack.io/v3/assets/bltbeaed4aed52c223a/blt8bed518bd8ef1a80/68ba1ddab84ea027e0187086/new-york-city-media-kit.pdf#page=50) describes 50- and 65-inch portrait screens. For a 9:16 active area those diagonals give roughly 0.62 × 1.11 m and 0.81 × 1.44 m, excluding the frame. Use silent, timed images. [MTA Away package counts](https://away.mta.info/MTA_AWAY_Media_Kit.pdf) describe selected advertising faces. Keep a combined station listing as one count across the whole complex.

### Walk from the entrance to the right train

Begin with a dated street photo. Where present, split [globe lamps](https://www.history.com/articles/new-york-city-subway-hidden-features) have a white lower half and a colored upper half. Record the observed color separately from an entrance’s permitted direction. Check which stair leads to which fare array. The [MTA service center directory](https://www.mta.info/contact-us/customer-service-centers) identifies approach intersections for staffed booths. Those corners help locate the correct entrance, while the interior position still needs a plan or photograph.

Build contemporary signs with [white Helvetica on black](https://mitpress.mit.edu/9780262015486/helvetica-and-the-new-york-city-subway-system/). Retain historic tiled names as a separate layer. Place route bullets and directional arrows before each choice, repeat the platform identity beyond the stair, and check lettering from a seated passenger’s eye level. Include [accessibility symbols, tactile column signs and Help Points](https://www.mta.info/document/165061#page=4) where documented. At renovated sites the [2019 photo survey](https://erausa.org/pdf/bulletin/2010s/2019/2019-03-bulletin.pdf#page=1) shows how entrance maps, fare-area information and platform displays serve different stages of the walk.

For each visible unit, record the complex, level, platform face, nearest column or stair, distance along the platform, offset from the edge, mounting height, viewing direction, image date and source. Store unknown positions as null. A paired display can share a cabinet and still need two independent faces.


## Source index

- [MTA · Stations](https://data.ny.gov/Transportation/MTA-Subway-Stations/39hk-dx4f)
- [MTA · Entrances and exits, 2024](https://data.ny.gov/Transportation/MTA-Subway-Entrances-and-Exits-2024/i9wp-a4ja)
- [MTA · Elevator and escalator inventory](https://data.ny.gov/Transportation/MTA-Subway-Elevator-and-Escalator-Asset-Inventory/94fv-bak7)
- [MTA · Permanent art catalog](https://data.ny.gov/Transportation/MTA-Permanent-Art-Catalog-Beginning-1980/4y8j-9pkd)
- [MTA · Track geometry and stationing in feet](https://catalog.data.gov/dataset/mta-dos-track-linear-referencing-system-lrs)
- [NYCSubway.org · Line maps](https://www.nycsubway.org/wiki/New_York_City_Subway_Track_Maps)
- [NYCSubway.org · IND tile survey](https://www.nycsubway.org/wiki/IND_Station_Tile_Colors)
- [Candy Chan · Station drawings](https://www.projectsubwaynyc.com/complexes)
- [Candy Chan · 3D viewer](https://www.projectsubwaynyc.com/3d-models/)
- [Wikipedia contributors · Station index](https://en.wikipedia.org/wiki/List_of_New_York_City_Subway_stations)
- [Wikipedia · CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
