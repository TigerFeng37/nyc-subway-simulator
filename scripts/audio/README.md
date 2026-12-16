# NYC subway sound

## Try it

Start a downtown 6 at **14 St–Union Sq** and listen from the platform or inside a car. The R62A gives a two-note warning and the mechanical close. Switch to the R142 for the Astor Place call and Charlie Pellett’s original “Stand clear of the closing doors, please.” The stop pattern, direction and actual selected train determine the audio. **Settings → Train announcements** leaves the chimes and effects on when you turn speech off. The standalone HTML starts silent. Press **M** or select **Sound** to start its local mixer.

To compare traction, try the **J at Myrtle Av** with the R179 and then the R143. For a slow curve, take the downtown **6** around **Old City Hall** and switch between the first and last car. In **Drive**, close the doors with **Space**. Once they lock, use **↓** to move through the brake notches, **N** to return to neutral and **↑** for power.

The local [before-and-after player](../../artifacts/audio/Traction/index.html) compares the master controller, the City Hall loop and all 16 series. Switch between motor clips to hear the same point in the acceleration or braking sequence. The [27-second preview](../../artifacts/audio/Traction/Train-sounds.wav) covers the handle, an L departure and the loop.

In the local [listening library](../../artifacts/audio/NYC-Recordings/index.html), select a track to audition it, or select WAV or MP3 to save it. The [ZIP](../../artifacts/audio/NYC-Recordings.zip) contains the same player, 24 original Freesound HQ MP3 previews, nine trimmed excerpts, 15 game cues and a catalog. Extract the ZIP before opening the player. The library can be recreated with `collect.py` below. It is a local artifact and is excluded from the website and standalone build.

For quick comparisons, run these commands from the repository root with Node 24 or newer. Each renders the production mixer over a simulated one-stop ride. The example starts with a shorter dwell than the interactive platform view.

```sh
node scripts/audio/render.mjs NYC6 635 passenger 1 artifacts/audio/r62a.wav R62A
node scripts/audio/render.mjs NYC6 635 passenger 1 artifacts/audio/r142.wav R142
node scripts/audio/render.mjs NYCL L03 passenger 1 artifacts/audio/r143.wav
node scripts/audio/render.mjs NYCF D17 cab 1 artifacts/audio/siemens.wav
```

## Announcements and doors

- R46, R62, R62A, R68 and R68A never request the PA bank. The mixer also refuses to install it on these cars. A single higher two-note chime plays at closing. Air, slide, impacts and interlock clicks remain audible.
- On equipped cars, the PA constructs a route and destination call when there is time, otherwise just the next stop. Short or interrupted dwells can defer that message until departure. Approach calls use the actual next scheduled stop, including express and short-turn service. Terminal calls include an exit message.
- Both versions use the onboard [50th Street recording](https://freesound.org/people/carroll27/sounds/187315/) for the closing warning. [Charlie Pellett described the original take to CBS New York](https://www.cbsnews.com/newyork/news/sweet-spot-voice-of-the-subway/). The edit runs from 2.760 to 5.177 seconds in the recording. It reduces ventilation noise using the pause before “Stand” and preserves the pitch and pacing. The chime is a separate cue. There is no text-to-speech version of this line.
- At normal speed an automatic close can start the warning 2.317 seconds before the door command. A manual close starts it on command. The chime waits until the recording ends. At 2×, stop calls can still play and the spoken closing warning is omitted. At 4×, both fleets use short two-note edits with no speech.
- The default PA has 530 keys covering 496 station IDs, 30 service patterns and four shared messages. Repeated names share samples. The other calls are synthesized offline with [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) and contain approximate pronunciations. The 12 kHz mono G.711 µ-law index includes the closing clip’s source and edit points. The worklet reads individual samples without expanding the entire bank to floats. There is no runtime TTS or remote audio request.
- The [NYC effects and voice credits](../../public/licenses/audio.md) include clip boundaries. The higher and lower chimes are artistic assignments from two NYC field recordings. The source metadata does not establish an exact car number.

### Sources and local preview

The [C line](https://freesound.org/people/izzylikesnoise/sounds/824669/), [F train](https://freesound.org/people/swelltoe77/sounds/160537/), [Montrose L](https://freesound.org/people/8ahpu/sounds/238303/), [hans](https://freesound.org/people/hans/sounds/63850/) and [flcellogrl](https://freesound.org/people/flcellogrl/sounds/194782/) recordings capture the same warning on other trains. The 50th Street recording has the complete phrase and a clear break before the chime. The [Union Square platform call](https://freesound.org/people/taknation/sounds/123904/) stays in the library because it states a specific wait time.

The optional local pack also uses [jerk01’s R160 last stop](https://freesound.org/people/jerk01/sounds/86938/) for the exit message. The recordists applied CC0 to the 50th Street and R160 recordings. Rights to redistribute the underlying announcements remain unverified in both builds. Review [CC0’s other information](https://creativecommons.org/publicdomain/zero/1.0/) and the [MTA licensing program](https://www.mta.info/doing-business-with-us/licensing-program) before redistribution. Two reference MP3s by flcellogrl carry [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) and are credited individually in the library.

Once `artifacts/audio/recorded/pa.{json,wav}` exists, use one of the commands below. The first creates a separate [local HTML preview](../../artifacts/audio/NYC-Recorded-PA.html) that opens on the L at Union Square. Press **M**, then **Ride**. The standard game opens on a chime-only R62A. Select the L to hear the same recorded warning there. The environment variable applies only to the local development server and audio renderer.

```sh
node scripts/union-study/build.mjs --local-pa
VITE_RECORDED_PA=1 npm run dev
VITE_RECORDED_PA=1 node scripts/audio/render.mjs NYCL L03 passenger 1 artifacts/audio/local-L.wav
```

## Traction and the environment

[The simulation adapter](../../src/audio.ts) selects the drive from the actual car series and lead number, including after a transfer. [The mixer](../../public/audio/rail.js) derives wheel rotation from speed and the model’s 34-inch rolling diameter. [The traction model](../../public/audio/traction.js) follows motor speed and torque, with a little spread around each electrical tone. On coast, the powered sounds fall away while the wheels and gears keep turning. Electric braking brings the drive back in, then gives way to friction near rest.

Short-time spectra of field recordings helped identify the prominent tones on departure and braking. An induction pickup captures switching frequencies directly. A microphone in a car or on a platform often picks up the second harmonic more clearly. The [equipment comparison](https://www.youtube.com/watch?v=jUBBa7sIt1c) and the references below informed the groupings. Recordings identified by route alone cannot establish a car number. Gear ratios, resonances, switching speeds and differences between bodies are listening estimates.

| Train family | What to listen for | Reference |
| --- | --- | --- |
| R46, R62 | GE DC brush noise, a growl through 245–350 Hz and a smaller peak near 410 Hz | [R46 on the N, first 10 s](https://www.youtube.com/watch?v=CyUhQVrTu_A), [A train, 45–48 s](https://freesound.org/people/olofgud/sounds/640941/) and [Q train, 53–56 s](https://freesound.org/people/SoundsExciting/sounds/570817/) |
| R62A, R68, R68A | Westinghouse DC with a slower growl, a crest around 8 mph and a quieter upper note | [R62 and R62A equipment](https://www.nycsubway.org/wiki/R-62_%28Kawasaki%29_--_R-62A_%28Bombardier%29), [R62A cab leaving 86 St](https://www.youtube.com/watch?v=6MIgcLEk9rM&t=19s), [R62A car 2456 braking](https://www.youtube.com/watch?v=hWaLQevvFKU&t=32s) and [R68 car 2828](https://www.youtube.com/watch?v=dV3bwOwwXs8) |
| R142, Alstom R160 | ONIX steps through 380, 665 and 1,290 Hz. Listen for the growing 760 Hz tone, shorter 1,330 Hz step and higher bands around 2,580, 2,860 and 2,475 Hz. | [ONIX 800 data sheet](https://www.steane.com/images/documents/Alstom/New%20York%20City%20Transit%20-%20R34142%20-%20ONIX%20800.pdf#page=2), [induction notes](https://www.youtube.com/watch?v=KhnxXwO_zAM), [Brighton line at 1:06](https://www.youtube.com/watch?v=VTu5gwmYCCw&t=66s) and [R160 departure, 15–20 s](https://commons.wikimedia.org/wiki/File:A_R160_R_train_leaving_station.ogv) |
| R142A, R143, R188 | Adtranz rises to 1 kHz, holds, then drops twice. Listen for the 878 Hz catch on the L and a stronger initial octave on the 7. On braking, the high note dips toward 810 Hz as it fades. | [Induction notes](https://www.youtube.com/watch?v=dTILIhPkUvo), [R142A](https://freesound.org/people/michaelper22/sounds/35614/), [Montrose L, 55–65 s](https://freesound.org/people/8ahpu/sounds/238303/), [R188 on the 7, 8–16 s](https://www.youtube.com/watch?v=V5C7rUDu4qM&t=8s), [L, 40–42 s](https://freesound.org/people/kyles/sounds/635749/) and [7, 39–41 s](https://freesound.org/people/polymorpheva/sounds/370030/) |
| R160B, leads 8843–9102 | Siemens starts with a 400 Hz carrier. The 800 Hz tone climbs toward 1.2 kHz, falls and rises again. | [R160 assignments](https://en.wikipedia.org/wiki/R160_%28New_York_City_Subway_car%29), [Siemens induction notes](https://www.youtube.com/watch?v=49p9vj67LNw) and [N train, 32–39 and 64–72 s](https://freesound.org/people/reconsider59/sounds/397990/) |
| R179 | MITRAC opens with two broad tones around 1.25 and 1.4 kHz. A narrow whistle rises from 1 to 1.5 kHz before dropping to 900 Hz. Braking reverses the changes. | [Car 3266 leaving Mott Av](https://www.youtube.com/watch?v=FrfTMKWF8fs&t=13s), [braking at 1:25](https://www.youtube.com/watch?v=FrfTMKWF8fs&t=85s) and [another departure at 2:11](https://www.youtube.com/watch?v=FrfTMKWF8fs&t=131s) |
| R211A, R211T, R211S | The 840 Hz OptONIX tone builds over the opening band around 420 Hz, followed by two rising sweeps. | [Alstom R211 propulsion](https://www.alstom.com/press-releases-news/2025/7/alstom-supply-kawasaki-propulsion-components-new-subway-cars-mta-new-york-city-transit), [R211 braking and departure at 0:12 and 0:42](https://www.youtube.com/watch?v=qa1p7xb-ls8&t=12s), [modulation study](https://www.bilibili.com/video/BV1KdEqzLEqN/) and [A train, 308–319 s](https://freesound.org/people/Thel200ster/sounds/757583/) |

### Tight curves and cab controls

Both trucks of every car sample the track. Distance to the listener weights their contributions. The signed mean steers the stereo image, while the root mean square keeps opposite bends in a crossover audible. Tight bends excite several narrow wheel resonances, even at walking speed in neutral. They drift and swell independently, then fade as the trucks clear the curve. The pitches near 1.14, 2.01, 2.93, 4.03 and 4.96 kHz come from comparing the [City Hall loop](https://commons.wikimedia.org/wiki/File:6_Train_pulling_through_City_Hall_station_%2832281%29.webm) with [South Ferry](https://commons.wikimedia.org/wiki/File:South_Ferry_departure_vc.ogv). The mix keeps the squeal quiet enough to hear the motors and the track joints.

The master controller uses six short synthesized clicks. Each combines a low impact, a metal tick and a spring rebound. The handle skips the last variation, changes pitch with direction and seats harder at neutral and the ends of travel. Holding it against the emergency stop triggers the valve once. In the cab, manual door buttons make a lighter click. Underfloor contactors on the DC cars operate separately. No new sampled audio ships with these effects.

Platform and street loops crossfade at tunnel portals. Doors and the listener's distance from the train affect how much of the train is audible. Bridges add low-frequency vibration and wind. Opposing trains use relative speed and distance for pitch and level. Walking triggers alternating tile impacts based on distance actually covered after collision constraints. Select the cab, window, platform or passenger view to compare. Some ventilation, brakes and running noise still come from the original common [field bank](../../public/licenses/audio.md).

## Rebuild the audio

No Python dependencies are needed for normal gameplay. The rebuild was tested on Python 3.11 with Node 26, curl, libsndfile 1.2.2 and [kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx). Run from the repository root. The source [manifest](recordings.json) contains original page URLs, recordists, terms, HQ preview links and SHA-256 hashes. A changed hash stops the import for a new source and timing review.

```sh
python3 -m venv .cache/audio-venv
source .cache/audio-venv/bin/activate
python -m pip install numpy==2.4.6 scipy==1.17.1 soundfile==0.14.0
python scripts/audio/field.py
python scripts/audio/collect.py
```

The optional speech rebuild needs the [v1.0 model and voice presets](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0). Weights and intermediate clips stay under `.cache/nyc-audio`. The voice script reads actual station and service keys from the simulator. Regenerate after changing the stop list or pronunciation rules.

```sh
python -m pip install kokoro-onnx==0.6.1 onnxruntime==1.32.0 num2words==0.5.14
mkdir -p .cache/nyc-audio/kokoro
(
  cd .cache/nyc-audio/kokoro || exit 1
  base=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
  curl -fLsS --retry 2 -O "$base/kokoro-v1.0.onnx" -O "$base/voices-v1.0.bin"
  shasum -a 256 -c <<'SUMS'
7d5df8ecf7d4b1878015a32686053fd0eebe2bc377234608764cc0ef3636a6c5  kokoro-v1.0.onnx
bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d  voices-v1.0.bin
SUMS
)
python scripts/audio/announcements.py
python scripts/audio/announcements.py --recorded
```

Run `node --test tests/audio.test.mjs tests/nyc-audio.test.mjs tests/traction.test.mjs` for PCM, scheduling, fleet, curve and controller checks. With `npm run dev` running, `node scripts/audio/browser.mjs` measures motor and curve levels through AudioWorklet and compatibility playback and checks network requests in Chromium. Match the server's `PORT` and `VITE_RECORDED_PA` environment variables when overriding them. Run `node scripts/union-study/build.mjs` to refresh the standalone HTML.
