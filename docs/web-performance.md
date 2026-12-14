# High graphics on the web and iPhone Home Screen

The downtown 6 at 14 St–Union Sq opened faster and linked 46 fewer WebGL programs. The installed Home Screen app completed two trips in the iOS simulator. The original crash on a physical iPhone remains unexplained. Keep the web path under test, with a physical phone as the next check before relying on High.

## Union Square benchmark

The baseline was the working tree immediately before the shader changes, including the existing iOS texture and frame limits. Both builds ran from local production previews on the same M1 Max Mac. Each run opened a fresh browser, selected the R62A on the downtown 6 at station 635 with High and daytime lighting, then ran Ride, Drive and Ride again. Each trip exited to the map. The table gives medians from three runs per build per configuration, alternating build order.

| Browser | First Ride | Drive | Second Ride | First Ride shader warmup |
| --- | ---: | ---: | ---: | ---: |
| Chrome 158, desktop | 3.02 → 2.37 s | 2.11 → 1.67 s | 2.17 → 1.72 s | 269 → 167 ms |
| Chrome 158, mobile emulation | 3.51 → 2.20 s | 2.55 → 1.51 s | 2.61 → 1.47 s | 339 → 214 ms |
| Playwright WebKit 27.2, mobile emulation | 3.68 → 2.36 s | 2.66 → 1.75 s | 2.66 → 1.75 s | 219 → 136 ms |

Desktop rendered at 1366 × 812. The mobile runs used Playwright's iPhone 15 Pro profile and simulated standalone display mode. The drawing buffer was 590 × 1278 for Ride and 1278 × 590 for Drive. Both engines ran on the Mac. Browser launches were fresh, but earlier profiling could have populated OS and GPU caches. These numbers do not predict first install time.

Opening time runs from the trip click until the loading overlay hides. It includes asset loading, scene construction, warmup and initial rendering. Warmup measures the wall time of Three.js `compileAsync`, including submission and waiting. Synchronous submission for the first Ride fell from 119 to 88 ms in mobile Chrome and 70 to 51 ms in WebKit. Mean frame intervals over the next 60 animation callbacks stayed near 16–17 ms. There was no clear steady frame rate gain.

## What changed

The original Chrome trace spent about 5 ms in 403 material callbacks, including default hooks. Most of the gain came from doing less work around those callbacks.

* Eight temporary shader programs were linked three times each. Three.js releases a program when its last material is disposed. Holding the capture materials until the opening set of cars is complete avoided 16 repeat links. Cab and coach use a common shader key with independent light grids and bounds. Later streamed captures release their materials immediately.
* Passing trains now use the player's shadow boundary shader on non-receiving meshes. Three.js checks `receiveShadow` before sampling. This removed 17 variants while leaving the meshes' shadow flags alone. Removing an unused cubemap warmup saved one more link. These changes alone brought the first Ride from 133 to 99 links.
* The downtown trip starts far past the last outdoor section. Skipping the unreachable skyline, street lighting, traffic, sky panoramas and facade atlas brought it to 87 links. The route check retains a 2.5 km rear margin, outdoor transfers, Wilson Av and bridge resources. The Bronx-bound 6 from the same platform still prepares outdoor scenery.

First Ride went from 117 distinct shader source pairs in 133 links to 87 in 87 links. The scene warmup portion went from 92 links to 63. Three.js retained 109 programs before and 79 after. Drive went from 130 to 84 links with 106 to 76 retained. The second Ride matched the first on each build. Each trip creates a renderer and links its own programs. No context loss or page errors occurred in the paired runs.

In a separate trace, estimated cumulative `texStorage2D` requests on mobile Ride fell from 266.79 to 254.82 MiB. This approximation counts a cube six times, allows 1.33× for mipmaps, and assumes 8 bytes per RGBA16F pixel and 4 otherwise. It includes storage later released and omits other allocations. Chrome's sampled JS heap after first Ride fell from a median 256 to 168 MiB, with garbage collection uncontrolled. Neither measure establishes peak device memory.

With a fixed clock and random seed, the first platform and cab frames at Union Square differed by at most one level per 8-bit RGB channel in Chrome and WebKit. At elevated Parkchester the Chrome platform also stayed within one level. The cab had a few larger differences through the windows, comparable to repeated captures of the same build.

## Repeat the check

Use `npm run build` followed by `npm start`. In another terminal run the following with Chrome and Playwright WebKit available. Set `PORT` in both terminals to override 5287. Set `CHROME` to select a specific Chrome executable.

```sh
node scripts/profile-shaders.mjs chrome
node scripts/profile-shaders.mjs webkit
node scripts/profile-shaders.mjs chrome --desktop
node scripts/profile-shaders.mjs chrome --trace
```

Use the separate `--trace` pass to count unique vertex and fragment source pairs and estimate texture requests. Collect timing and heap samples without that flag. The profiler runs outside the game bundle. `npm run test:browser` also checks that the preview serves the manifest and icon.

## Home Screen check

The manifest and touch icon support an online standalone launch. The web build has no offline asset cache. The [bundled iOS app](ios.md) remains a separate option for offline play.

On an iPhone 17 simulator running iOS 26.5, Safari added the optimized local preview to the Home Screen. Launching its icon opened the standalone web app. On High it loaded the platform, switched to Drive, rotated to landscape, closed the doors, accepted Power, paused, exited and loaded Ride again. UI automation observed roughly 22 seconds to clear the loading overlay on the first Ride and 4.5 seconds on the repeat. The polling intervals, simulator and cache state differ from the host benchmark.

For the physical check, open the updated site in Safari, add it to the Home Screen with **Open as Web App** enabled and launch from the icon. Select High and repeat the same sequence. Record the phone model, iOS version and time of any reload or exit. Compare with Safari on the same device. If the app disappears, look for a matching WebKit process in [Apple's memory termination reports](https://developer.apple.com/documentation/xcode/identifying-high-memory-use-with-jetsam-event-reports). A matching report or a captured WebGL error would help distinguish process termination from a rendering failure.
