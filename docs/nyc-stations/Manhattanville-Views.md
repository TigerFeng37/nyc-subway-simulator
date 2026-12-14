# Manhattanville from 125 St on the 1

Walk to the south end of either platform and look along the tracks. The portal frames Broadway at the bottom of the view. On the right, the carillon of Riverside Church rises beyond the walk-ups, and Claremont Hall appears above Andersen Hall. On the left, the stepped roof of the Jewish Theological Seminary sits between the apartment towers and Columbia’s Northwest Corner Building. Compare the view from the [downtown platform](https://commons.wikimedia.org/wiki/File:125th_Street_Station_View_016.jpg) with the [view from across the tracks](https://commons.wikimedia.org/wiki/File:125th_Street_Station_View_001.jpg). The shift in alignment as you cross Broadway is a useful check on the distances.

The [north end](https://commons.wikimedia.org/wiki/File:Downtown_1_train_at_125th_Street_September_2025_2.jpg) faces the glass wings of the Jerome L. Greene Science Center on the left and the brick towers of Manhattanville Houses on the right. On the uptown platform the first car of a stopped train screens the lab. That lookout appears between trains.

## Platform and survey

Station 116 sits at east 2667.85 m, south −8975.68 m in the city grid. Broadway runs about 29° east of true north. Local offsets below are metres across Broadway toward the east and along Broadway toward uptown. The vertical datum is NAVD88. Street level here is about 9.1 m, the railhead is 24.4 m and the platform is 25.50 m. The walking eye sits 1.61 m above the platform, about 27.11 m above the datum.

The model combines [NYC building footprints](https://data.cityofnewyork.us/d/5zhs-2jue), [New York State orthophotography](https://orthos.its.ny.gov/arcgis/rest/services/wms/Latest/MapServer) and two samples from the [USGS NY_NewYorkCity lidar survey](https://s3-us-west-2.amazonaws.com/usgs-lidar-public/NY_NewYorkCity/ept.json). About 3.24 million points cover the station and southern skyline. Another 304,000 cover 3333 Broadway. For newer buildings the designer’s dimensions, city records and platform photographs supplement the older survey. The rounded values are estimates for the exterior profiles.

| Feature | Across | Along | Modeled elevation in metres |
| --- | ---: | ---: | --- |
| [Riverside Church](https://www.trcnyc.org/history/) | −153.7 | −553.6 | 155.2 stone roof, 162.6 pinnacles |
| [Andersen Hall](https://www.msmnyc.edu/campus/student-affairs/housing-residential-life/about-andersen-hall/) | −55.0 | −392.8 | 87.6 main ledge, 101.6 upper cap |
| [Claremont Hall](https://www.lendlease.com/media-centre/media-releases/lendlease-announces-completion-of-claremont-hall/) | −67.3 | −528.5 | 175.0, using the [published 466 ft height](https://newyorkyimby.com/2023/12/ramsas-claremont-hall-wraps-up-construction-in-morningside-heights-manhattan.html) |
| [Jewish Theological Seminary](https://commons.wikimedia.org/wiki/File:JTSA_122_Bway_jeh.JPG) | 34.3 | −453.8 | 51–54 ledges, 80.3 cupola |
| [Vandewater](https://newyorkyimby.com/2018/11/exclusive-the-vandewater-tops-out-385-feet-above-morningside-heights-at-543-west-122nd-street.html) | 116.5 | −435.8 | 146.2, using the published 385 ft height |
| [Teachers College, 528 Building](https://www.tc.columbia.edu/media/administration/vpfo/campus_map_25_v5.pdf) | 65.7 | −580.3 | 85.0 upper edge |
| [Columbia, Northwest Corner](https://operations.cufo.columbia.edu/content/northwest-corner-building) | 36.3 | −691.6 | 110.0 rooftop equipment |
| [600 West 125th Street](https://designconstruct.cufo.columbia.edu/content/600-w-125th-street) | −38.1 | −4.9 | 133.8 roof |
| [The Forum](https://news.columbia.edu/news/forum-new-meeting-and-discussion-facility-manhattanville-campus-now-open) | −24.4 | 44.4 | 26.5 parapet at the acute corner |
| [Greene Science Center](https://neighbors.columbia.edu/sites/neighbors.columbia.edu/files/content/JLG_Architectural_Fact_Sheet_June_2018.pdf) | −57.5 | 132.5 | 57.9 roof equipment, about 68.4 for the three flues |

## Visibility and detail

- The [Riverside tower](https://commons.wikimedia.org/wiki/File:Riverside_Church_Mar_2026_15.jpg) uses five diminishing sections, recessed stonework, paired lancets and a ring of pinnacles. The [campus side](https://commons.wikimedia.org/wiki/File:125th_Street_Station_-_55178651916.jpg) uses ribbed panels, external fins, glazed labs and the angled street frontage of [the Forum](https://commons.wikimedia.org/wiki/File:125th_Street_Station_View_008.jpg). The flue heights, glazing, night lighting and smaller rooftop details are visual estimates.
- The diagonal slabs of General Grant Houses, the balconies of [Morningside Gardens](https://www.ctaarchitects.com/morningside-gardens) and the three-wing plan of Manhattanville Houses follow the survey and [city neighborhood study](https://www.nyc.gov/assets/planning/download/pdf/applicants/env-review/manhattanville/03.pdf). The five slabs of [3333 Broadway](https://www.nyc.gov/assets/planning/download/pdf/applicants/env-review/manhattanville/09.pdf) step through roof levels of about 57, 81, 105, 121 and 105 m. The highest mechanical enclosure reaches about 138 m.
- Only the upper edge of the 528 Building at Teachers College peeks above the seminary. [Grant’s Tomb](https://grantstomb.org/overview/) lies farther west at local offsets −230.8 and −398.3. Its crown reaches about 86.6 m. Testing lines from both platforms against a one-metre grid of maximum lidar returns put the International House roof about 10 m above the sightline from the south end. The new tower at 600 West 125th blocks the view from the north end. The memorial keeps its ordinary city footprint and has no dedicated lookout.
- The model replaces only the city records that have a detailed counterpart. A shared sheet of 64 procedural window and masonry patterns supplies the facade mesh and its night mask. The scenery loads no reference photographs or lidar at runtime.
- The outer lanes, crossings, parked cars, trees and sidewalks extend from 11.94 to 23.37 m either side of the Broadway axis. They follow the shared street grade to meet the central road and the open cut. This smooth grade differs from local survey returns by a few metres in places, including near La Salle Street. The station and tunnel geometry keep their own profiles.

## Verification

Run `node --test tests/manhattanville-views.test.mjs`. The tests walk to each lookout in both directions, project five skyline targets into the main view and cast rays from the passenger eye through the local scenery. They also check tower elevations, track clearance, draw budget, lighting and disposal.

For the wide view, stand 77.6 m south of the station center. On the downtown side use a bearing of 211° with 5.8° upward tilt. On the uptown side use 212° and 6°. Both views use a 39° vertical field of view. The shorter Riverside Church and West 122nd Street views use this same walking position.
