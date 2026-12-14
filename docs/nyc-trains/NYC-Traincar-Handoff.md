# NYC Subway Sim · Train car modeling handoff

13 December 2026 · [Illustrated handbook](NYC-Traincar-Reference.pdf) · [Geometry and photograph index](NYC-Traincar-Geometry.json)

Start with the two pages for the family you are building. The first shows the cab, exterior details and both side elevations. The second shows the passenger compartment, displays and seating between the doors. The photos open their original records. Pages 22–30 reproduce nine NYCT drawings at zoomable resolution.

Use the dimension labels on the matching drawing for physical measurements. Use the photographs for the car number, equipment and era you want to reproduce. The scaled strips and seating plans depict the simulator. They make it possible to compare the current build with the evidence.

## Page finder

| Family and variants | Exterior | Passenger space | NYCT drawing | Most useful distinction |
| --- | --- | --- | --- | --- |
| R62 / R62A | [3](NYC-Traincar-Reference.pdf#page=3) | [4](NYC-Traincar-Reference.pdf#page=4) | [22](NYC-Traincar-Reference.pdf#page=22) · [23](NYC-Traincar-Reference.pdf#page=23) | Recessed front door, mechanical route disc, orange longitudinal buckets. |
| R68 / R68A | [5](NYC-Traincar-Reference.pdf#page=5) | [6](NYC-Traincar-Reference.pdf#page=6) | [24](NYC-Traincar-Reference.pdf#page=24) · [25](NYC-Traincar-Reference.pdf#page=25) | Deep front recess, mixed transverse seating and rolls visible from both sides. |
| R142 / R142A | [7](NYC-Traincar-Reference.pdf#page=7) | [8](NYC-Traincar-Reference.pdf#page=8) | [26](NYC-Traincar-Reference.pdf#page=26) · [27](NYC-Traincar-Reference.pdf#page=27) | Angled cab wings, 54 in door pairs and staggered intermediate cars. |
| R143 | [9](NYC-Traincar-Reference.pdf#page=9) | [10](NYC-Traincar-Reference.pdf#page=10) | [28](NYC-Traincar-Reference.pdf#page=28) | Printed strip with station lamps, separate courtesy panel and single sliding end door. |
| R160A / R160B / retrofit | [11](NYC-Traincar-Reference.pdf#page=11) | [12](NYC-Traincar-Reference.pdf#page=12) | [29](NYC-Traincar-Reference.pdf#page=29) | Flush front lens, split end door, FIND and recessed end HVAC display. |
| R179 | [13](NYC-Traincar-Reference.pdf#page=13) | [14](NYC-Traincar-Reference.pdf#page=14) | [Other sources](NYC-Traincar-Reference.pdf#page=31) | Separate lamp wells, lengthwise split poles and larger FIND LCD. |
| R188 | [15](NYC-Traincar-Reference.pdf#page=15) | [16](NYC-Traincar-Reference.pdf#page=16) | [27 proxy](NYC-Traincar-Reference.pdf#page=27) | Local circle, express diamond and Flushing Line strip with separate indicators. |
| R211A / R211T | [17](NYC-Traincar-Reference.pdf#page=17) | [18](NYC-Traincar-Reference.pdf#page=18) | [Other sources](NYC-Traincar-Reference.pdf#page=31) | Offset color bullet, separate top destination, 58 in doors and eight door screens. |
| R46 supplement | [19](NYC-Traincar-Reference.pdf#page=19) | [20](NYC-Traincar-Reference.pdf#page=20) | [30](NYC-Traincar-Reference.pdf#page=30) | Nearly flush center door, yellow side LCD and woodgrain interior. |

[Page 21](NYC-Traincar-Reference.pdf#page=21) compares the R211T hard and soft gangways and the Staten Island Railway R211S. The R211A and R211S have conventional end doors. Treat the S variant as a separate railway. Route badges are examples. This is a modeling guide and does not track daily assignments.

## Scale and fit

All linear dimensions below are in meters. Pitch measures between car centers on straight track. The sill width includes projecting thresholds. Roof and floor start at the railhead. Each entry in the door column gives the number of pairs on **one** side and the clear opening of **one** pair. Seat counts describe the selected fit. A plus sign separates fixed and folding places.

| Model key | Pitch | Body / sill | Roof / floor | Doors × width | Cab / coach seats | Side rail above floor |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| R62 | 15.6464 | 2.621 / 2.704 | 3.623 / 1.111 | 3 × 1.270 | 38 / 44 | 1.885 |
| R62A | 15.6464 | 2.621 / 2.704 | 3.623 / 1.111 | 3 × 1.270 | 38 / 44 | 1.885 |
| R68 | 22.8600 | 2.972 / 3.048 | 3.696 / 1.156 | 4 × 1.270 | 70 / 72 | 1.915 |
| R68A | 22.8600 | 2.972 / 3.048 | 3.696 / 1.156 | 4 × 1.270 | 70 / 72 | 1.915 |
| R142 | 15.6464 | 2.680 / 2.680 | 3.623 / 1.137 | 3 × 1.372 | 32 + 2 / 40 | 1.960 |
| R142A | 15.6464 | 2.621 / 2.677 | 3.623 / 1.137 | 3 × 1.372 | 32 + 2 / 40 | 1.960 |
| R143 | 18.4404 | 2.979 / 3.048 | 3.665 / 1.157 | 4 × 1.270 | 40 + 2 / 44 | 1.960 |
| R160A | 18.4404 | 2.979 / 3.048 | 3.665 / 1.156 | 4 × 1.270 | 40 + 2 / 44 | 1.960 |
| R160B | 18.4404 | 2.979 / 3.048 | 3.665 / 1.156 | 4 × 1.270 | 40 + 2 / 44 | 1.960 |
| R160 | 18.4404 | 2.979 / 3.048 | 3.665 / 1.156 | 4 × 1.270 | 36 / 36 | 1.960 |
| R179 | 18.4400 | 3.011 / 3.011 | 3.665† / 1.138 | 4 × 1.270 | 40 / 44 | 1.960 |
| R188 | 15.6464 | 2.621 / 2.677 | 3.623 / 1.137 | 3 × 1.372 | 32 + 2 / 40 | 1.960 |
| R211A | 18.3500 | 3.048 / 3.048 | 3.658 / 1.146 | 4 × 1.473 | 24 + 6 / 30 | 1.960 |
| R211T | 18.3500 | 3.048 / 3.048 | 3.658 / 1.146 | 4 × 1.473 | 24 + 6 / 30 | 1.960 |
| R211S | 18.3500 | 3.048 / 3.048 | 3.658 / 1.146 | 4 × 1.473 | 24 + 6 / 30 | 1.960 |
| R46 | 22.8600 | 2.972 / 3.048 | 3.696 / 1.156 | 4 × 1.270 | 70 / 76 | 1.915 |

† The R179 roof is provisional. Its model uses the R160 height of 3.665 m. A [secondary class table](https://en.wikipedia.org/wiki/R179_(New_York_City_Subway_car)) gives 3.395 m. No matching NYCT elevation in this set resolves that difference. Keep the roof and the 3.011 m width datum adjustable.

### Physical dimensions and uncertainty

- For the R62, R68, R46, R143 and R160 families, the length over anticlimbers is shorter than model pitch by 3½ in (88.9 mm). Compare the drawing with the length printed beside the model elevations before scaling.
- R62 and R62A have 4.8006 m between door seams. The R68 and R68A outer interval is 5.54355 m. Repeating it across the middle bay is an assumption.
- On the R142, R142A and R188 coaches, the left and right door rows differ by 0.86 m in the model. Their cab rows align. The R188 uses the R142A drawing as a proxy. Use the R188 photographs for the face, line map, lighting and service indicators.
- R143 and R160 seam spacing is estimated from the drawings at 4.29 m on the cab and 4.49 m on the coach. The R179 cab borrows the former. R179 and R211 coach spacing is a 4.60 m fit. The R211 uses a maximum width and height envelope.
- The model rounds door openings to millimeters. The 50, 54 and 58 in openings convert to 1.2700, 1.3716 and 1.4732 m respectively. Keep each leaf’s travel equal to half the clear width.

## Using the geometry file

1. Select a series and a car role, then read each wall independently. For example, `models.R188.coach.walls.L.door_center_z_m` gives `[-5.39, -0.43, 4.53]`. The right wall gives `[-4.53, 0.43, 5.39]`.
2. The origin is at the midpoint of the car, with the cab facing negative Z. Looking toward that end, L is negative X and R is positive X. A reversed car swaps walls and negates Z. In the PDF, both walls have the front on the left.
3. Subtract and add half `opening_width_m` at each seam to obtain the jambs. `fixed_glass_z_intervals_m` measures the glazing inside the trim, including a crew sash where present. A sign can obscure part of its window. `door_pane_width_height_m` describes one sliding leaf’s glass.
4. Use `sign_center_z_m` to find the window containing the side board. `sign_node_origins_xyz_m` records mesh origins. A strip and a route LCD can occupy the same housing. Count physical cases from the photo and layout. Some unused nodes remain in the export.
5. `reference_elevation` gives positions normalized to the width of the original drawing crop. A right-hand elevation runs in the opposite direction to the PDF strips. The scan cannot establish fabrication tolerances.
6. Each body has a file name and SHA-256. After a new export, compare the hash before treating the snapshot as current. The live profiles are in [dimensions.json](../../src/train/dimensions.json). [Model measurements](../../scripts/train/nyc/reference/measurements.py) reads the doors and fixed glass from the GLBs.

## Details to preserve in a rebuild

- Keep handholds rigid throughout. Use steel rails, formed end guards and the appropriate aisle posts for the selected car. The R179 splits along the aisle. The R160 retrofit has yellow three-way grips. The original R160A and R160B use straight posts. The unsuffixed R160 key selects the retrofit in this project.
- On the R160, conform the route lens to the black fascia. Keep the gasket narrow and the face flush. Recess each horizontal aisle display into the inboard face of the ceiling-mounted HVAC housing. Leave the passage below it clear.
- Separate front, side and passenger-facing signs. The R143 and R179 window photographs on pages 9 and 13 show amber text. Check the actual specimen before reusing a white sign texture. The R143 courtesy display faces inward. Its strip is printed and uses stop lamps. The R160 and R179 FIND units combine an LCD with a separate station list.
- For the R211T, keep the joint and grab poles clear as the cars turn. Select either the smooth sliding-panel interior or exposed folds for the pilot car in the photograph. Keep the contrasting floor transition. The R211A retains a closed passenger end with leaning ledges.
- Check the car at platform height, along the center aisle and from a seated passenger’s viewpoint. Compare both sides, one mirrored trailing cab and a coach in a curve. Verify door travel, the gaps beside the end seats, sightlines to the displays and the height change into the end equipment.

## Photo and drawing records

The handbook embeds 60 photographs. The first three images of every family show exterior features. Each family has three passenger-space images except the R188, which has two and an additional exterior sign detail. The six R211 comparison photos are separate. Credits, license links, optional local cache paths and page numbers are in `photographs` in the JSON. Archive photography retains the original owners’ rights. Use the images as visual references and check the individual terms before redistributing them.

### R62

- **Exterior**  [R62 · front gates and lamp stack](https://commons.wikimedia.org/wiki/File:NYCS_R62_front.jpg) · [R62A · roof shoulder and fluting](https://commons.wikimedia.org/wiki/File:R62A_1_train_at_Dyckman.jpg) · [R62A · doorway, number and yard band](https://www.nycsubway.org/perl/show?59673)
- **Passenger space**  [R62 · bucket profile and guard](https://commons.wikimedia.org/wiki/File:R62_3_Train_Interior.jpg) · [R62A · longitudinal banks](https://commons.wikimedia.org/wiki/File:R62A_1_Train_Interior.jpg) · [R62A · illuminated local ring, inside](https://commons.wikimedia.org/wiki/File:An_R62A_rollsign_with_LED_green_circle.jpg)

### R68

- **Exterior**  [R68 · brow and deep door reveal](https://commons.wikimedia.org/wiki/File:R68_2866_to_Brighton_Beach_entering_Sheepshead_Bay.jpg) · [R68 · corrugation and paired lights](https://www.nycsubway.org/perl/show?159738) · [R68A · short rain lips and side glass](https://commons.wikimedia.org/wiki/File:R68A_B_train_at_Prospect_Park.jpg)
- **Passenger space**  [R68 · transverse pairs on the D](https://commons.wikimedia.org/wiki/File:R68_D_train_interior.jpg) · [R68A · armrests and ceiling rails](https://commons.wikimedia.org/wiki/File:R68A_G_Train_Interior.jpg) · [R68 · two terminal rolls and route](https://commons.wikimedia.org/wiki/File:R68_rollsign.jpg)

### R142

- **Exterior**  [R142 · Bombardier cab and coach](https://commons.wikimedia.org/wiki/File:R142_2_train_at_East_180th_Street.jpg) · [R142A · angled wings and storm door](https://www.nycsubway.org/perl/show?158333) · [R142A · side LCD above fixed glass](https://commons.wikimedia.org/wiki/File:R142A_5_Side_Destination_Signage.jpg)
- **Passenger space**  [R142 · aisle and seat ends](https://commons.wikimedia.org/wiki/File:R142_%285%29_Train_via_7th_Avenue_Line.jpg) · [R142A · rails and end equipment](https://commons.wikimedia.org/wiki/File:R142A_5_Train_Interior.jpg) · [R142 · shared 2 and 5 overlay](https://commons.wikimedia.org/wiki/File:From_the_2_Train_td_%282019-05-24%29_14_-_R142_2_5_Strip_Map.jpg)

### R143

- **Exterior**  [8253 · flag below roundel](https://commons.wikimedia.org/wiki/File:NYCSubway8253_on_the_L_line.jpg) · [Broadway Junction · coach profile](https://commons.wikimedia.org/wiki/File:Bway_Junction_td_%282019-01-25%29_07_-_BMT_Jamaica%2C_BMT_Canarsie.jpg) · [Side LED · wide route and compact text](https://commons.wikimedia.org/wiki/File:R143_L_train_LED_sign.jpg)
- **Passenger space**  [8283 · benches and bright coves](https://commons.wikimedia.org/wiki/File:NYC_Subway_R143_8283_Interior.jpg) · [Combined L and J/Z route insert](https://commons.wikimedia.org/wiki/File:R143_strip_map_update.jpg) · [Courtesy matrix behind the side sign](https://commons.wikimedia.org/wiki/File:R143_LCD_Screen.jpg)

### R160

- **Exterior**  [F at Bay Parkway · flush route lens](https://commons.wikimedia.org/wiki/File:R160_F_train_at_Bay_Parkway.jpg) · [R160A · recessed lamp pockets](https://commons.wikimedia.org/wiki/File:NYC_Subway_8524_on_the_J.jpg) · [9185 · complete coach wall](https://commons.wikimedia.org/wiki/File:NYC_Subway_Car_R160_9185.jpg)
- **Passenger space**  [Standard · posts and HVAC fascia](https://commons.wikimedia.org/wiki/File:R160_Interior.jpg) · [Retrofit · yellow multi-grip pole](https://commons.wikimedia.org/wiki/File:R160_refurbished.jpg) · [FIND · left LCD and angled LED rows](https://commons.wikimedia.org/wiki/File:R160_FIND.jpg)

### R179

- **Exterior**  [Z at 111 St · silver brow](https://commons.wikimedia.org/wiki/File:Bombardier_Transportation_R179_%E2%80%9CZ%E2%80%9D_Train_Leaving_111th_Street.jpg) · [Canal St · corner, sash and pockets](https://commons.wikimedia.org/wiki/File:Canal_St_IND_td_%282019-02-24%29_05_-_R179_C_Train.jpg) · [Side LED · route and terminal](https://commons.wikimedia.org/wiki/File:R179_D_train_side_distinstion_sign_on_April_2021.jpg)
- **Passenger space**  [3218 · end seats and cove trim](https://commons.wikimedia.org/wiki/File:R179_C_Train_Interior_3218.jpg) · [3015 · longitudinal split grips](https://commons.wikimedia.org/wiki/File:MTA_NYC_Subway_Bombardier_Transportation_R179_3015_interior.jpg) · [FIND · larger LCD and white lettering](https://commons.wikimedia.org/wiki/File:R179_FIND.jpg)

### R188

- **Exterior**  [7876 · faceted face and lamp wedges](https://www.nycsubway.org/perl/show?158923) · [Queensboro Plaza · train in curve](https://commons.wikimedia.org/wiki/File:R188_7_train_approaching_Queensboro_Plaza_June_2026.jpg) · [Local 7 · illuminated green circle](https://commons.wikimedia.org/wiki/File:MTA_NYC_Subway_R188_Destination_Sign_%282%29.jpg)
- **Passenger space and express sign**  [7865 · pale benches and straight posts](https://commons.wikimedia.org/wiki/File:R188_7_Local_Train_Interior_7865.jpg) · [Flushing strip · express indicator](https://commons.wikimedia.org/wiki/File:R188_7_Express_Train_Interior_Strip_Map.jpg) · [Express 7 · platform view of diamond](https://commons.wikimedia.org/wiki/File:MTA_NYC_Subway_R188_Destination_Sign.jpg)

### R211

- **Exterior**  [R211A · badge and destination split](https://commons.wikimedia.org/wiki/File:R211A_A_Train_%40_Inwood-207th_Street_July_7th_2023.jpg) · [R211A · jamb lights and side sign](https://commons.wikimedia.org/wiki/File:Broad_Channel_IND_td_%282023-09-04%29_02_-_R211A.jpg) · [R211T · cab wrap and wide opening](https://commons.wikimedia.org/wiki/File:R211T_C_Train_003.jpg)
- **Passenger space**  [4070 · dark blue floor and seating](https://commons.wikimedia.org/wiki/File:R211A_A_Train_Interior_4070.jpg) · [4199 · priority area and end display](https://commons.wikimedia.org/wiki/File:From_the_A_Train_td_%282024-07-03%29_150_-_R211A.jpg) · [4122 · full-width doorway LCD](https://commons.wikimedia.org/wiki/File:From_the_A_Train_td_%282023-09-04%29_001_-_R211_FIND.jpg)

### R46

- **Exterior**  [168 St · nearly flush storm door](https://commons.wikimedia.org/wiki/File:R46_C_Train_at_its_north_terminus_of_168_St.jpg) · [6244 · roof line and door offset](https://www.nycsubway.org/perl/show?133068) · [181 St · side-by-side lamp cups](https://www.nycsubway.org/perl/show?107095)
- **Passenger space**  [5898 · warm woodgrain and mixed seats](https://commons.wikimedia.org/wiki/File:Interior_of_R46_New_York_Subway_Train.jpg) · [Seat edge, transverse backs and pole](https://commons.wikimedia.org/wiki/File:NYCS_R46_interior.jpg) · [W · yellow window LCD, inside](https://commons.wikimedia.org/wiki/File:R46_W_Train_LCD_Signage.jpg)

### R211 variants

- **R211T**  [4044 · external bellows](https://commons.wikimedia.org/wiki/File:R211T_gangway_connection.jpg) · [4043 · hard-shell passage](https://commons.wikimedia.org/wiki/File:From_the_G_Train_td_%282026-01-07%29_02a_-_R211T_Gangway.jpg) · [4057 · exposed internal folds](https://commons.wikimedia.org/wiki/File:From_the_G_Train_td_%282025-10-28%29_08_-_R211T_Gangway.jpg)
- **R211S**  [R211S · SI local](https://commons.wikimedia.org/wiki/File:Staten_Island_Railway_R211S_at_Jefferson_Av_Station.jpg) · [R211S · express diamond](https://commons.wikimedia.org/wiki/File:R211S_Express.jpg) · [R211S · side destination](https://commons.wikimedia.org/wiki/File:SIR_R211S_%2854052850920%29.jpg)

### NYCT drawings

[R62](https://images.cf.nycsubway.org/images/cars/sheet-r62.jpg) · [R62A](https://images.cf.nycsubway.org/images/cars/sheet-r62a.jpg) · [R68](https://images.cf.nycsubway.org/images/cars/sheet-r68.jpg) · [R68A](https://images.cf.nycsubway.org/images/cars/sheet-r68a.jpg) · [R142](https://images.cf.nycsubway.org/images/cars/sheet-r142.jpg) · [R142A](https://images.cf.nycsubway.org/images/cars/sheet-r142a.jpg) · [R143](https://images.cf.nycsubway.org/images/cars/sheet-r143.jpg) · [R160](https://images.cf.nycsubway.org/images/cars/sheet-r160.jpg) · [R46](https://images.cf.nycsubway.org/images/cars/sheet-r46.jpg)

### Project references

[Body and door geometry](../../scripts/train/nyc/DIMENSIONS.md) · [Seating and grab rails](../../scripts/train/nyc/SEATING.md) · [Ceiling assemblies](../../scripts/train/nyc/CEILING.md) · [Display behavior](../../scripts/train/nyc/DISPLAYS.md) · [External sources and evidence limits](NYC-Traincar-Reference.pdf#page=31)
