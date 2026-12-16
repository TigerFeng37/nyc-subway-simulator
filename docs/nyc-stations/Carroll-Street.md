# Carroll Street on the IND Culver Line

Both sides of the station have F and G service. West is toward Coney Island or Church Avenue and east is toward Manhattan or Court Square. The diamond F passes on the two inner tracks. [Andrew Lynch’s track map](https://www.vanshnookenraggen.com/_index/docs/NYC_full_trackmap.pdf) shows the express tracks coming up between the local tracks at Carroll and the four-track curve toward the viaduct. There is no entrance on Carroll Street itself.

## Finding the crossover

The [Gowanus FEIS, chapter 14, figure 14-24 and page 14-49](https://www.bers.nyc.gov/assets/planning/download/pdf/applicants/env-review/gowanus/14-feis.pdf#page=74) guided the street exits, stairs and fare controls.

* At the north end, both [President Street entrances](../../src/scene/carroll-president.ts) open directly onto the platforms. The east side has three waist-high turnstiles, two high entry and exit gates, two high exits and two street stairs. The west side has a high entry and exit gate between two high exits and one street stair. You cannot change sides here.
* At the [south end](../../src/scene/carroll-place.ts), the platforms widen into an extra row of columns. Follow the signs for 2 Place and climb a short stair, P1 or P2. Turn toward the tracks and climb M1 or M2. Both meet at the paid crossover. The booth and three waist-high turnstiles face the 2 Place entrance on the west side of Smith Street.
* The landing on the east side has a separate pair of high entry and exit gates leading toward 2 Street. You can walk up to each of the four gate banks. The street flights beyond the gates are scenery.

The [November 2026 MTA station amenities inventory](https://data.ny.gov/d/6yjv-fk7g) agrees with the six regular and five high entry and exit lanes. There are also two modeled OMNY machines and eight Help Points. Equipment positions are estimates.

## Finishes and dimensions

[Jeremiah Cox’s station survey](https://www.subwaynut.com/ind/carrollf/index.php) includes the [widened platform and stair](https://www.subwaynut.com/ind/carrollf/carrollf5.jpg), the [concrete track bays](https://www.subwaynut.com/ind/carrollf/carrollf4.jpg) and the [green tablet with SECOND PL lettering](https://www.subwaynut.com/ind/carrollf/carrollf9.jpg). The [station tilework](../../src/scene/carroll-tile.ts) includes a light green band with dark borders, small CARROLL captions, framed name tablets and arrows to both ends. Square green piers and a narrow yellow stripe follow the platform edge.

The game uses [west](https://www.openstreetmap.org/way/903989650) and [east](https://www.openstreetmap.org/way/903989649) platform outlines from [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The platform span is 189.3 m. The regular aisles measure 4.78 m and 4.07 m across. The local model axis points toward President Street. The diagram does not give exact dimensions. Stair heights, gate order, column spacing, tile spacing, booth position and street returns are estimates. The model uses seven risers to the first landing at 1.16 m above the platform, then seventeen risers to the bridge at 4.01 m. The game draws its own surfaces and lettering. No reference images are bundled.

## Express grade

The [concrete arches, posts and lamps](../../src/scene/carroll-track.ts) span a trench between the two local tracks. [The running profile](../../src/nyc-disused.ts) keeps the express pair 5.4 m below local level as it leaves the separate tunnel under Bergen Street. The final 193 m of approach lift the rails to local height. The difference is about 2.64 m under the platform edge at President Street and zero from mid-platform south. The grade, clearance, 1.524 m post spacing and retaining wall heights are estimates fitted to the photographs and the track diagram. The same geometry serves trains on all four tracks. Only the outer two have boarding faces.

Run `ATLAS_RAYS=1 node --test tests/nyc-carroll-{street,grade}.test.mjs` to check walking in both directions, gate and track barriers, all four stair flights, local boarding, rail contact, the position of trains on adjacent tracks and the clearance through the north end of the station.
