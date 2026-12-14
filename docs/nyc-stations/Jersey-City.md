# Jersey City from Smith–9 Sts

From the open end of the upper Brooklyn viaduct, look northwest. The lower cluster to the left of Lower Manhattan is Jersey City. On the F platform a bearing near 334° and a vertical field of view of 23° frame both skylines. Pan left toward 324° for the stepped crown of 30 Hudson and the higher, narrower 99 Hudson just to its right.

## Survey checks

The [waterfront model](../../src/scene/jersey-city.ts) uses the same [east and south coordinates](../../src/city.ts) and NAVD88 datum as the NYC buildings. The following bearings and horizontal ranges use the station centre. They change as the player walks or rides. The roof column includes rooftop equipment where modelled.

| Landmark | Bearing clockwise from north | Range | Roof in metres NAVD88 |
| --- | ---: | ---: | ---: |
| Journal Squared 2 | 320.0° | 8.51 km | 257.2 |
| 30 Hudson, Goldman Sachs | 323.9° | 5.43 km | 243.7 |
| 99 Hudson | 324.8° | 5.68 km | 277.8 |
| Sable, formerly Jersey City Urby | 327.8° | 6.15 km | 220.3 |
| Ellipse | 335.7° | 7.00 km | 138.5 |

Two [USGS 3DEP tiles covering Exchange Place](https://www.sciencebase.gov/catalog/item/6aab3be11ba49b8ae256efed) and [southern Paulus Hook](https://www.sciencebase.gov/catalog/item/6aab3be41ba49b8ae256f001) supply laser returns over the roofs. To check the outlines, transform the points in NJ_NE6County_B23 K6D15 and the north edge of K7B3 to Web Mercator. Subtract the origin at 73.99° W and 40.735° N, scale horizontal distances by the cosine of the origin latitude and flip north to south. Convert the survey elevations from feet to metres. Horizontal slices through the high returns distinguish the faceted 99 Hudson roof from 30 Hudson's rounder shoulders. Their highest clear returns are near 278 and 244 m respectively. The [New Jersey orthophotos](https://maps.nj.gov/arcgis/rest/services/Basemap/Orthos_Natural_2020_NJ_WM/MapServer) provide street orientation and pier locations.

The shoreline uses a nominal 3 m lot grade. Inland groups use representative ground elevations from the USGS Elevation Point Query Service at [Journal Square](https://epqs.nationalmap.gov/v1/json?x=-74.061&y=40.732&units=Meters&wkid=4326&includeDate=false) and [Clifton Place](https://epqs.nationalmap.gov/v1/json?x=-74.064&y=40.721&units=Meters&wkid=4326&includeDate=false). On the plateau, the 230 m Journal Squared tower reaches about 257 m above the datum. Its greater distance makes it appear smaller than 30 Hudson.

## Geometry and limits

The [99 Hudson height](https://www.skyscrapercenter.com/building/99-hudson-street/1867) and [developer's waterfront photograph](https://99hudsonliving.com/wp-content/uploads/2021/08/Waterfront-view-of-99-Hudson.jpeg) informed the 271 m shaft, limestone band and crown. The [New Jersey State Library](https://dspace.njstatelib.org/items/f87d8101-724b-4e67-b4fa-0491a4c9885b) and [architect's project record](https://www.adamson-associates.com/project/30-hudson-street/) informed 30 Hudson's 238.1 m glass tower. Narrow equipment enclosures account for the higher laser returns.

[Concrete's design](https://concreteamsterdam.nl/projects/jersey-city-urby/) informed Sable's offset floors. The [Exchange Place Center description](https://dspace.njstatelib.org/items/f437c44b-1d15-45e2-a75d-638eeca48a68) identifies its projecting east bay and triangular fin. The model includes the topped-out forms of [50 and 55 Hudson](https://www.desimone.com/newsroom/50-hudson-street-tops-out). It uses the structural engineer's 400 ft estimate for 50 Hudson and omits construction cranes.

[Journal Squared](https://www.skyscrapercenter.com/complex/1034), [the Beacon](https://www.skyscrapercenter.com/complex/1293) and a [citywide height inventory](https://en.wikipedia.org/wiki/List_of_tallest_buildings_in_Jersey_City) informed the surrounding groups. Individual façades, setbacks, piers and street grades are approximate. Several lower buildings share a single volume. A buried skirt closes the far shore at shallow viewing angles. The scene uses one indexed mesh and the shared city lighting shader. It loads no additional imagery or point clouds.

Run `node --test tests/jersey-city.test.mjs` to verify the bearings, roof heights, setbacks, winding and geometry budget.
