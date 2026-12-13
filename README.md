# NYC Subway Simulator

Ride or drive New York City's subway in a browser. Pick a line or a train on the map, walk through the car or take over in the cab. Lines use their real route bullets, colours and station names, with express variants shown as diamonds.

**Not affiliated with the MTA. Non-commercial.** This is an unofficial fan project, adapted from the open-source [Tokyo Subway Simulator](https://github.com/oneplus7profan-jpg/tokyo-subway-simulator). It uses TypeScript, Three.js and Web Audio. Trains run on the right. Track paths follow the published route shapes for each direction. Station depths, platforms, rolling stock, signals, sound and grades are approximations. For actual travel, check official service information.

## First ride

1. Select the **L** bullet and start at **Bedford Av** toward **8 Av**. Select **Ride** to board. The doors close automatically.
2. Use **1** for the cab or **2** for the car interior. Press **C** to take over. Use **↑** for power, **N** to coast and **↓** to brake. At a stop, use **Space** for the doors.
3. Try an express: the **diamond 7** skips local stops between Queens and Manhattan.

| Control | Action |
| --- | --- |
| **Drive** | Start as driver. Close the doors with Space and wait for the interlock before applying power. |
| **1–5** or **V** | Cab, Interior, Window, Exterior and Front views |
| **W A S D** | Walk while standing in the passenger area |
| **Drag** / **wheel** / **R** | Look around, zoom or reset the view |
| **G** / **L** | Map or route profile |
| **P** / **H** / **M** | Pause, toggle HUD or mute |

## Network and trains

- 29 services and 31 stopping patterns built from the public static GTFS subway schedule, including branches such as the A to Far Rockaway, the shuttles and the Staten Island Railway.
- Numbered (A division) lines use R142-sized cars: 51 ft, 8 ft 9 in wide, three 54 in doors a side. Lettered (B division) lines use R160-sized cars: 60 ft, 10 ft wide, four 50 in doors a side. The Staten Island Railway uses R211S-sized cars. All run on third rail.
- The clock and the "real" outdoor lighting follow New York time, including daylight saving time.

## Run locally

Use Node.js 24, npm and a WebGL 2 browser. No API key is required.

```sh
npm ci
npm test
npm run build
npm start
```

Open [127.0.0.1:5287](http://127.0.0.1:5287/). For development, run `npm run dev` instead of the build and start commands. Both listen on loopback and accept a `PORT` override.

The browser loads static files from `dist/client` and requests `/api/live` from the bundled worker in `dist/server`. A purely static host cannot serve the live endpoint by itself.

## License

The original code is under the [MIT License](LICENSE). Media and data have [separate terms and credits](ASSETS.md). Map data © OpenStreetMap contributors under [ODbL 1.0](public/data/README.md). See the [service data](public/licenses/live.md) and [audio credits](public/licenses/audio.md).
