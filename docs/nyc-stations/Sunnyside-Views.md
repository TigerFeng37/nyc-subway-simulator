# Sunnyside from the elevated 7

## Where to look

At **33 St–Rawson St**, walk to the western end of the local platform. The tracks curve to the right toward Sunnyside Yard. The Empire State Building appears through a gap to the left of the Long Island City towers. The Manhattan-bound side gives the clearest view of the spire. The opposite side puts all three tracks between the observer and the rounded white roof of CityView Racquet Club.

Compare the [view of the curve with an approaching 7](https://commons.wikimedia.org/wiki/File:33rd_Street_Rawson_View_004.jpg), [Long Island City towers from the platform](https://commons.wikimedia.org/wiki/File:Long_Island_City_skyline.jpg) and [2024 platform photographs](https://www.chelseascorner.org/index.php/2024/09/06/33rd-rawson-st-s-line-7/). The [Rawson presets](../../src/scene/sunnyside-lookouts.ts) face 275.3° for the Empire State Building, 286° along the curve and 290° for the towers and rooftop courts. The smoothed alignment changes the apparent sweep of the curve.

At **46 St–Bliss St**, the vista stretches along Queens Boulevard toward the next station, 40 St–Lowery St. Look west from the Manhattan-bound side for the broadest view of the traffic. On the opposite platform the boulevard lies to the left of the tracks as in [Christopher Esposito's sunset photograph](https://www.flickr.com/photos/cesposito2035/54121861257/). The [night views from 46th Street](https://www.bridgeandtunnelclub.com/bigmap/queens/sunnyside/night/) and [view from 40th Street](https://commons.wikimedia.org/wiki/File:View_of_the_Manhattan_skyline_from_Sunnyside,_Queens,_NY_2017-04-01.jpg) show the changing relationship of the tracks and skyline. Newer Long Island City towers screen much of Midtown. From Bliss the top of the Empire State Building just clears the nearer roofs.

## Platform heights

The [station survey](Station-Elevations.md) supplies the street and rail heights in metres NAVD88. The modeled floor is 1.097 m above the running surface. The standing eye adds 1.61 m. The three decimal places below describe the calculated camera position. The rail estimates are rounded to the nearest decimetre.

| Station | Street | Rail | Eye | Viewpoint west of station centre |
| --- | ---: | ---: | ---: | ---: |
| 33 St–Rawson St | 15.0 | 24.4 | 27.107 | 88.56 m |
| 40 St–Lowery St | 25.5 | 35.1 | 37.807 | — |
| 46 St–Bliss St | 26.4 | 35.5 | 38.207 | 89.26 m |

The [tests](../../tests/sunnyside-lookouts.test.mjs) check both walking surfaces and clearance past the ends of a stopped eleven-car train. The surveyed Empire State Building footprint is about 4.55 km from the Rawson positions and 5.62 km from Bliss.

## Queens Boulevard and the rooftop courts

[City roadbed polygons](https://data.cityofnewyork.us/d/i36f-5ih7) show two carriageways flanking a broad median. Sections perpendicular to the local track at 25 m intervals place the inner curb about 10.7 m and the outer curb about 25.9 m either side of the rail alignment. [NYC DOT's 2024 plans](https://www.nyc.gov/html/dot/downloads/pdf/queens-blvd-roosevelt-ave-skillman-ave-jun2024.pdf#page=18) and [completed project description](https://www.nyc.gov/html/dot/html/pr2024/complete-queens-boulevard-redesign.shtml) informed the three through lanes, floating parking, painted buffer and green bicycle lane. The [lane model](../../src/scene/queens-lanes.ts) uses one representative section through the straight part of the avenue. Median parking follows the pattern in the [parking lot survey](https://data.cityofnewyork.us/d/7cgt-uhhz). Junctions, parking occupancy and gates are simplified. [Moving traffic](../../src/scene/queens-boulevard.ts) follows the modeled grade and signal cycle. Counts, departure times and vehicle types are procedural.

The [CityView model](../../src/scene/cityview-club.ts) uses the [building footprint survey](https://data.cityofnewyork.us/d/5zhs-2jue) and [2017 NYC point cloud](https://www.fisheries.noaa.gov/inport/item/64728). Its local origin is 4816.5 m east and −1196 m south in the city projection. The factory's long axis points 8.58° east of north. The main roof sits near 26.2 m. For the two curved roofs, sample local east offsets −5 to 27.8 m and north ranges −67 to −34 m and −23 to 40 m. The 99th percentile returns are 38.12 m and 38.39 m NAVD88. The [club's current description](https://cityviewracquet.com/) confirms the inflated roofs. The mesh approximates the survey-era exterior, including its factory windows, service annex and panel seams. No photographs or raw point clouds are loaded at runtime.

Run `node --test tests/sunnyside-lookouts.test.mjs` to check the camera positions, skyline angles, roof heights, road grades, vehicle separation and resource cleanup.
