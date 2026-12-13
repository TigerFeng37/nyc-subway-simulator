# Rolling stock models

The cars are original 3D models built in code for Three.js (`src/train/`). They are New York style, not replicas of any specific car class, and carry no operator name or logo. Units are metres. Each car's origin is on the top of the rail at the centre of the car, with the front facing -Z.

## Car families

| Routes | Model basis | Length | Width | Doors per side | Gauge |
| --- | --- | --- | --- | --- | --- |
| Numbered routes (A division) | 51 ft car | 15.6 | 2.69 | 3 | 1.435 |
| Lettered routes (B division) | 60 ft car | 18.35 | 3.05 | 4 | 1.435 |
| Staten Island Railway | 75 ft car | 22.86 | 3.05 | 4 | 1.435 |

The dimensions, door positions, train lengths and colours live in `src/train/fleet.ts`. They are approximations from published figures, rounded for the game. All cars take power from a third rail, so they have contact shoes and no pantograph.

## What is modelled

- Stainless body with horizontal fluting on the lower sides, paired side windows, sliding doors with tall narrow windows, roof air-conditioning units and exterior door lamps.
- A flat cab end with a black mask, a centre storm door, real window openings, a lit route bullet, destination and service signs, and head, tail and marker lamps.
- Interior with moulded bucket benches, floor-to-ceiling stanchions, overhead grab bars, ad cards, a strip map and next-stop displays.
- A driver's cab with a mph speed gauge, train status display, master controller and labelled switches. Displays and the controller follow the simulation.

Route bullets are plain circles (diamonds for express variants) in the route colours from the public static GTFS feed, drawn in `src/train/nyc.ts`.

## References

- Dimensions and door counts: public descriptions of New York subway car classes, for example the Wikipedia articles on the R142, R160 and R211 cars.
- Route colours: `route_color` in the public static GTFS feed (`public/data/rail.json` records the feed version).
- Photographs were used only as visual references for proportions. No photograph, drawing or 3D file is included in the models.
