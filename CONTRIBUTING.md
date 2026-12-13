# Contributing

Issues and pull requests are welcome. A short report with the line, station, direction and camera view is often enough to reproduce a problem.

This is an unofficial, non-commercial fan project. Not affiliated with the MTA. Do not add the agency's name, logo or official artwork anywhere except the existing disclaimer.

## Run a local copy

Use Node.js 24 and a browser with WebGL 2. From the repository root, run each command in order.

```sh
npm ci
npm test
npm run build
npm start
```

Open [the local game](http://127.0.0.1:5287/). The server uses the built files. After a source change, stop it, rebuild and restart it.

## Check a change

1. Select the **L** and start at Bedford Av toward 8 Av. Choose **Ride**. Watch the doors close and the train leave for 1 Av.
2. Press **1** for the cab, **2** for the passenger area or **4** for an exterior view. Press **C** to switch between riding and driving. Press **G** to check the train on the map.
3. For a route, train or platform change, try the affected section in both directions. Trains run on the right: check the platform edge, door side and signs. For an express change, also try a diamond service such as the 7 express. For a visual change, compare screenshots from the same view and lighting.

In the pull request, explain what changed, how to reproduce it, which checks passed and what remains untested. Include the browser and device for graphics or performance reports. Keep unrelated changes separate.

## Interface text

The interface is English only. Write strings directly. `tr()` in `src/i18n.ts` remains only so older call sites compile. Keep station names, GTFS route ids and stop ids intact: they are routing keys. Try a narrow screen and a long station name such as Jackson Hts-Roosevelt Av.

## Assets and data

For each contribution, identify the creator, source, license or permission, required credit and edits. For a dataset, also record the release date, units and conversion steps. If redistribution rights are unclear, share a source link and describe the asset before uploading any files.

Leave out credentials, personal information, build output and local caches. Use small synthetic examples when testing a new feed.
