# Hunters Point Av · 7

The last few metres of the Flushing platform already see daylight. The mouth is 94.325 m east of the stop reference. On the other side of the portal the train passes a scissors crossover in the open cut, rises onto steel girders at 234.72 m and curves over the Arch Street yard toward Court Square. Both 7 and 7X use the same rails and station.

## Station

Four stairs in opposing pairs lead to one paid crossover east of the middle of the platforms. At the angled boundary with the 49 Avenue passage there are ten turnstiles, a booth, a gate and a ticket machine. The west stair of that passage is toward 21 Street and two further stairs are by the LIRR. All seven stairways and all ten released turnstile lanes can be walked. A walk to Hunterspoint Avenue on the LIRR requires leaving the subway.

The tile piers have small HP initials and the wall has larger punctuated H.P. monograms, bronze bands with blue diamonds, white field tiles and serif HUNTERS ◆ PT. ◆ AVE. tablets. The crossover has a new abstract glass-tile design inspired by the geometry and colours of Tricia Keightley's 2012 installation. No image files from the references are shipped.

## References

- [Station layout](https://en.wikipedia.org/wiki/Hunters_Point_Avenue_station), [IRT Flushing Line](https://www.nycsubway.org/wiki/IRT_Flushing_Line), [MTA entrances](https://data.ny.gov/d/i9wp-a4ja) and [station inventory, MRN 463](https://data.ny.gov/d/6yjv-fk7g) for the two side platforms, fare control and street connections.
- [Tile tablet](https://commons.wikimedia.org/wiki/File:02-Hunters_Point_Avenue%3B_IRT_Flushing.jpg), [piers and ceiling](https://commons.wikimedia.org/wiki/File:01-Hunters_Point_Avenue%3B_IRT_Flushing.jpg), [Flushing platform](https://commons.wikimedia.org/wiki/File:Hunters_Point_Avenue_-_Flushing_bound_platform.jpg), [crossover art](https://commons.wikimedia.org/wiki/File:04-Hunters_Point_Avenue%3B_IRT_Flushing.jpg) and [the artist](https://art.state.gov/personnel/tricia_keightley/) for the station finishes.
- [49 Avenue stairs](https://commons.wikimedia.org/wiki/File:Entrance_to_Hunters_Point_Avenue_station_from_49th_Avenue%2C_September_2018.JPG), [paired entrance](https://commons.wikimedia.org/wiki/File:Hunters_Point_Avenue_%287%29_entrances.jpg), [LIRR sign](https://commons.wikimedia.org/wiki/File:Hunterspoint_Avenue%3B_LIRR_Sign_in_front_of_IRT_Flushing_Bridge.jpg) and [LIRR platforms](https://commons.wikimedia.org/wiki/File:Hunterspoint_Avenue_station_from_49th_Avenue_%282%29%2C_September_2018.JPG) for the street.
- [Andrew Lynch's NYC subway track map](https://www.vanshnookenraggen.com/_index/docs/NYC_full_trackmap.pdf) for the active scissors and the abandoned connection west of the station. [Portal from the cut](https://commons.wikimedia.org/wiki/File:Hunters_Point_Av_from_outside_vc.jpg), [switchwork](https://commons.wikimedia.org/wiki/File:Hunters_Point_Avenue_station_tunnel_entrance.jpg), [aerial view](https://commons.wikimedia.org/wiki/File:Aerial_Photo_of_East_River_Tunnel_Portals.jpg) and [the Arch Street Shops](https://commons.wikimedia.org/wiki/File:Arch_Street_Shops_and_7_train%2C_September_2018.JPG) for sight lines and surrounding railway structures.
- OpenStreetMap contributors, [licence](https://www.openstreetmap.org/copyright). The [portal alignment](https://www.openstreetmap.org/way/25166041) and ways [220185428](https://www.openstreetmap.org/way/220185428), [220185420](https://www.openstreetmap.org/way/220185420) and [220185422](https://www.openstreetmap.org/way/220185422) locate the switchwork at 109.24–144.955 m.

## Limits and checks

The chainages are projections on the simulator's route. Stair widths and rises, the fare line, glazing, yard levels and the spacing of tile repeats are estimates. The eastern part of the yard is compressed. LIRR equipment, overhead lines, portals and shop tracks are scenery. Only the active subway tracks are modeled for travel. The old western connection is omitted. The street walk is bounded around the entrances.

Run `ATLAS_RAYS=1 node --test tests/nyc-hunters.test.mjs` for walks along the platform edges and up to each street entrance, headroom, grade continuity and railhead checks on both diagonals from both directions of service.
