# Outdoor station heights

The atlas classifies 213 stop IDs as outdoor. Queensboro Plaza shares a single survey between the BMT and IRT IDs, leaving 212 entries in [the runtime table](../../src/data/nyc-outdoor-elevations.json). Each row holds a representative street elevation in metres above NAVD88 and the railhead's height above that street. A negative second value indicates a cut. Optional fields give the source and the vertical separation of stacked decks. The platform, the rider's eye and the running surface of the rail all have different heights.

| Station | Street, m NAVD88 | Railhead over street | Railhead, m NAVD88 |
| --- | ---: | ---: | ---: |
| Astoria Blvd | 10.9 | 8.2 m | 19.1 |
| Queensboro Plaza, upper | 7.3 | 13.6 m | 20.9 |
| Queensboro Plaza, lower | 7.3 | 8.6 m | 15.9 |
| Smith–9 Sts | 2.1 | 26.82 m | 28.92 |
| W 8 St–NY Aquarium, upper Q | 2.0 | 12.5 m | 14.5 |
| W 8 St–NY Aquarium, lower F | 2.0 | 7.0 m | 9.0 |

Smith–9 Sts has a published measurement of **87.5 ft from street to rail base**. Both the [transit inventory, p. 62](https://www.laguardiawagnerarchive.lagcc.cuny.edu/FILES_DOC/WAGNER_FILES/06.021.0058.060284.11.PDF#page=62) and the [November 2003 ERA Bulletin, p. 1](https://erausa.org/pdf/bulletin/2000s/2003/2003-11-bulletin.pdf#page=1) identify this datum. The 26.67 m dimension ends 0.15 m below the top of the [rendered rail](../../src/scene/way.ts). The B Division floor adds 1.134 m, giving a walking surface 27.954 m above the modeled street. Ninth Street holds its own elevation over the canal as the track starts descending toward Carroll Street.

## Survey method and limits

The [offline script](../../scripts/nyc-stations/elevations.py) uses the [USGS 3DEP NY NewYorkCity point cloud](https://portal.opentopography.org/usgsDataset?dsid=NY_NewYorkCity) from the [public EPT archive](https://registry.opendata.aws/usgs-lidar/). [NOAA's 2013–14 survey metadata](https://www.fisheries.noaa.gov/inport/item/49891) documents NAVD88 elevations in metres. Street heights use the median of classified ground returns on the two flanks of the station. Where a viaduct, steep hillside or adjacent rail cut biases this sample, the script selects a smaller area by the street or entrance.

[MTA DOS track geometry](https://data.ny.gov/d/dyuj-5if7) locates the running tracks in plan. The script samples strips along the track centers, finds the densest 35 cm band and takes the median elevation within that band. It adds the modeled 0.17 m tie-to-railhead offset. At stations obscured by trains or roofs, the script uses exposed ends or a secondary peak supported by the adjacent platform and approaches. SIR uses paired strips on the GTFS alignment because the DOS layer omits that railway.

- **204 sites, 205 stop IDs** use point-cloud rail estimates from the exposed station tracks. Heights are rounded to a decimetre. Survey age, train and canopy occlusion, ballast, track gradients and changes in street level can produce larger errors. Arthur Kill opened after the survey, so its sample describes the existing alignment.
- **Pelham Parkway on White Plains Road** uses [MTA escalator rises](https://data.ny.gov/d/94fv-bak7). ES122 rises 5.08 m from the street and ES123 rises 3.518 m to the Manhattan platform. The railhead is 7.501 m above the street.
- **Smith–9 Sts** uses the historic dimension in [the atlas](../../src/nyc-atlas.ts). The physical viaduct slopes along the station. A single representative level keeps train and platform geometry aligned.
- **Pelham Bay Park and Parkchester** use [MTA elevator rises](https://data.ny.gov/d/94fv-bak7). EL121 and EL122 total 29 ft 6 in from Amendola Plaza to the terminal island. EL521 and EL522 both rise 28 ft 2¾ in at Hugh J Grant Circle. Subtracting the 1.097 m IRT platform height gives rail heights of 7.8946 m and 7.50725 m above those entrances. The street elevations still come from the terrain survey.
- **Canarsie–Rockaway Pkwy, Botanic Garden and Pelham Pkwy on the Dyre Avenue line** have an `interpolated` flag. The first two interpolate across the covered center from exposed track at either end. Pelham uses the north portal, 580 m from the mark, and the exposed track at Morris Park, 674 m south. This longer interval makes its estimate especially uncertain.
- **St George** has an `approach` flag. The track bed appears through an opening 132–142 m south of the covered terminal. The model carries that height back to the platform and uses the bus deck above as its street reference.
- **Queensboro Plaza** has an upper track bed near 20.675 m NAVD88. The upper deck blocks the center of the lower track from above. The script samples gaps 65–92 m from the station mark at each end, excluding the sloping approaches. The eastern and western samples contain 14 and 26 returns in the lower band. Their medians are about 15.64 m and 15.79 m. Giving the ends equal weight yields an estimated **5.0 m deck separation** after rounding. Stairs, elevator landings, bents and both divisions use the same estimate. The lower level is less certain than the upper one.
- **W 8 St–NY Aquarium** has two distinct track beds in the central 130 m. The upper bed is at 14.36 m NAVD88. Sampling the band 4.6–8 m below it excludes the lower platform and resolves the lower bed at 8.86 m. The **5.5 m separation** controls both running levels, the neighboring tracks on the approach from Stillwell Av, the decorative upper deck seen from the F and the stairs between levels.
- **Route profiles** share a vertical reference across services and directions. The [grade solver](../../src/nyc-grades.ts) gives exposed and published levels greater weight than interpolations and allows up to 4.2% average grade on their approaches. The eased curve stays below 5%. The solver can move a constrained station and its street together, preserving the local clearance. The Gowanus and Broadway water planes use zero on the scene datum. They do not simulate tides.

## Independent check

The [2017 NYC Topobathy survey](https://www.fisheries.noaa.gov/inport/item/64728) provides a second set of returns for comparison. The [NOAA point cloud](https://noaa-nos-coastal-lidar-pds.s3.amazonaws.com/entwine/geoid18/9306/ept.json) uses NAD83(2011) UTM zone 18N (EPSG 6347) horizontally and NAVD88 metres vertically. Reproject the station footprints and track masks into this coordinate system before comparing samples. The runtime table still comes from the earlier survey.

At Aquarium the 2017 track beds measure 14.36 m and 8.85 m, again giving 5.5 m after rounding. At Queensboro Plaza the upper bed is at 20.68 m. The eastern and western lower-deck windows contain 1,369 and 451 returns with medians of 15.67 m and 15.72 m, confirming 5.0 m of separation. At Astoria Blvd the 2017 bed measures 18.86 m and the exposed platform is near 20.15 m. At Smith–9 Sts, 20 m samples from the platform ends through the center range from roughly 28.1 to 29.7 m at the bed. That slope explains why the single published clearance does not match every point along the stop.

## Approach scenery

On the Manhattan and Williamsburg bridges, [streetHeight](../../src/nyc-land.ts) blends the adjoining street into the space below the deck over the first and last 180 m of the modeled span. The water elevation and rail profile stay independent of this blend. At Queensboro Plaza the street remains at 7.3 m beneath the station, 280 m toward Queens and 240 m toward Manhattan on the IRT or 620 m on the BMT. The next 100 m on each side ease into the surrounding street.

The [BMT approach west of Queensboro Plaza](../../src/nyc-plaza.ts) starts its descent earlier in the simulator to meet the modeled 60 St tunnel ramp within the grade limit. About 185 m west of the station mark, the 2017 track-bed samples suggest railheads near 15.9 m and 20.9 m NAVD88. The simulated rails are roughly 3.2 m lower there. This approximation affects the approach beyond the platform. The station itself retains the measured levels.

North of Smith–9 Sts, the same point cloud shows the descending track bed in daylight through the open cut about 650 m from the station mark. The upper surface closes over it between 650 m and 660 m, just short of 2 Place. The F, F express and G use a shared [portal](../../src/nyc-journey.ts) at 650 m in either direction. The portal controls visibility and tunnel acoustics. The rail profile and speed limit are unchanged.

To check this stretch, sample the F22 alignment with the script's `station` offsets of −100, −300, −500 and −700 m. In 10 m sections, compare classified ground within 12 m of the centerline with ground 14–35 m either side. Once the descending track reaches the cut, use the street on the flanks. The central ground classification can include the track itself. The street rises from roughly 5.3 m NAVD88 near Huntington Street to 8.6 m near Luquer Street and 12.9 m 560 m north of the station. The model holds Ninth Street through the Gowanus crossing and fits a gradual rise to those samples, then joins the street at Carroll St. The simulated rail remains level along the platform and differs from the real grade near the portal.

## Regeneration

Use Python 3.11+ with NumPy, Shapely 2, pyproj, pyogrio, requests and `laspy[lazrs]`. Extract [the MTA track archive](https://data.ny.gov/download/dyuj-5if7/application/x-zip-compressed) into `artifacts/station-work/` so it contains `Subways_Track_LRS.gdb`. The May 2026 geometry was used for this table.

```sh
python scripts/nyc-stations/elevations.py
node --test tests/nyc-elevations.test.mjs tests/nyc-citywide.test.mjs tests/nyc-bridges.test.mjs tests/outdoor-station.test.mjs tests/nyc-ground-clearance.test.mjs tests/nyc-sign-plaza.test.mjs tests/silvercup-studios.test.mjs
```

The script caches the intersecting USGS octree tiles in `artifacts/station-work/rail-lidar`. Allow about 1 GB for a fresh cache. Use `--cache`, `--gdb` and `--output` to override the defaults. Compare the generated table with the previous one after changing any survey source, especially the secondary peaks, sloping beds and entrance windows. Only the small JSON table is used at runtime.
