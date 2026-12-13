# Running and interior sounds

Recorded ambience is rearranged to follow the wheels, motors and doors of the simulated train. What you hear changes with the car and camera you choose. The sound bank ships with the game, so it plays even when the live feed is down.

## How the sound follows the train

- **Power, coasting and braking.** Motor harmonics, gear whine and inverter pitch follow wheel speed and the drive state. Power builds with the notch. While braking, regenerative tones fade and friction and air release are added just before the stop.
- **Wheels.** The bogies of the selected car and its neighbours strike a click when their axles cross virtual rail joints. Spacing, ring and strength change with speed, curvature and station areas.
- **Doors.** Chimes, sliding, the door stop and the lock follow the simulation clock. The platform side is louder, and platform ambience opens up with the doors.
- **Space and position.** Wind and high-frequency loss change between the cab, interior, window, exterior and front views. Reflections change as the selected car enters or leaves a tunnel. Opposing trains change in level and pitch with train length, listener position and relative speed.

Motor and gear tones are approximations tuned by ear. Tunnel reverberation and joint positions are acoustic models, not survey data.

## Recordings and licenses

These four ambient recordings were published on Freesound by their authors under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Titles are as published.

| Author | Original | Used for |
| --- | --- | --- |
| manuke | [Tokyo - Train Interior](https://freesound.org/people/manuke/sounds/315896/) | Door chime, door stop, air and running sound |
| RutgerMuller | [Japan Tokyo Station Footsteps Train](https://freesound.org/people/RutgerMuller/sounds/364894/) | Footsteps, platform air and passing trains |
| RutgerMuller | [Japan Tokyo Hamamatsuchou Train Trip 1](https://freesound.org/people/RutgerMuller/sounds/364883/) | Wheel noise, squeal, body resonance, contactor and door sounds |
| LamaMakesMusic | [Train 1 Arrival Outside Screech Steam](https://freesound.org/people/LamaMakesMusic/sounds/420655/) | Metallic friction layered on low-speed braking |

From the published high-quality MP3s, 23 excerpts without announcements or departure melodies were chosen. Their bands, balance and levels were adjusted and loop seams cross-faded. The bundled files are `public/audio/field.wav` (24 kHz, 16-bit, stereo) and `public/audio/regions.json`.

## Implementation and checks

`src/audio.ts` passes the running state to `public/audio/rail.js`, which synthesises sound in a Web Audio AudioWorklet. Where AudioWorklet is unavailable, it tries ScriptProcessor playback.

| Command | What it checks or recreates |
| --- | --- |
| `node --test tests/audio.test.mjs` | Levels on every line, speed and motor frequency, axle crossings, selected car, stops and doors, mute, pause and resume |
| `node scripts/audio/render.mjs` | Recreates the M line preview file |
| `node scripts/audio/render.mjs meet` | Recreates the passing-train preview file |
