# Run NYC Subway on iPhone

The Xcode target requires iOS 17 or later. It ships the full web client, including the map, rolling stock, sound banks, textures and licenses. After installation you can unplug the phone and play offline. The credits link to external sites that require a connection.

## Install from a Mac

Use the full Xcode app with iOS support, Node.js 24 and npm. In the repository root, run `npm ci` once for a fresh checkout. Then run

```sh
npm run ios
```

This builds the current checkout and opens [NYCSubway.xcodeproj](../ios/NYCSubway.xcodeproj). Xcode copies `dist/client` into the app as a folder. Repeat the command after changing game code or assets. Swift-only changes need just a new Xcode build.

1. For a simulator, choose the **NYCSubway** scheme, select an installed iPhone simulator and press **⌘R**. You can skip signing.
2. For a physical phone, connect and unlock it, then accept the pairing prompts. If prompted, enable [Developer Mode](https://developer.apple.com/documentation/xcode/enabling-developer-mode-on-a-device) under **Settings → Privacy & Security**. Restart and confirm on the phone.
3. In **Xcode → Settings → Apple Accounts**, sign in. Select the blue project, then **Targets → NYCSubway → Signing & Capabilities**. Keep automatic signing on and select your team. If the bundle ID is taken, change it to a unique one.
4. Select the phone as the run destination and press **⌘R**. See [Apple’s guide to running on a device](https://developer.apple.com/documentation/xcode/running-your-app-on-simulated-or-physical-devices). A free [Personal Team](https://developer.apple.com/help/account/basics/about-your-developer-account) works for testing. Its provisioning profile expires after seven days, so run the app from Xcode again to renew it.

## Check a demanding station

Try **6 → 14 St–Union Sq → Ride** with **Settings → Graphics → Auto** first. Drag to look around, switch to **Drive**, rotate to landscape, close the doors and tap **Power** once the doors lock. Repeat on **High**. If the trip stops, select **Low** on the map before starting a fresh trip. Settings are separate from Safari.

With a simulator selected, **⌘U** runs the High graphics test covering the platform, cab, rotation, departure and pause. To run the same test from a terminal, substitute an installed simulator name if needed.

```sh
npm run build
xcodebuild -project ios/NYCSubway.xcodeproj -scheme NYCSubway \
  -destination 'platform=iOS Simulator,name=iPhone 17' \
  -parallel-testing-enabled NO test
```

## Memory and rendering

The app uses SwiftUI and [WKWebView with a local URL scheme](https://developer.apple.com/documentation/webkit/wkurlschemehandler). Root-relative requests resolve inside the app bundle. There is no local server. The simulation, Three.js WebGL 2 renderer, touch controls and audio use the same code as the website.

On iOS, the game bounds the first frame before adaptive rendering can react. High keeps its lighting and reflection effects, with a 1.5× pixel ratio limit and a target of at most 960,000 pixels. It skips multisample buffers. Printed station signs, large surface textures and on-train graphics use smaller backing images. This can soften small type and fine edges. The same changes apply to Safari and Home Screen after deploying an updated web build.

The simulator cannot establish a real phone’s memory limit. If the app or page disappears, note the time, device, iOS version, graphics setting, line, station and view. Check [Apple’s memory termination reports](https://developer.apple.com/documentation/xcode/identifying-high-memory-use-with-jetsam-event-reports) for a matching app or WebKit process. In a debug build you can also inspect the web view from Safari on the Mac.

## If native rendering is needed

[Tauri on iOS](https://v2.tauri.app/reference/webview-versions/) also uses WebKit. [React Native WebGPU](https://wcandillon.github.io/react-native-webgpu/docs/integrations/three-js) can render outside the web view and reuse TypeScript simulation logic and train models. Its Three.js integration uses `WebGPURenderer`. The [Three.js migration guide](https://threejs.org/manual/pages/webgpurenderer) explains why custom shader materials, `onBeforeCompile` hooks and post-processing need porting.

For an initial comparison, load one R62A cab and coach, recreate one platform sign with a native texture and measure memory and frame times on the same phone at Union Square. The full port would also need the interface, canvas painters, Web Audio and asset loading adapted to React Native.
