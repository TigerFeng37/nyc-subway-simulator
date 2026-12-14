# US Open grounds from Mets–Willets Point

Look south across Corona Yard. From the station center, Louis Armstrong Stadium is about 400 m away at bearing 178°. Arthur Ashe Stadium is about 541 m away at 193°. The two roofs line up briefly on the approach from Flushing. From 111 St, the white arch of Ashe appears through the trees first.

## Sightline checks

- [A 2022 platform photograph](https://commons.wikimedia.org/wiki/File:Train_at_Mets%E2%80%93Willets_Point_station%2C_March_2022.JPG) shows a white roof arc above the opposite platform behind the train. [The center of the station](https://commons.wikimedia.org/wiki/File:Mets_Willets_Pt_td_%282018-07-15%29_td_05.jpg) has substantial obstructions. Use the open end for the widest view.
- [Corona Yard viewed from the pedestrian bridge](https://commons.wikimedia.org/wiki/File:New_York_City_Subway_Corona_Yard.jpg) confirms the order of the dark steel and terra-cotta façades behind the stored trains. [ROSSETTI’s elevated night photograph](https://uploads-ssl.webflow.com/624f15ea187d1a8c8739e2e1/64514945d7d714ebbecb6998_09_USTA_MasterPlan_2018_7434_web.jpg) shows more of the service elevations, the warm seating soffit, and the cool fabric overhead. Both photographs are from higher viewpoints than the subway platform.
- In-game checks used the open ends in both directions by day and after dark, plus views from rail height on both approaches. For a close check of the roof from a Flushing-bound train’s platform, use bearing 185°, tilt 2° and a 14° vertical field of view at the western end. A wider 23° lens from the other island shows Armstrong on the left and Ashe on the right. The train, roof and fence can obscure different parts as you walk.

## Placement and elevations

The model uses the simulator’s east/south grid in metres. The court grid points 23.72° west of north. The center of Ashe lies at (12058.5, −1657.5), with Armstrong 176 m across and 61 m up the court grid. [New York State orthoimagery](https://orthos.its.ny.gov/arcgis/rest/services/wms/Latest/MapServer) establishes corners, footprints and plaza layout. [NYC building footprints](https://data.cityofnewyork.us/d/5zhs-2jue) and the [NYC 3D building model](https://data.cityofnewyork.us/d/tnru-abg2) provide additional checks, including the long indoor hall, BIN 4539544.

All generated elevations use NAVD88 metres. The batch subtracts the local street datum once at station 702. [USGS lidar](https://portal.opentopography.org/usgsDataset?dsid=NY_NewYorkCity) predates the new roofs. It helps place the lower service terraces, top seating ring near 37.6 m and indoor hall roof. Published dimensions establish the canopy heights.

| Feature | Model elevation | Basis |
|---|---:|---|
| Arthur Ashe crown | 66.66 m | 4.18 m plaza plus 205 ft |
| Ashe outer canopy support | 49.90 m | 4.18 m plaza plus 150 ft |
| Louis Armstrong crown | 41.03 m | 3.23 m plaza plus 124 ft |
| Indoor Center ridge | 19.5–21.3 m | Sloping roof fit to the older survey |

The [USTA facility guide](https://s3.amazonaws.com/ustaassets/assets/1/15/2._2016_mg_facility_and_grounds.9.pdf#page=2) gives the Ashe height and 62,500 sq ft opening. [WSP](https://www.wsp.com/en-us/projects/arthur-ashe-stadium-roof) describes the eight independent supports. [A court-level photograph](https://commons.wikimedia.org/wiki/File:US_OPEN_2019_%2848667513066%29.jpg) shows the brick wall, mullions and diagonal bracing. [The architects’ roof collection](https://www.di.studio/experience/arthur-ashe-stadium-roof) and [aerial view](https://www.over-view.com/overviews/billie-jean-king-national-tennis-center) show how the two halves park at the sides.

For Armstrong, [Sports Business Journal](https://www.sportsbusinessjournal.com/Journal/Issues/2018/08/27/In-Depth/Renovation-by-the-numbers/) gives the overall height. [Geiger Engineers](https://geigerengineers.com/project/1552841705933/louis-armstrong-stadium) documents the 240 ft canopy trusses. [The design lead’s project photographs](https://www.di.studio/experience/louis-armstrong-stadium) show the end screens, stair cores and lighting. The stadium lettering faces the pedestrian plaza.

## Scope

The stadiums represent the completed 2018 layout with roofs parked open. The crown heights are approximate in that position. The [2026–27 Ashe work](https://www.usopen.org/amp/en_US/news/articles/2026-08-10/arthur_ashe_stadium_transformation_takes_shape_ahead_of_2026_us_open.html) and temporary tournament structures are omitted. The rear service bays, secondary venues, plazas, seats and stair flights are simplified for the view from the railway. The smaller courts sit near local grade to clear the solid terrain. Lights approximate a tournament evening and fade with the simulator’s daylight.

The scenery uses procedural geometry and generated materials. The photographs and point clouds served as references only. Run `node --test tests/willets-tennis.test.mjs` to check bearings, roof and court elevations, selective footprint replacement, clearance on the LIRR side, rendering cost and texture lifetime.
