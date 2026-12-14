# Silvercup Studios from Queensboro Plaza

On the upper platform, look west-northwest from the Manhattan end of the 7 track. A bearing near 283° frames the sign above the curved Flushing Line. The red faces look across the East River. The reverse letters, open steel frame and diagonal braces face the station. The different view from a passing car follows from the depth of the model.

## Survey and placement

The [main lot](https://www.silvercupstudios.com/main/) and the [studio plan on page 11](https://www.silvercupstudios.com/wp-content/uploads/2025/03/SCS-Brochure-1.pdf#page=11) distinguish the taller former bakery from the low sound stages. The footprints come from [NYC Building Footprints](https://data.cityofnewyork.us/d/5zhs-2jue). The [NYC 3-D Building Model](https://data.cityofnewyork.us/d/tnru-abg2) supplies the setbacks and roof masses for BIN 4005076 and BIN 4005075. The model replaces those two records and a separate railway tower footprint above the roadway near the station.

The [site generator](../../src/scene/silvercup-studios.ts) locates the lot at projected east 3905.25 m, south −1813.25 m in the game's [local projection](../../src/city.ts). Local X points northeast up 22nd Street and local Z points southeast. The vertical datum is NAVD88. The studio and bridge use the same offset from the [station's street elevation](Station-Elevations.md). Riding on the lower track changes the eye level without shifting the sign or its supports.

| Feature | Approximate elevation in metres NAVD88 |
| --- | ---: |
| Street by the bakery | 5.8 |
| Street at Queensboro Plaza | 7.3 |
| Upper railhead at the station | 20.9 |
| Main office roof | 28.5 |
| Top of the hipped railway tower roof | 28.8 |
| 22nd Street coping | 29.6 |
| Access room below the sign | 31.4 |
| Twin cooler units | 32.3 |
| Stair tower roof | 38.3 |
| Smaller STUDIOS lettering | 36.8–38.6 |
| Top of the rooftop sign rack | 48.3 |

The reference measurements use the [USGS 3DEP New York City point cloud](https://portal.opentopography.org/usgsDataset?dsid=NY_NewYorkCity) and [New York State orthophotos](https://orthos.its.ny.gov/arcgis/rest/services/wms/Latest/MapServer). In the site frame the highest sign returns cluster along a line from X −17.7 to +27.8 m near Z −3.3 m. Another band near Z −1.5 m locates the rear of the steelwork. The [City Planning Commission report, page 30](https://www.nyc.gov/assets/planning/download/pdf/about/cpc/060326.pdf#page=30) gives the main lot sign as 150 by 32 feet. The model uses these dimensions for the large lettering and fits the secondary row separately.

The [bakery façade](../../src/scene/silvercup-bakery.ts) uses a continuous brick pattern over all four floors. The 22nd Street bays have different combinations of double-hung sashes, glass blocks and filled openings. Sill stains and the darker base follow the brickwork. The [roof](../../src/scene/silvercup-roof.ts) locates the twin cooling units above the 22nd Street wall between X 1.5 and 7.5 m. A lower room lies between X 9.4 and 17.3 m, beneath the rack. The two roof levels and locations follow clusters of laser returns. The membrane texture includes contact shadows for the truss footings, equipment and projector supports.

The [sign geometry](../../src/scene/silvercup-sign.ts) uses hand-drawn curves, open counters, extruded returns and opaque rear panels. Raised brackets trace the cap rail. The galvanized lips catch light separately from the dark enamel edges. The [red front](https://commons.wikimedia.org/wiki/File:Silvercup_sign_20190519_130130.jpg), [rear from the platform](https://commons.wikimedia.org/wiki/File:R188_7_train_approaching_Queensboro_Plaza_June_2026.jpg) and [photographs from 22nd Street](https://www.bridgeandtunnelclub.com/bigmap/queens/lic/silvercupstudios/index.htm) informed the silhouette, window groupings and steel framing. Materials, nighttime light spill, individual panes, equipment and small members are procedural approximations. No photographs or point-cloud tiles are bundled with the site.

## Roadways and clearance

The [Queensboro Bridge](https://www.nyc.gov/html/dot/html/infrastructure/queensboro-bridge.shtml) appears to the right of the sign. The [approach](../../src/scene/silvercup-approach.ts) follows the [NYC street centerlines](https://data.cityofnewyork.us/d/inkn-q76z) and point-cloud cross sections. The 21st Street and Thomson Avenue inbound ramps run above one another opposite the studio at roughly 24.3 and 16.0 m. The [cantilever](../../src/scene/silvercup-cantilever.ts) uses sampled top chords, four tower positions and separate upper and lower decks over both channels of the East River.

The rail simulation smooths tight curves differently on each deck. On the lower 7 the approaches shift up to 9.6 m toward the lot and the southwest roadway drops by up to 2.93 m to pass under the tracks. Along the Broadway approach the upper ramps move by up to 12.3 m and the lower arterial by up to 20.6 m to leave room for the descending N/W tracks. The site and river spans retain their surveyed positions. Traffic follows the adjusted approach curves with a repeatable starting distribution.

The red [tower at the Manhattan end](https://nycsubway.org/wiki/IRT_Flushing_Line) stands between the diverging upper tracks. Laser returns put its ridge near 28.8 m NAVD88. The [NYS orthophotos](https://orthos.its.ny.gov/arcgis/rest/services/wms/Latest/MapServer) show its hipped roof and the structure above the approach. [Old Structures Engineering](https://oldstructures.com/2024/07/26/twelve-years-undemolished/) documents the surviving steel of the former Second Avenue elevated connection. The [railway model](../../src/scene/silvercup-tower.ts) narrows the tower from the mapped 11.2 m footprint to 6.3 m and moves it 3.4 m toward the bridge to clear the simulated curves. The crew walkway is open in the simulation. The actual passage has a cover. The room layout, stair, lamps, windows, open steel bays and cable trays are scenic approximations.

Each ramp carries its own painted edges, surface joints, travel lanes and wheel wear. A raised median divides traffic on the lower approach. The [traffic model](../../src/scene/silvercup-traffic.ts) instances passenger cars and vans with tyres, wheels, headlamps and local contact shadows. Overhead shading is baked into the road surfaces. On the lower road the traffic loop ends under the old steelwork, before the simulator's rail supports enter the last hundred metres of pavement.

Run `node --test tests/silvercup-studios.test.mjs tests/nyc-elevations.test.mjs` to check placement, lighting, roof elevations, deck levels, moving traffic, resource cleanup and rail clearance. The clearance test samples all four running paths at two-metre intervals through the junction, including the adjacent service in both directions on the 7, 7X, N and W.
