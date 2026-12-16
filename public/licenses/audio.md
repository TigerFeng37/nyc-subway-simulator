# New York train audio

New York trains share the ventilation, rolling, brake and mechanical layers listed below with the original sound bank. The NYC bank adds two different closing signals, door travel and impacts, station and street ambience, footsteps, rolling noise and a passing train. All speech is separate from the effects.

The simulator synthesizes the traction motor tones, wheel resonances on tight bends and master controller clicks locally. These effects add no recordings to the banks.

## Recordings in the game

Each field recordist published the linked recording under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Time ranges refer to the public high-quality MP3 previews. Credit is provided for provenance. These are location recordings. The exact car class in each recording has not been verified.

| Recordist and original | Excerpts in seconds | Use |
| --- | --- | --- |
| carroll27 · [50th Street PA and doors](https://freesound.org/people/carroll27/sounds/187315/) | 2.760–5.177, 5.171–6.207, 6.260–7.510, 7.511–8.006 | Original spoken warning, two notes, slide, near impact |
| swelltoe77 · [Subway Operator Amb Interior 01](https://freesound.org/people/swelltoe77/sounds/160532/) | 19.908–21.715 | Higher, longer chime used on SMEE trains |
| 8ahpu · [Montrose Avenue L train](https://freesound.org/people/8ahpu/sounds/238303/) | 53.032–53.426 | Distant door impact. The departure also informed the synthetic motor pitch. |
| swelltoe77 · [Subway Station Amb 01](https://freesound.org/people/swelltoe77/sounds/160535/) | 124.550–145.090 | Underground platform |
| SpliceSound · [Myrtle–Broadway exterior](https://freesound.org/people/SpliceSound/sounds/260192/) | 97.280–120.700 | Street under the elevated |
| swelltoe77 · [Subway Station Amb 05](https://freesound.org/people/swelltoe77/sounds/160530/) | 12.730–20.320 | Passing train |
| SoundsExciting · [Brooklyn Q train](https://freesound.org/people/SoundsExciting/sounds/570817/) | 6.800–17.650 | Rail and carbody rumble |
| IENBA · [Footsteps on Tile](https://freesound.org/people/IENBA/sounds/834027/) | 0.866–1.252, 1.788–2.169, 2.715–3.095, 4.544–4.924 | Four steps triggered by movement |

The edits include trimming, filtering, level adjustment, short fades and crossfades for continuous loops. Each chime has a shorter two-note edit for fast playback. The files are `audio/nyc.wav` (24 kHz stereo PCM16) and `audio/nyc.json`. The original bank is `audio/field.wav` with `audio/regions.json`.

## Voices

On equipped trains the game plays [Charlie Pellett’s closing warning](https://www.cbsnews.com/newyork/news/sweet-spot-voice-of-the-subway/) as captured by carroll27 at 50th Street. The edit reduces background ventilation and adjusts the level while preserving the original pitch and timing. SMEE cars play the chime only.

Other standard calls use [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0 model weights) through [kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx) offline. Voice presets are `af_bella` and `am_michael`. The game includes the edited mono 12 kHz µ-law clips in `audio/pa.wav` with `audio/pa.json`. No model download, speech service or microphone is needed to play. Names and pronunciations are approximations.

The local preview also includes jerk01’s [R160 terminal call](https://freesound.org/people/jerk01/sounds/86938/) (0.478–5.210 s). Both recordists marked their field recordings CC0. Separate redistribution rights for the underlying onboard announcements remain unverified, including the closing warning in the standard game. See [CC0’s other information](https://creativecommons.org/publicdomain/zero/1.0/) and the [MTA licensing program](https://www.mta.info/doing-business-with-us/licensing-program). The simulator is independent of the MTA.

## Shared sound effects

The original bank uses 23 excerpts from four [CC0 recordings](https://creativecommons.org/publicdomain/zero/1.0/). The edits omit speech and departure melodies, adjust frequency balance, stereo balance and levels, and crossfade loops. The bank is stored in `audio/field.wav` (24 kHz stereo PCM16) and indexed by `audio/regions.json`.

| Recordist and source | Sounds |
| --- | --- |
| manuke · [315896](https://freesound.org/people/manuke/sounds/315896/) | Door chimes and impacts, air and rolling noise |
| RutgerMuller · [364894](https://freesound.org/people/RutgerMuller/sounds/364894/) | Footsteps, platform ambience and passing trains |
| RutgerMuller · [364883](https://freesound.org/people/RutgerMuller/sounds/364883/) | Wheels, squeal, carbody resonance, contactors and doors |
| LamaMakesMusic · [420655](https://freesound.org/people/LamaMakesMusic/sounds/420655/) | Metallic friction during low-speed braking |
