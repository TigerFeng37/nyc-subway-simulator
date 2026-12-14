# NYC subway sound

## Try it

Start a downtown 6 at **14 St–Union Sq** and listen from the platform or inside a car. The R62A gives a two-note warning and the mechanical close. Switch to the R142 for the Astor Place call and Charlie Pellett’s original “Stand clear of the closing doors, please.” The stop pattern, direction and actual selected train determine the audio. **Settings → Train announcements** leaves the chimes and effects on when you turn speech off. The standalone HTML starts silent. Press **M** or select **Sound** to start its local mixer.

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

[The simulation adapter](../../src/audio.ts) sends speed in m/s, power, braking, position, curvature, platform clearance, door opening and listener state. [The mixer](../../public/audio/rail.js) derives wheel frequency from speed divided by rolling circumference. Motor orders, gear mesh and carrier tones follow that frequency and torque with independent phases. Power fades during coasting. Braking brings back the descending drive sound and blends in friction near rest. Joint impulses follow each bogie's axle locations. The model uses the game rig's 34-inch wheels and bogie spacing. Gear ratios, seam positions, sound levels and changeover speeds are approximations for sound design.

| Train family | What to listen for | Reference |
| --- | --- | --- |
| R46, R62/A, R68/A | DC motor, brush texture, gear whine and successive contactor clicks | [R62/A fleet notes](https://www.nycsubway.org/wiki/R-62_%28Kawasaki%29_--_R-62A_%28Bombardier%29) |
| R142, Alstom R160 | Stepped carrier bands around 380, 665 and 1,290 Hz with further changes under load | [ONIX 800 data sheet](https://www.steane.com/images/documents/Alstom/New%20York%20City%20Transit%20-%20R34142%20-%20ONIX%20800.pdf#page=2) and [induction recording notes](https://www.youtube.com/watch?v=KhnxXwO_zAM) |
| R142A, R143, R188 | Interrupted rising tone, plateau and drop | [Adtranz recording notes](https://www.youtube.com/watch?v=dTILIhPkUvo) and the [Montrose L departure](https://freesound.org/people/8ahpu/sounds/238303/) around 55–65 seconds |
| R160B, leads 8843–9102 | Siemens profile starting around 400 Hz | [R160 assignments](https://en.wikipedia.org/wiki/R160_%28New_York_City_Subway_car%29) and [Siemens recording notes](https://www.youtube.com/watch?v=49p9vj67LNw) |
| R179 | Separate rising and falling MITRAC bands | [R179 equipment](https://en.wikipedia.org/wiki/R179_%28New_York_City_Subway_car%29) |
| R211A, R211T, R211S | Higher, smoother carrier profile | [Alstom R211 propulsion](https://www.alstom.com/press-releases-news/2025/7/alstom-supply-kawasaki-propulsion-components-new-subway-cars-mta-new-york-city-transit) |

The video references informed synthesis only. No video audio is included. The system models a family resemblance and does not reproduce measured inverter electronics.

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

Run `node --test tests/audio.test.mjs tests/nyc-audio.test.mjs` for PCM, scheduling, fleet and acoustic checks. With `npm run dev` running, `node scripts/audio/browser.mjs` verifies AudioWorklet, compatibility playback and network requests in Chromium. Match the server's `PORT` and `VITE_RECORDED_PA` environment variables when overriding them. Run `node scripts/union-study/build.mjs` to refresh the standalone HTML.
