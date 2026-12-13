# Rolling stock models

The cars are original 3D models built in code for Three.js (`src/train/`). They follow the published dimensions and the general look of each New York car class. They are not copies of any existing drawing, photograph or 3D model, and they carry no operator name or logo. Units are metres. Each car's origin is on the top of the rail at the centre of the car, with the front facing -Z.

## Car classes

| Class | Lines in the game | Length | Width | Doors per side | Door width |
| --- | --- | --- | --- | --- | --- |
| R62 | 3 | 15.56 | 2.621 | 3 | 1.27 |
| R62A | 1, 6, 42 St Shuttle | 15.56 | 2.621 | 3 | 1.27 |
| R68 | B, D, Franklin Av Shuttle | 22.77 | 3.048 | 4 | 1.27 |
| R142 | 2, 5 | 15.65 | 2.68 | 3 | 1.372 |
| R142A | 4 | 15.65 | 2.621 | 3 | 1.372 |
| R188 | 7 | 15.65 | 2.621 | 3 | 1.372 |
| R143 | L | 18.352 | 2.979 | 4 | 1.27 |
| R160 | E, F, J, Z, M, N, Q, R, W | 18.352 | 2.979 | 4 | 1.27 |
| R211A | A, C, Rockaway Park Shuttle | 18.35 | 3.048 | 4 | 1.473 |
| R211T | G | 18.35 | 3.048 | 4 | 1.473 |
| R211S | Staten Island Railway | 18.35 | 3.048 | 4 | 1.473 |

The table, colours and the line-to-class mapping live in `src/train/classes.ts`. Each line uses the class that runs most of its service. Door positions are evenly spaced estimates, car numbers are illustrative, and colours are approximations from photographs. All cars take power from a third rail, so they have contact shoes and no pantograph.

## What differs by class

- Cab end: stainless/fibreglass with a black window band (R62, R62A), a rounded fibreglass bonnet (R68), a full black upper mask (R142, R142A, R188, R143, R160), or a blue end with large windows (R211).
- Body: window and door window sizes, rollsigns in the end windows or an LED letterboard sign, door indicator lamps, and the blue sill stripe with gold lines on the R211.
- Interior: orange and yellow bucket seats (R62, R62A), L-shaped seating with cross seats (R68), blue or grey-blue cantilevered benches (New Technology Trains), blue seats with yellow flip seats (R211), straight or looped stanchions, fluorescent or LED lighting, printed strip maps, lit strip maps, LCD displays or wide screens over the doors, and an open gangway (R211T).

Authored GLB models can replace any class; see `public/models/trains/README.md`.

## References

- Dimensions, door counts, door widths and fittings: the Wikipedia articles on the R62, R62A, R68, R142, R142A, R143, R160, R188 and R211 cars.
- Seat colours of the older cars: press coverage of the orange-and-yellow seats on the R46, R62 and R68 (6sqft, 2024).
- Route colours: `route_color` in the public static GTFS feed (`public/data/rail.json` records the feed version).
- Photographs were used only as visual references. No photograph, drawing or 3D file is included in the models.
