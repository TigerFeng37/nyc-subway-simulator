# SMEE passenger fittings

The five models use examples from different years. The photographs establish
where the fittings sit, their proportions and which parts share a housing.
Ad campaigns, replacement seats and the placement of individual posters vary
between cars.

## Maps and lighting

The [R62 on the 3](https://commons.wikimedia.org/wiki/File:Interior_of_R62_Subway.jpg)
and [R62A on the 6](https://commons.wikimedia.org/wiki/File:R62A_6_Train_Interior.jpg)
show the strip across the end of the lower HVAC casing. Each model has one
strip facing into the saloon at either end. Its inclined face is 1.344 m
wide by 168 mm high. Two adjoining texture panels share the same frame
and fasteners. The door headers carry advertising. The [ceiling notes](CEILING.md)
give the centre and end heights from drawing R62A-500, section A–A.

The [close view of the 6 strip](https://www.youtube.com/watch?v=lTxYKS4fTow)
shows angled station names above round markers on the green route line,
with transfers below. [Riders describe the R62/A strip as a printed card](https://www.reddit.com/r/nycrail/comments/1slmigt/didnt_these_signs_used_to_light_up/).
Illuminating the markers as the trip progresses is a simulator feature.

The [R46](https://commons.wikimedia.org/wiki/File:Interior_of_R46_New_York_Subway_Train.jpg),
[R68](https://commons.wikimedia.org/wiki/File:R68_D_train_interior.jpg) and
[R68A](https://commons.wikimedia.org/wiki/File:R68A_G_Train_Interior.jpg)
have plain duct returns. The R46 adds a centre light bank and warm woodgrain
surrounds. All five series carry two framed network maps on diagonally
opposite door pockets. Compare the [R46 on the W](https://commons.wikimedia.org/wiki/File:R46_W_Train_Interior_002.jpg)
and the [stainless pockets on the R62A](https://commons.wikimedia.org/wiki/File:R62A_interior.jpg).

## Printed cards

The [OUTFRONT New York media kit, pages 42–45](https://assets.contentstack.io/v3/assets/bltbeaed4aed52c223a/blt8bed518bd8ef1a80/68ba1ddab84ea027e0187086/new-york-city-media-kit.pdf#page=42)
lists 46 × 11 and 70 × 11 inch overhead cards and 21 × 22 inch posters.
The dimensions below describe the racks in the model. All have a 46 inch
position above each door. The width sequences run along one wall.

| Series | Between doors, in inches | Beyond the outer doors |
| --- | --- | --- |
| R62 and R62A | 70, 70 in each bay | Exposed frosted lenses |
| R46 | 46, 70, 46 in each bay, centred over the transverse seats | Shorter rack by the cab, longer racks where space permits |
| R68 | 70, 70 in the outer bays and 46, 70, 46 in the middle | Exposed frosted lenses |
| R68A | 70, 70 in each bay | Exposed frosted lenses |

The six segments of each bowed sheet total 11 inches along the curve.
The long racks normally hold a 46 inch print, a two inch strip of diffuser
and a 22 inch companion print. Two small prints share the last R46 rack.
These subdivisions keep the artwork in proportion. The bay allocations
and subdivisions are modelling choices. Each pocket poster has half an
inch of margin above and below its square image, held by metal clips.

## End walls

The [R46 on the C](https://commons.wikimedia.org/wiki/File:R46_C_Train_Interior.JPG)
shows vertical woodgrain, a framed print on each hinged panel and a red
transfer on the end glass. [Car 5634](https://commons.wikimedia.org/wiki/File:From_the_R_Train_td_%282018-09-19%29_02_-_Emergency_Brake.jpg)
shows the red cord, black label, car number and end digit above the right
print. In the model the same laminate carries the prints on the driving
cab partition. The glass transfer and cord appear at the coupled ends.

The [R68 on the D](https://commons.wikimedia.org/wiki/File:R68_D_train_interior.jpg)
has a stainless corner compartment on the right when facing the end door.
[Car 2626](https://commons.wikimedia.org/wiki/File:From_the_D_train_td_01_-_Emergency_Brake.jpg)
shows the black emergency instructions, cord and grille on that compartment.
The [transverse pair opposite](https://commons.wikimedia.org/wiki/File:From_the_D_train_td_02.jpg)
has a poster on the end wall and a separate notice by the small side window.
The R68 and R68A use this arrangement at the priority seats. Their
intermediate corner compartments occupy an estimated 693 mm along the car.
The light racks and rails stop short of these compartments and of the
corresponding half cabs on the [R62A](https://commons.wikimedia.org/wiki/File:R62A_6_Train_Interior.jpg).
Placard positions and cover sizes are visual estimates.

## Fibreglass seating

The [D train end seats](https://commons.wikimedia.org/wiki/File:From_the_D_train_td_04.jpg)
show the outer frame, the narrow strip separating the colours and the way
the colour curves away from the straight edge. [R62A 2406](https://commons.wikimedia.org/wiki/File:R62A_SMS_Interior_2406_1_Train.JPG)
shows the same construction along a full bench, including a pair of blue
replacement seats. The model follows the warm seat colours on the 6.

Each bank is a closed ivory shell. The inset follows the hollow of the
seat pan into the backrest. It shares every edge with the surrounding
fibreglass. The colour boundary turns through a 17 mm radius at the front
and 22 mm at the shoulder. These radii and the 20–23 mm dividers are
visual estimates. See [the seating layouts](SEATING.md) for place counts.

### Window armrests

The R46 close-up supplied for this study, the [R68 on the G](https://commons.wikimedia.org/wiki/File:R68_G_Train_Interior.jpg)
and the [R68A on the B](https://commons.wikimedia.org/wiki/File:R68A_B_train_interior.jpg)
show two elbow pockets in the moulding below each broad fixed window.
The [low view of an R68A](https://commons.wikimedia.org/wiki/File:NYC_subway_R68A_interior_August_2025_2.jpg)
shows the shelf turning up at the corner beside the seat back. The small
end window by the [priority pair](https://commons.wikimedia.org/wiki/File:From_the_D_train_td_04.jpg)
has a plain wall below it.

Each 75-foot car has six of these mouldings, one under each picture window.
Each pocket widens toward the sill and extends through the plane of the
lining with a rounded return at the back. The shelf is 639 mm above the
floor with 57 mm of flat surface between the rolled edges. These dimensions
are estimated from the photos and the seat height. The lower liner shares
its upper edge with the window surround in `walls.py`.

Run `node --test tests/nyc-smee-seats.test.mjs` on the generated cab and
coach GLBs. The test checks matching edges across finish changes, square
frame ends, curved corners and the number of places in each bank. It also
checks the opening, taper and shelf height at every transverse window
seat and the steel cladding above the R68 and R68A end seats.
