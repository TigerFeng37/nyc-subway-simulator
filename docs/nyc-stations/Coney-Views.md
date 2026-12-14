# Views from Stillwell Avenue and West 8 Street

## From the train shed to the boardwalk

The south end of the Q island at Stillwell Avenue frames the Wonder Wheel between the curving Brighton and Culver tracks. The [city's visual resources study, figure 8-13, view 24](https://www.nyc.gov/html/oec/downloads/pdf/dme_projects/08DME007K/FEIS/08DME007K_FEIS_08_Urban_Design_and_Visual_Resources.pdf#page=15) shows this view from the station. The wider Brighton & Culver view turns left along the curve toward the Cyclone. The F island sees the same scene from about 15 metres farther west.

From the open north end, look back at the photovoltaic roof. The [designer's photographs](https://www.kisscathcart.com/pdf/K%2BC_projects_letter_June2016.pdf#page=13) and [platform and shed photographs](https://commons.wikimedia.org/wiki/Category:Coney_Island_%E2%80%93_Stillwell_Avenue_platforms_and_shed) show how daylight enters over the four islands. On the D, the view north follows Stillwell Avenue toward the distant Manhattan skyline. Both the N and D look across the approach tracks toward the yard and the Belt Parkway. The D's southward view across the F tracks is reserved for the between-trains setting.

At West 8 Street, use the Manhattan-bound upper Q platform for the clearest views. The [Wavewall station photographs](https://culturenow.org/site/wavewall-mta-nyct-west-8th-st-new-york-aquarium-station) and [West 8 Street station profile](https://www.atlasobscura.com/places/west-8th-street-ny-aquarium-subway-station) show the relationship between the elevated platforms, Surf Avenue and the amusement district. Turn west toward the Parachute Jump or south across the aquarium parking lot toward the Atlantic. On the lower F, the girders carrying the Brighton tracks frame the rides.

## Camera heights

All presets use a 1.61 m eye height above a walking surface 1.134 m above the railhead. The [elevation survey](Station-Elevations.md) gives the West 8 Street levels a 5.5 m separation, confirmed in both the 2013–14 and 2017 point clouds. Stillwell's canopy limits returns from the covered tracks. Its modeled rail height is based on the exposed approach. The table gives elevations in metres NAVD88 and camera bearings clockwise from north.

| Boarding platform | Rail | Eye | Selected sightlines |
| --- | ---: | ---: | --- |
| Stillwell Av, Q | 9.1 | 11.844 | Wonder Wheel 151°, train shed 172° |
| Stillwell Av, F | 9.1 | 11.844 | Wonder Wheel 149° |
| Stillwell Av, D and N | 9.1 | 11.844 | Stillwell Avenue 353° from D, yard approach 356° from N |
| West 8 St, Manhattan-bound Q | 14.5 | 17.244 | Cyclone and Wonder Wheel 210°, Parachute Jump 242°, ocean 179° |
| West 8 St, Manhattan-bound F | 9.0 | 11.744 | Luna Park 228° |

The [camera presets](../../src/scene/coney-lookouts.ts) use actual walkable points on each active platform. The bearings center the compositions and may differ from the precise bearing to an individual ride. The positions, optics and timing of passing trains are illustrative. The [junction and waterfront notes](Coney-Island.md) explain how the shared scenery is placed.

## New York Aquarium parking

The [aquarium's directions](https://nyaquarium.com/plan-your-visit/getting-here) identify the Surf Avenue entrance. The [parking geometry](../../src/scene/aquarium-lot.ts) follows the two visitor lots in [NYC Planimetrics](https://data.cityofnewyork.us/d/7cgt-uhhz) and the separate entrance drive in the city's [roadbed outlines](https://data.cityofnewyork.us/d/i36f-5ih7). The outlines are simplified in the same east and south coordinates as the terminal. Median classified ground returns in the [2017 NYC survey](https://www.fisheries.noaa.gov/inport/item/64728) give 2.38 m for the western lot and 1.88 m for the eastern lot.

The [New York State orthophoto](https://orthos.its.ny.gov/arcgis/rest/services/wms/Latest/MapServer) informed the angled eastern bays, straight western rows, planted breaks, gate booths and service court. Paint, vehicles, lighting, tree heights and occupancy are procedural approximations. A shared pavement map holds the stripes. Cars use the existing instanced street fleet. No aerial or platform photograph is included in the scene.

Run `node --test tests/coney-lookouts.test.mjs` to check the walking positions, station-mesh sightlines, stopped-train clearance, angles to the rides, parking boundaries, vehicle separation and release of the lot's materials.
