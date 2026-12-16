# 14 Street–Union Square

The full-route station joins three different track grids. The staggered 4/5/6 islands retain the running curve, the two independent downtown gap-filler banks and the barred former local platforms. The L has one island. The N/Q/R/W have two. Transfers are continuous, with the upper Lexington gallery, two links from the L to the south ends of the Broadway islands, and the sloping Broadway mezzanine.

## Tracks

[Andrew Lynch’s track map, note 16](https://www.vanshnookenraggen.com/_index/docs/NYC_full_trackmap.pdf) distinguishes the former downtown layup from the surviving uptown siding. The [MTA DOS track network](https://catalog.data.gov/dataset/mta-dos-track-linear-referencing-system-lrs) locates the diamonds, and the [IRT station history](https://en.wikipedia.org/wiki/14th_Street%E2%80%93Union_Square_station#IRT_Lexington_Avenue_Line_platforms) describes the stacking tracks.

- MM133/135 connect the two downtown tracks after closed 18 Street. The old layup space has no rails.
- On the Astor Place side, the local curves around the siding. MM105/107 cross between the siding and the uptown express. The siding carries no timetable, stopping point or playable train.
- Q123/125 make a full scissors west of Third Avenue. The five greyed-out historic Broadway connections north of Union Square have no active rails in the model.

The switch centers and pitches are fitted to the game’s station references. Point lengths, easements and structural dimensions are approximate.

## Inside the station

[The MTA replacement program](https://www.mta.info/document/88326#page=3) identifies EL217 at the street, EL218 to the L and EL219/220 to the uptown and downtown Broadway platforms. All four elevators operate in both directions. The Lexington islands remain stairs only. The wide gate leads to a contained landing inside the Zeckendorf Towers entrance. Street doors and shop windows are the end of the model. ES257X and ES258X run in opposite directions. ES219 rises from the L.

[Equipment locations](https://data.ny.gov/d/94fv-bak7), [station amenities](https://data.ny.gov/d/6yjv-fk7g), [OpenStreetMap](https://www.openstreetmap.org/copyright) and [Jeremiah Cox’s gallery](https://subwaynut.com/ct/union_sqn4/p2.php) informed the access layout. The 37 turnstiles, two high gates, one open accessible gate and nine machines are distributed across the modeled control areas. The split between banks, the upper elevator rise and dimensions of the entrance room are estimates. [MTA reporting](https://www.mta.info/document/107546#page=26) and [NYPD Transit District 4](https://www.nyc.gov/site/nypd/bureaus/transit-housing/transit-district-4.page) informed the restroom and precinct fronts. Their precise locations along the mezzanine walls are approximate.

The [artist’s photographs](https://marymiss.com/projects/14th-street-union-square-subway-station/) and [MTA collection](https://www.mta.info/agency/arts-design/collection/framing-union-square) inform the ironwork finials, red reveals, preserved masonry, framed conduit and long ceramic band. Original drawings and geometry evoke selected fragments. The installation has many more individual frames than the game. The [IRT gallery and platform descriptions](https://www.nycsubway.org/wiki/IRT_East_Side_Line) supplement those views. The 32 stationary fan cages are paired over the platform aisles. Their individual mounting positions are estimated.

## Checks

Run the square, square-lifts and square-rails tests with `ATLAS_RAYS=1` for the six host directions, four cars, three escalators, gallery transfers, entrance headroom and rail contacts. The browser lift script accepts `EL217 EL218 EL219m EL220`. The legacy Union Square showcase retains its shorter circulation boundary.
