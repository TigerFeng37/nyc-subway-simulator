# Rockaway Beach from the A train

The open ocean is easiest to see from the west end of the Manhattan-bound platform at **Beach 44 St–Frank Av**. Look southwest over the ends of the tracks toward the concrete boardwalk. The nearest break in the dunes leads to the beach, with stone groins extending beyond the sand. At **Beach 36 St–Edgemere** the water appears as a thinner band beyond the open lots. Look east for P.S. 106 and south for the Atlantic.

| Station | Platform | In-game view | Bearing | Vertical field of view |
|---|---|---|---:|---:|
| Beach 44 St | Manhattan-bound | Rockaway Beach | 211° | 23° |
| Beach 44 St | Manhattan-bound | Coastal Conservation Center | 189° | 20° |
| Beach 44 St | Far Rockaway-bound | Coastal Conservation Center | 171° | 23° |
| Beach 36 St | Manhattan-bound | Edgemere | 108° | 22° |
| Beach 36 St | Manhattan-bound | Lighthouse Elementary | 101° | 16° |
| Beach 36 St | Far Rockaway-bound | Atlantic Ocean | 177° | 16° |

## Photographs and dates

- [A train approaching Beach 44 St](https://commons.wikimedia.org/wiki/File:R42_Last_Run_2_12_20_%2849526427828%29.jpg) places the water to the left of the tracks looking west. The [Far Rockaway-bound platform](https://commons.wikimedia.org/wiki/File:Beach_44th_Street_-_Mott_Avenue_Bound_Platform.jpg) shows the green posts, square wire and abbreviated station sign. The model retains that screen in front of the view.
- The [earlier view at Beach 36 St](https://commons.wikimedia.org/wiki/File:Beach_36_Street_sign_vc.jpg) shows the ocean and low dune vegetation. [A May 2026 platform photograph](https://commons.wikimedia.org/wiki/File:Beach_36th_Street_Edgemere_td_%282026-05-13%29_23b.jpg) shows a screen, construction and open water. The model follows this later stage. [Arverne East’s updates](https://www.arverneeast.com/news) describe excavation and foundation work that month.
- [The school from the train platform](https://commons.wikimedia.org/wiki/File:Beach_36th_Street_Edgemere_td_%282026-05-13%29_32_-_PS_106_Lighthouse.jpg) and [a closer view](https://commons.wikimedia.org/wiki/File:Beach_36th_Street_Edgemere_td_%282026-05-13%29_31b_-_PS_106_Lighthouse.jpg) establish the paired windows, stone surrounds, red doors, flag, chimney, yard, street and temporary fencing. [NYC Public Schools](https://www.schools.nyc.gov/schools/Q106) places the school at 180 Beach 35 Street.
- [WXY’s building description](https://www.wxystudio.com/projects/coastal_conservation_center) and [architectural photographs](https://www.gooood.cn/arverne-east-nature-preserve-and-welcome-center-by-wxy-architecture-urban-design.htm) informed the center’s cedar screen, roof overhang, twin solar arrays and porch. [Arverne East](https://www.arverneeast.com/components) describes the 35-acre preserve, paths and raised floor. [The design team’s interview](https://commercialobserver.com/2024/06/arverne-east-welcome-center-design/) confirms the sightline across Edgemere Avenue.

## Placement and limits

All heights are in metres above NAVD88. The scene follows the surveyed east/south grid at Beach 44 St, with a single correction for the 2.2 m local street datum. [New York State aerial imagery](https://orthos.its.ny.gov/arcgis/rest/services/wms/Latest/MapServer) informed the street, path junctions, boardwalk, beach and groin locations. Only the two matching [NYC building footprints](https://data.cityofnewyork.us/d/5zhs-2jue) are replaced.

| Element | Model elevation | Basis |
|---|---:|---|
| Beach 44 St railhead and eye | 10.40 and 13.144 | Route profile, platform and standing passenger |
| Beach 36 St railhead and eye | 10.00 and 12.744 | Same method at Edgemere |
| P.S. 106 roof and high vent | 19.5 and 26.75 | Rounded from [USGS lidar](https://portal.opentopography.org/usgsDataset?dsid=NY_NewYorkCity) |
| Center porch | 4.88 | Published 16 ft design height interpreted as an elevation |
| Center roof and high solar rail | 9.23 and 11.57 | Estimated from architectural photographs |
| Boardwalk | 4.56 | Approximate deck above restored sand |
| Atlantic surface | 0 | Reference plane with animated waves and breaking crests |

The lidar predates the welcome center. The [NYC Parks project description](https://www.nycgovparks.org/pagefiles/68/2_RockawayBoardwalkEA_1_Project_Description.pdf#page=16) informed a typical 40 ft deck and proposed 120 ft light spacing. The model simplifies the dune relief, trail edges, vegetation, worksite layout, street furniture, window lighting and seasonal shoreline changes. It represents one stage of construction. No photographs or point clouds ship with this scenery.

The camera checks cover both platforms at both stops, with the train present and between trains, in daylight and after dark. Run `node --test tests/bay-lookouts.test.mjs` to check walking clearance, sightlines to the water and landmarks, heights, light transitions, mesh cost and resource cleanup.
