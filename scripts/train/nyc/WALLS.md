# NYC subway car sides

`walls.py` constructs the metal sheets, cutouts, moving door leaves, trim and signs in metres. The NYCT elevations in `NYC-Rolling-Stock-Reference.pdf` establish the window counts and door rows where a drawing is available. The service photos in `NYC-Photo-Comparison.html` show the sign housings, window rails, finishes and transfers. All mesh geometry is generated locally.

## Window layout

Counts include the operator sash and exclude glass in the moving leaves. Read the sign position from the platform, looking at either side of the car. Count only the wide passenger windows when locating the sign.

| Series | Fixed windows per cab side | Per coach side | Narrow sashes | Signed window |
| --- | ---: | ---: | --- | --- |
| R62, R62A | 4 | 4 | Both ends | Rightmost |
| R68, R68A | 5 | 5 | Both ends | Leftmost |
| R46 | 4 | 3 | Cab end only | Leftmost |
| R142, R142A, R188 | 3 | 3 | Cab end on the cab car, opposite ends on the two walls of the coach | Rightmost |
| R143, R160, R160A, R160B, R179 | 4 | 3 | Cab end only | Leftmost |
| R211A, R211T, R211S | 4 | 3 | Cab end only | Leftmost |

The positions above identify the window containing the destination sign. Within the sign, the R62 and R68 families show the route disc to the left of the two rolls on the platform side. The inside face places it on the right. The R46 has a yellow LCD. The [five variants](SMEE.md) have distinct end sashes, plate frames and rain lips. The two map cases use a diagram of selected New York stations. The R62 and R62A also carry route strips on the ceiling equipment. See [the SMEE interior notes](INTERIOR-SMEE.md) for the poster racks and pocket frames.

The R68 has a vertical divider under the destination blind. The R68A leaves this pane clear. R143, R160, R179 and R211 operator sashes have a horizontal meeting rail. Only the R142 and R142A carry the burgundy fade either side of the first door. The R211 cab has a swept navy panel behind the fleet number and roundel.

## Geometry and animation

- The nominal fixed pane is **76.2 mm (3 in)** behind the interior lining, measured perpendicular to the side sheet. The user-supplied R211A 4060 interior shows the rolled white edge, broad metal return, separate glazing strip and recessed black rubber. The generator sweeps these sections continuously around the opening. The glass remains close to the outer skin. The narrow crew sash follows the local cab sweep. Sliding doors carry glass centred in their thinner leaves, with a vertical correction to the R211 fixed opening so the two sightlines stay level.
- R46, R68 and R68A picture windows have a second pair of openings below each sill. Each leads into a moulded fiberglass pocket with a horizontal ledge beside a transverse seat. The two pockets meet behind the back-to-back seats. On the R68 family the narrow end light beside the single priority pair retains its plain lower panel. Depth, flare, hardware and ledge dimensions are visual estimates.
- On the closed NTT ends the fixed windows beside the connecting door use the same 76.2 mm depth. The dimension is taken normal to each raked end wing, and along the car on the flat R211A and R211S end panels. The R211T uses the gangway opening here.
- All door openings have curved returns and straight thresholds. The estimated top corner radii are 135 mm on the R62 family, 116 mm on the 75-foot cars, 120 mm on the R142, R142A and R188, and 140 mm on the other B Division cars. At the sill, the radius tightens to 35 mm on legacy cars and 25 mm on the newer cars.
- On the R211 the first passenger door pair on each side of a cab car carries navy vinyl on its outer faces. The remaining pairs are stainless. Only the inside edges of the stationary left and right jambs carry the indicator strips.
- Read `generate.spec(code, cab).door_centres(side)` separately for each wall. The cab end is at negative Z. Left is −1 and right is +1.
- The [NYCT R142A diagram](https://images.cf.nycsubway.org/images/cars/sheet-r142a.jpg) shows one narrow end sash on each wall. The model uses a 4.96 m door pitch and a 0.43 m offset estimated from the drawings. Both cab sides have a longer front bay. The left wall of a coach reverses the door offset and places the narrow sash at positive Z.
- Moving leaves carry their glass, seals, kick plates, keyholes and notices. The grooves and jambs stay on the car. Two thin sheets enclose each windowless end pocket so the leaves can retract into the wall. The generator checks clearance between every framed opening and the adjacent sliding leaf.
- Each display fits inside the upper part of a wide opening. Legacy cars have two additional inward-facing destination signs sharing the same runtime artwork.
- `FIXED_LIGHT` gives each series' main window width, corner radius and narrow sash width. Deduct 76 mm from a framed width to obtain the clear glass width. `DOOR_LIGHT` and the shared profiles in `leaf_pair` specify the moving windows. `door_height` sets the clear opening independently of the animation pivot.
- The profile passes in `legacy.py`, `bdivision.py` and `r211.py` add family-specific details. See [DIMENSIONS.md](DIMENSIONS.md) for the origins of the body dimensions and door centres.

## R211 passenger windows and side displays

The upper half of the first wide window contains the destination sign on each side. [Car 4064](https://commons.wikimedia.org/wiki/File:R211_sidedestdisplay.jpg) shows the rolled metal rim, screw spacing, dark channel and satin crossbar with two fasteners. The upper case follows the rounded corners of this window. At the bottom of the case a folded black lip sits above the crossbar. Looking into the car through the lower pane leaves the seats and the opposite windows visible. A landscape [advertisement facing the aisle](https://www.aol.com/mta-rid-remaining-80s-orange-193637507.html) fits into the pale return on the back of each case.

The model places one 806.4 × 288 mm surface 15 mm behind the glass. The first 126 columns of a 358 × 128 image form the route square. A 4 mm divider separates this square from the narrower strip of illuminated text. The shared 2.8:1 UV layout lets the same housing show a two-line indication as on 4064 or the single line on [4054](https://www.bkreader.com/policy-government/subways-and-buses-will-cost-more-for-nyc-commuters-11289125).

The model uses the 1,473 mm door opening as a scale for [the side view of 4164](https://ny1.com/nyc/all-boroughs/news/2025/05/19/a-train-service-resumes-in-the-rockaways). Each moving pane has a 468 mm outer retainer and 364 × 874 mm clear glass. The two retainers sit slightly closer to the meeting edges of the doors, about 659 mm apart centre to centre. The top and bottom of the glass align with the fixed windows along the sloping side. These window, sign and hardware measurements are estimates from photographs.

## Photo references

| Series | Visual cues used | Examples |
| --- | --- | --- |
| R46 | Deep flutes in two spaced groups, broad windows, short door glass, inset LCD case | [6244](https://www.nycsubway.org/perl/show?133068), [5608](https://www.nycsubway.org/perl/show?43429), [C train LCD](https://commons.wikimedia.org/wiki/File:R46_C_Train_LCD_Exterior_View.jpg) |
| R62 and R62A | Compact three-door side, upper ventilators, rounded door windows and destination blind | [1409](https://www.nycsubway.org/perl/show?161494), [1750](https://www.nycsubway.org/perl/show?56301), [2286](https://www.nycsubway.org/perl/show?59673), [NYCT training material](https://data.ntsb.gov/Docket/Document/docBLOB?FileExtension=pdf&FileName=Conductor+Induction+Manual+%28Pertinent%29-Rel.pdf&ID=17891704#page=12) |
| R68 | Three ribs above and below a centre rib, divided glazing under the roll, continuous rain lip | [2738](https://www.nycsubway.org/perl/show?86190) |
| R68A | Tapered flute ends, brighter frames, unbroken window under the sign, short rain lips | [5118](https://www.nycsubway.org/perl/show?159019), [secondary visual comparison](https://www.reddit.com/r/nycrail/comments/12qz4ss) |
| R142, R142A and R188 | Smooth stainless sheets, riveted frames, flared jamb feet, single narrow end sash, large door windows | [6979](https://www.nycsubway.org/perl/show?72492), [7215](https://www.nycsubway.org/perl/show?3506), [7466](https://www.nycsubway.org/perl/show?160013), [car diagram](https://images.cf.nycsubway.org/images/cars/sheet-r142a.jpg) |
| R143 | Rounded door glazing, pocket transfers, LED sign housing | [8278](https://www.nycsubway.org/perl/show?67956), [sign and interior photographs](https://orenstransitpage.com/transit-photography/united-states/new-york-city/new-york-city-subway-active-rolling-stock/r143-cars/) |
| R160A, R160B and refurbished R160 | Shared apertures, different sash sheen, removable leaf trim, speaker grilles | [Car diagram](https://images.cf.nycsubway.org/images/cars/sheet-r160.jpg), [9185](https://commons.wikimedia.org/wiki/File:NYC_Subway_Car_R160_9185.jpg), [9006](https://www.nycsubway.org/perl/show?161554), [8713](https://www.nycsubway.org/perl/show?45355), [refitted interior](https://commons.wikimedia.org/wiki/File:NYC_Subway_R160_9160_Interior_(Retrofitted_with_R211_features).jpg) |
| R179 | Broader picture window with deeper surround, large oval door lights, number plates set farther inboard | [Broadside](https://www.flickr.com/photos/95914888%40N07/51894318011/), [Broad Channel](https://upload.wikimedia.org/wikipedia/commons/a/a4/MTA_NYC_Subway_A_train_arriving_at_Broad_Channel.jpg), [Broadway Junction](https://upload.wikimedia.org/wikipedia/commons/9/94/R179_C_train_at_Broadway_Junction.jpg) |
| R211A, R211T and R211S | 58-inch openings, narrower side windows, indicators on both interior jambs only, blue and yellow cab sweep | [R211A](https://commons.wikimedia.org/wiki/File:From_the_A_Train_td_%282023-10-02%29_001_-_R211A.jpg), [R211T](https://commons.wikimedia.org/wiki/File:R211T_Inaugural_run.jpg), [MTA R211S](https://www.flickr.com/photos/mtaphotos/53265963240), [ERA Bulletin, April 2023](https://www.erausa.org/pdf/bulletin/2020s/2023/2023-04-bulletin.pdf) |

## Limits

The R62 and R68 families each use the same elevation for the cab and coach layouts. The R188 uses R142A geometry. R179 and R211 window layouts are estimates from photos and related cars. The R179 uses the R160 door height, and R211 retains the existing 2.02 m height.

Window widths and offsets, panel seams, corner radii, transfer placement, lens and fastener sizes, and finish differences are visual estimates. Decals, replacement doors and sash finishes vary within a fleet. The R160A and R160B finishes represent examples and cannot reliably identify a particular car. The legacy inside and outside displays share lettering, so independently wound or failed signs are outside this model.
