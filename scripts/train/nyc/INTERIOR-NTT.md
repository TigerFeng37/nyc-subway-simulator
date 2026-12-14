# Passenger fittings on the R142 through R188

[`ntt_interior.py`](ntt_interior.py) fits the interior to the two rows of
door openings and the actual side sign housings on each generated car.
The examples below represent specific combinations of original equipment
and later upgrades. Advertising campaigns and retrofits vary even within
a single order.

## Route information and the backs of platform signs

| Modeled car | Route information above the seats | Passenger side of the two destination boxes |
| --- | --- | --- |
| R142 | Two fixed strips, one above each signed window. The regular 2/5 overlay spans the full case. The optional 1 and 6 simulator trips use a separate single-line film. | Framed art card |
| R142A and R188 | Two fixed strips at the same windows. Separate service and station panels share a case. | Framed art card |
| R143 | Three combined L and J/Z strips in successive bays, left, right, left in the model's car coordinates. | Recessed red, green and amber dot matrix |
| R160A and R160B | Three alternating FIND units with the destination LCD on the left of the station list. | Framed art card |
| R160 | Same FIND locations, with a representative advertising retrofit. | Wide color LCD |
| R179 | Three alternating FIND units with a taller destination LCD. | Framed art card in a larger window surround |

The IRT cases follow the staggered coach windows. The [R142A passenger
view](https://commons.wikimedia.org/wiki/File:R142A_5_Train_Interior.jpg),
[R142 combined strip](https://commons.wikimedia.org/wiki/File:From_the_2_Train_td_%282019-05-24%29_14_-_R142_2_5_Strip_Map.jpg),
[R188 car 7865](https://commons.wikimedia.org/wiki/File:R188_7_Local_Train_Interior_7865.jpg)
and [7 express close-up](https://commons.wikimedia.org/wiki/File:R188_7_Express_Train_Interior_Strip_Map.jpg)
show the separately framed art, the local and express legends and the
relationship between the window, light and strip. Two cases per car is
the model's interpretation of the diagonal arrangement.

The [R143 updated strip](https://commons.wikimedia.org/wiki/File:R143_strip_map_update.jpg)
extends over the access hatch to the rider's left of the window. The
model uses the requested left, right, left sequence. The [matrix close-up](https://commons.wikimedia.org/wiki/File:R143_LCD_Screen.jpg)
shows the individual lamps, shallow rounded opening and white housing
behind the grab rail. The modeled opening is 825 × 165 mm. This panel
operates independently of the ads and the aisle indicators.

[Antenna Design](https://www.antennadesign.com/work/transit/r143-160-subway-car)
documents the three FIND units per R160 and the separate LCD and LED
sections. The [FIND and adjacent system map](https://images.nycsubway.org/i98000/img_98275.jpg),
[R160 saloon](https://commons.wikimedia.org/wiki/File:R160_N_Interior.jpg),
[R179 car 3218](https://commons.wikimedia.org/wiki/File:R179_C_Train_Interior_3218.jpg)
and [R179 FIND](https://commons.wikimedia.org/wiki/File:R179_FIND.jpg)
guide the case sizes, lock plates and lamp surrounds. The 251 mm offset
toward the rider's left on these cars and the R143 is a visual estimate
within the seating bay. The service legend extends over the pocket
beside the glass.

## Cards and digital advertising

The [OUTFRONT New York media kit, pp. 42–45](https://assets.contentstack.io/v3/assets/bltbeaed4aed52c223a/blt8bed518bd8ef1a80/68ba1ddab84ea027e0187086/new-york-city-media-kit.pdf#page=42)
gives the printed stock and display diagonals. The [MTA Away media kit,
p. 10](https://away.mta.info/MTA_AWAY_Media_Kit.pdf#page=10) gives the
1920 × 360 and 1920 × 1920 digital formats. The [New York Transit Museum](https://shop.nytransitmuseum.org/products/artcard-centennialchicks-2004-1-4744)
lists the 44 × 9½ inch Arts & Design format. Art and advertising in the
model use original graphics. The source photographs are visual references.

* Printed coves have curved paper behind top and bottom rails. Nominal
  46 × 11 inch cards and shorter 2∶1 inserts share the longer racks,
  approximating the 70 inch format. End fillers are sized to the remaining
  space. The wall poster frame allows for 21 × 22 inch stock with a square
  visible field. Two taller frames per car hold the subway map.
* The [L train retrofit](https://images.contentstack.io/v3/assets/bltbeaed4aed52c223a/bltabdb0baf6ab53374/68ba5206ba87564b26dee50d/Picture7.jpg)
  shows digital advertising alongside the original R143 message panel.
  This model keeps a printed poster beside each message panel and fits
  eight square advertising screens elsewhere on the side walls.
* The [refurbished R160](https://commons.wikimedia.org/wiki/File:R160_refurbished.jpg),
  [square screens and cove](https://commons.wikimedia.org/wiki/File:LCDAdScreens_R160.jpg)
  and [OMNY display](https://commons.wikimedia.org/wiki/File:Coney_screen.jpg)
  show three different mounts. The modeled R160 has ten square ad screens
  and two 861 × 246 mm screens facing inward above the glass. The latter
  dimensions are estimated from the OMNY photograph.
* On both retrofits, eight wide screens sit over doors and six sit over
  the benches opposite the route displays. Smaller printed cards occupy
  the remaining racks. The nominal 47.8 inch and 26.49 inch diagonals
  give a 1,193 × 224 mm banner and a 476 mm square respectively.
  Screen counts and the choice of which panels retain paper are modeling
  decisions based on the available views.

The generator keeps each door ID on its fixed jamb. The printed cards,
screens and window liners stay on the body as the leaves slide behind
them. The sign pivots still use the shared runtime names
`display_door`, `strip_map` and `display_ad`. For a split strip, the
center of the complete housing lies between the two sign pivots.

## Fixed side windows

The glass sits 76.2 mm outboard of the flat interior lining, measured
perpendicular to the wall. This is the requested nominal three-inch
recess. The trim dimensions are visual estimates. The lining, rolled rim,
sloping sill, screw strip and glazing channel form one continuous surface
to the edge of the pane. The sill opens farther toward the seat back than
the upper corners open toward the cove. The complete assembly follows
the side rake on the B Division cars.

The [R160 window between two screens](https://commons.wikimedia.org/wiki/File:LCDAdScreens_R160.jpg)
and [R143 vent and catches](https://commons.wikimedia.org/wiki/File:R143_strip_map_update.jpg)
show the dark side stays, the two upper catches and the silver meeting rail.
The model uses slimmer polished stays on the IRT cars and R179, based on
[R188 car 7865](https://commons.wikimedia.org/wiki/File:R188_7_Local_Train_Interior_7865.jpg)
and [R179 car 3218](https://commons.wikimedia.org/wiki/File:R179_C_Train_Interior_3218.jpg).
The upper vents are modeled closed. At the two windows with destination
signs, the equipment case takes the place of the vent. Its passenger panel
and the outer sign share a metal sill and a dark rubber edge, as visible
under the [R160 information screen](https://commons.wikimedia.org/wiki/File:Coney_screen.jpg).
The lower glass remains clear.

## Cab partitions and non-driving ends

The passenger face of [R160 car 8748](https://commons.wikimedia.org/wiki/File:R160_8748_cab_wall.jpg)
has a brushed metal finish. [Car 8722](https://commons.wikimedia.org/wiki/File:R160_8722_cab_wall.jpg)
shows the light painted variant. Both show a left service locker, offset
fleet number, short grab rails and a stainless door with a lower grille.
The brake plaque and call station sit to the rider's right. The black
priority labels and wheelchair symbols face across the cab-end vestibule.
The model uses these shared proportions as a reference for the other NTT
partitions. The choice of painted finish on R142A, R188, R160, R160A and
R179 and brushed finish on R142, R143 and R160B represents examples from
the fleet. Individual car finishes and the location of small controls vary.

The [other end of car 8718](https://commons.wikimedia.org/wiki/File:R160_8718_wall.jpg)
shows the exposed quarter windows, plain lower panels and bi-parting
stainless leaves. The upper warnings occupy both leaves. The lower warning
and STOP decal are on the right and the prohibition pictogram is on the
left. [Car 8662](https://commons.wikimedia.org/wiki/File:R160_8662_2wall.jpg)
shows the side-wall poster and priority notices beside the short benches.
R160, R160A, R160B and R179 have one poster on each of these side walls
per non-driving end. The [R179](https://commons.wikimedia.org/wiki/File:R179_C_Train_Interior_3218.jpg)
and [R142A](https://commons.wikimedia.org/wiki/File:R142A_5_Train_Interior.jpg)
aisle views also show the asymmetrical slider decals. The
[R143 single door](https://commons.wikimedia.org/wiki/File:Interior_of_an_R143_car.jpg)
instead carries the prohibition beside the broad pane and a single
warning underneath. Car numbers sit above the right-hand fixed glass.

The IRT end casting and its inboard rails remain specific to that family.
The fittings in `closed_end` follow each casting's rake, including the
fixed-light wings on the B Division cars. Heights, plaque widths and
grille patterns are photo estimates. All passenger controls and doors
on these transverse walls are modeled in a fixed position.

The non-driving ends use a raised stainless frame around each fixed
quarter light. The [8718 end view](https://commons.wikimedia.org/wiki/File:R160_8718_wall.jpg)
shows a dark seal, a long outboard hinge and two slotted catches facing
the door. The model carries this hardware across the B Division variants.
The IRT version retains the narrower end casting and separate grab rail.

The modeled distance from the face of the retainer to the glass is
76.2 mm, perpendicular to the inclined end panel. This is a nominal fit
to the requested depth. The photos do not establish that dimension.
The glass sits 10 mm behind the exterior sheet along the car axis. The
retainer projects into the car to make up the remaining depth. The frame
shifts toward the centerline by 15.95 mm on B Division cars and 14.80 mm
on IRT cars to follow the rake. The door panes retain their own shallower
frames.
