# NYC passenger seating and handrails

`seating.py` and `smee_seats.py` build the pans, supports, grips, partitions and accessibility
markings in metres, relative to the finished floor. Each side uses its own
door centres. This keeps the benches, dividers and overhead rail supports
aligned when one bank of doors moves relative to the other.

All simulator interiors use fixed handrails and aisle posts without hanging
straps. The side rails run 1.885 m above the floor on the R62 family,
1.915 m on the 75-foot cars and 1.96 m on the other classes.
On the R46, R68 and R68A, each rail turns up to the ceiling before a pair
of transverse seats. The refurbished R160 has yellow posts that split into
three handholds and rejoin below a pair of parallel overhead bars.

## Reference views

The NYCT drawings in `NYC-Rolling-Stock-Reference.pdf` establish the bay
arrangements and seat totals for the illustrated cars. Interior views in
`NYC-Photo-Comparison.html` inform the shell profiles, finishes, armrests and
rail shapes. The links below provide additional views and source drawings.

| Class | Details to inspect | References |
| --- | --- | --- |
| R46 | Longitudinal triples beside transverse pairs, low woodgrain trim, ivory carriers and steel armrests | [Interior](https://commons.wikimedia.org/wiki/File:Interior_of_R46_New_York_Subway_Train.jpg) · [NYCT plan](https://images.cf.nycsubway.org/images/cars/sheet-r46.jpg) |
| R62 | Two four-place mouldings between doors, warm colour progression, sloping guards and four straight aisle posts | [Interior](https://commons.wikimedia.org/wiki/File:Interior_of_R62_Subway.jpg) · [NYCT plan](https://images.cf.nycsubway.org/images/cars/sheet-r62.jpg) |
| R62A | Contoured buckets on a continuous cream support, inward-facing end seats and tubular end guards | [Interior](https://commons.wikimedia.org/wiki/File:R62A_1_Train_Interior.jpg) · [Second view](https://commons.wikimedia.org/wiki/File:R62A_interior.jpg) · [NYCT plan](https://images.cf.nycsubway.org/images/cars/sheet-r62a.jpg) |
| R68 | Orange and amber triples alongside two-seat transverse rows, open guard rails across the back and aisle-side armrests | [Interior](https://commons.wikimedia.org/wiki/File:R68_D_train_interior.jpg) · [NYCT plan](https://images.cf.nycsubway.org/images/cars/sheet-r68.jpg) |
| R68A | Same paired rows and open guards as the R68, with the door spacing taken from the long-car plan | [Interior](https://commons.wikimedia.org/wiki/File:R68A_G_Train_Interior.jpg) · [NYCT plan](https://images.cf.nycsubway.org/images/cars/sheet-r68a.jpg) |
| R142 | Pale, continuous six-place benches and inclined end grilles. The cab end has a raised folding pair. | [Interior](https://commons.wikimedia.org/wiki/File:R142_%285%29_Train_via_7th_Avenue_Line.jpg) · [NYCT plan](https://images.cf.nycsubway.org/images/cars/sheet-r142.jpg) · [Antenna Design](https://www.antennadesign.com/work/transit/r142-r142a-subway-car) |
| R142A | Steel cantilevers, diagonal divider bars, curved grab rails and alternating long and short coach end benches | [Interior](https://commons.wikimedia.org/wiki/File:R142A_5_Train_Interior.jpg) · [NYCT plan](https://images.cf.nycsubway.org/images/cars/sheet-r142a.jpg) |
| R188 | Gray-lavender pans, grab rails that curve under the seat and staggered coach vestibules, using the R142A plan as a dimensional guide | [Interior](https://commons.wikimedia.org/wiki/File:R188_7_train_interior.jpg) · [Second view](https://commons.wikimedia.org/wiki/File:R188_7_Local_Train_Interior_7865.jpg) |
| R143 | Six-place centre benches, four-bar end guards, short end bays and a straight steel centre post | [Interior](https://commons.wikimedia.org/wiki/File:NYC_Subway_R143_8283_Interior.jpg) · [NYCT plan](https://images.cf.nycsubway.org/images/cars/sheet-r143.jpg) |
| R160A and R160B | Both use the stock interior, steel poles, two moulded sections per long bench and a folding pair behind the cab | [Interior](https://commons.wikimedia.org/wiki/File:R160_Interior.jpg) · [NYCT plan](https://images.cf.nycsubway.org/images/cars/sheet-r160.jpg) |
| R160 | Refurbished interior with three-way yellow posts, fixed overhead rails and lean rails in place of short end benches | [Refurbished interior](https://commons.wikimedia.org/wiki/File:R160_refurbished.jpg) |
| R179 | Cool gray-blue pans, longitudinal stainless loops and short fixed end benches | [Interior of car 3218](https://commons.wikimedia.org/wiki/File:R179_C_Train_Interior_3218.jpg) |
| R211A | Paired leaning ledges at the car ends, blue and yellow mouldings, tip-up seats, swept five-rail dividers and oval centre grips | [Interior of car 4070](https://commons.wikimedia.org/wiki/File:R211A_A_Train_Interior_4070.jpg) · [Design discussion](https://www.fastcompany.com/91024500/inside-the-design-of-the-mtas-super-bright-extremely-spacious-high-tech-new-subway-trains) |
| R211T | Clear gangways, oval end poles and contrasting priority seats | [Interior](https://patch.com/img/cdn20/users/23773254/20240201/021850/styles/patch_image/public/53502762321-67afccb29c-o___01140909085.jpg) · [MTA announcement](https://www.mta.info/press-release/icymi-governor-hochul-launches-first-open-gangway-train-service-and-announces-1000) |
| R211S | High-contrast seat ends and steel handholds from the closed-end R211 arrangement | [Staten Island interior](https://media.timeout.com/images/106055400/image.webp) |

## Modelled seat layouts

The counts below describe the generated geometry. A plus sign separates
fixed places from folding places, which are shown raised. For a continuous
bench, the place count sets the spacing of the supports and heater grilles.
The [seating study, Figure 2](https://lexciestuff.net/Papers/13-1639_Seating_20130308.pdf#page=21)
helps distinguish the cab and intermediate layouts.

| Class | Cab | Coach | Arrangement |
| --- | ---: | ---: | --- |
| R46 | 70 | 76 | Each inter-door bay has two longitudinal triples and two transverse pairs on each wall. The longer end has five seats per wall in a coach. |
| R68 and R68A | 70 | 72 | Six mixed bays, a thirteenth transverse pair beneath the rear guide and a longitudinal pair in each rear corner. The front has two pairs in a cab and two triples in a coach. |
| R62 and R62A | 38 | 44 | Four banks of eight and one triple at each available corner. The full-width cab replaces two triples. |
| R142, R142A and R188 | 32 + 2 | 40 | Four six-place benches. Coaches have five places at each long corner and three at each short corner. Cab cars have two rear triples, a fixed pair and a folding pair. |
| R143, R160A and R160B | 40 + 2 | 44 | Six six-place benches, a pair at each rear corner and either two fixed pairs up front or one folding pair behind the cab. |
| R160 refurbished | 36 | 36 | Lean rails replace the short end benches. |
| R179 | 40 | 44 | Short fixed pairs at the available end corners. |
| R211A and R211S | 24 + 6 | 30 | Three folding seats beside two fixed places on each side near the cab. Two leaning ledges flank each passenger end door. |
| R211T | 24 + 6 | 30 | Each cab has two banks of three folding seats. The gangway ends remain clear. |

Each class depicts one representative fit. The full-width cab, individual
corner arrangements and exact positions of folding seats are modelling
choices. The R188 follows the R142A layout. Colours, grip angles, hardware
positions and the division of space between passengers are visual estimates.
Consult the drawings for the rated capacities of the cars they depict.

The R46, R68 and R68A castings include [a pair of elbow pockets](INTERIOR-SMEE.md#window-armrests) below each picture window. A level shelf meets each window seat 639 mm above the finished floor. The opening is narrower at the bottom and has a curved transition into the rear wall. These recesses form part of the inner wall, independent of the rounded coloured seat inserts.

## New Technology Train seat details

The moulded pan rolls down at the front and curves into the backrest at
the wall. A pressed stainless heater cover and cantilevers fit below.
The R160s have additional metal equipment boxes by the end doors, based
on the [refurbished car](https://commons.wikimedia.org/wiki/File:R160_refurbished.jpg).
On R142 through R188, the four sloping divider bars meet an upright that
continues into the overhead grab rail. The centre division between two
long mouldings curls underneath the seat.

The R142 family uses straight aisle poles. Each end pole on a staggered
coach sits midway between the door centres on opposite walls. The R143,
R160A and R160B also use straight poles with a paired horizontal grab
above the central aisle. The refurbished R160 combines three-way yellow
grips at the central benches with yellow ovals at the outer doors. The
R179 has longitudinal stainless loops and straight outer poles, following
[car 3015](https://www.northcountrypublicradio.org/news/images/MTA_NYC_Subway_Bombardier_Transportation_R179_3015_interior.jpg).
The loops appear almost straight when seen from the end of the aisle.

## R211 folding seats and handrails

The [MTA loading guidelines, page 2](https://www.mta.info/document/179601#page=2)
give an average of 30 seats per R211 car. The model allocates five places
to each of six banks. [Car 4199](https://commons.wikimedia.org/wiki/File:From_the_A_Train_td_(2024-07-03)_150_-_R211A.jpg)
and the [MTA R211S photograph](https://www.mta.info/press-release/mta-announces-all-r211s-train-cars-service-staten-island-railway)
show the yellow folding banks opposite one another just beyond the first
door. Each has three [steel-backed pans](https://commons.wikimedia.org/wiki/File:From_the_A_Train_td_(2024-07-03)_152_-_R211A.jpg),
a continuous yellow back, a low vented box and a yellow floor square
with a navy wheelchair symbol. A two-bar screen separates the folding
places from the two fixed seats. The overhead rail bends inward over
the blue pan. An oval post stands opposite the first door, leaving the
aisle between wheelchair spaces clear. Elsewhere the standard guard
wraps five bars around the end of the seat.

On the five-place navy benches, a narrow joint runs over the nose of
the pan, up the curved back and under the top rail. The split into two
and three places and the 2 mm depression are estimates from the close
view of car 4060. The priority bank has a separate yellow moulding.
The handrails use the stainless finish visible in [car 4066](https://commons.wikimedia.org/wiki/File:R211A_4066_interior.jpg).

The [optional 4060 comparison](INTERIOR-R211.md#r211a-delivery-comparison)
has yellow guards, unpainted lower stems under the oval grips, a grab
over each mid-car bench joint and an all-blue fixed bank beside L7.
The end poles are offset to leave the connecting door clear.

The [R211S saloon](https://media.timeout.com/images/106055400/image.webp)
shows a gold place at one end of an otherwise blue bank. On coaches the
gold seats sit diagonally opposite each other at [R2](https://commons.wikimedia.org/wiki/File:From_the_G_Train_td_%282026-01-07%29_03_-_R211T.jpg)
and [L7](https://commons.wikimedia.org/wiki/File:R211_car_interior_August_2025_2.jpg). On cab cars the folding bank replaces the
R2 seat. The same seating plan is used across the three models.
The outer aisle poles on the R211T carry
the long oval grips visible beside the [open gangway on car 4043](https://commons.wikimedia.org/wiki/File:From_the_G_Train_td_%282026-01-07%29_02a_-_R211T_Gangway.jpg).

## R211A and R211S end bays

The [L7/L8 doorway photograph](https://commons.wikimedia.org/wiki/File:R211_car_interior_August_2025_3.jpg) shows the leaning ledge on the L8 side,
with a five-rail bench guard on the L7 side. A matching ledge sits across
the aisle beside R8. The coach repeats this pair at its other end. The cab
partition and the R211T gangways stay clear. Ledges do not count as seats.

The white lip projects about 310 mm from the liner, above a brushed
service door with a recessed toe space. The wear plate is about 710 mm
above the finished floor after forming the sidewall. These dimensions
are visual estimates. Facing the end door, a framed system map hangs
above the right ledge and a brake panel sits over the left one. The
[R211 interior references](INTERIOR-R211.md) show how these relate to
the wall displays and passenger intercoms.
