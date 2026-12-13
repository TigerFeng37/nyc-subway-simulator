# Service status and train positions

This simulator is an unofficial, non-commercial fan project with no affiliation with any transit agency. Train positions on the map and the ride simulation run separately. For real trips, check the operator's official information.

## Reading the map

| Label | What it shows | What is estimated |
| --- | --- | --- |
| Live | Trains from the public real-time subway feeds: route, direction, the station the train is at or heading to, its remaining stops and destination | The exact position between two stations, interpolated from predicted arrival times and typical running times |
| Timetable estimate | Trains the published schedule has running at this moment | Everything: delays, cancellations and service changes are not reflected |

## Sources

- **Real-time train positions and predictions:** the public New York City subway GTFS-realtime feeds, one per group of routes (1-7 and 42 St Shuttle; A C E, Rockaway Park Shuttle; B D F M, Franklin Av Shuttle; G; J Z; L; N Q R W; Staten Island Railway). They are open, need no key, and are used under the publisher's developer terms. This project is not endorsed by the publisher.
- **Service status:** the public subway alerts feed. Only the category of each active alert (for example "Delays" or "Planned - Part Suspended") is shown, never the published wording. Station notices, boarding changes and extra service are not counted as disruptions.
- **Timetable fallback:** the public static subway GTFS (`gtfs_subway.zip`), reduced to stopping patterns and departure times by `scripts/prepare-feed.mjs`. The bundled version is listed in `server/data/timetable.json` under `version`.

Route letters and numbers, colors and station names are factual descriptions of the services, not logos.

## How trains are placed

Each realtime trip is matched to the game line (stopping pattern) of its route that serves the most of its remaining stations. Stops a trip makes that are not on that pattern, such as late-night local stops on an express pattern, are passed through, and the train is labelled Local. A train is shown:

- at a station when the feed says it is stopped there;
- between the previous and next station otherwise, moving at the typical scheduled running time for that block. A later, later-arriving prediction holds the train in place instead of moving it backwards;
- at its origin platform from shortly before departure, when the trip has not started yet.

Trips not yet assigned to a train, trips with no remaining stops and trains not heard from for 15 minutes are left out.

## Updates and gaps

`GET /api/live` returns `trains` (live) and `estimates` (timetable). `basis` is `live` or `timetable`. `now` and `updatedAt` are Unix milliseconds. Station indices start at 0 in each line of `rail.json`, in GTFS direction 0 (northbound) order: `dir` 1 is northbound, -1 southbound. `to` is `null` while stopped. `stopIndices` lists the stations the train still calls at.

Feeds are fetched only when a browser asks: positions at most every 30 seconds and alerts every 60 seconds, shared by every viewer of one server. A position feed older than 3 minutes, or one that fails, is treated as unavailable. When a route group has no usable feed, or a route has no live trains at all, its lines fall back to the timetable. `feeds` reports each group as `trains-<group>`, plus `trains` (all groups) and `alerts`: `ok`, `stale` or `unavailable`.

Times follow New York, including daylight saving changes. The subway runs 24 hours a day: trains after midnight are read from both today's and yesterday's service day, as GTFS times past 24:00 require. Holidays follow the schedule's own calendar exceptions. A line with no train scheduled within 30 minutes is reported as having no service now.

## Commands

Use Node.js 24 from the project root.

| Command | Purpose |
| --- | --- |
| `node --test tests/live.test.mjs` | Offline checks: New York time and DST, calendars, pattern matching, protobuf decoding, placement, fallback, alerts |
| `node scripts/live/check.mjs` | Connects to the real feeds and prints feed states and live/timetable counts per line |
| `node scripts/prepare-feed.mjs` | Downloads the static GTFS and regenerates `server/data/stops.json` and `timetable.json`. Run it after `public/data/rail.json` changes |
