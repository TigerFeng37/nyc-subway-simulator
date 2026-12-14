"""Build a small NYC overlay from public HQ Freesound previews. See public/licenses/audio.md."""
import hashlib
import json
from pathlib import Path
import subprocess

import numpy as np
from scipy import signal
import soundfile as sf

ROOT = Path(__file__).resolve().parents[2]
PUBLIC = ROOT / 'public/audio'
SOURCES = ROOT / 'artifacts/audio/sources'
CREDITS = json.loads(Path(__file__).with_name('recordings.json').read_text())
RATE = 24000


def recording(track):
    item = CREDITS[str(track)]
    SOURCES.mkdir(exist_ok=True, parents=True)
    file = SOURCES / f'{track}.mp3'
    if not file.is_file():
        temp = file.with_suffix('.part')
        subprocess.run(['curl', '-fLsS', '--retry', '2', item['preview'], '-o', temp], check=True)
        if hashlib.sha256(temp.read_bytes()).hexdigest() != item['sha256']:
            raise ValueError('Changed recording, verify the license and cue times at ' + item['source'])
        temp.rename(file)
    if hashlib.sha256(file.read_bytes()).hexdigest() != item['sha256']:
        raise ValueError(f'Unexpected checksum for {file}')
    return file


def level(x, db=-19, ceiling=.86):
    return x * min(10**(db/20) / np.sqrt(np.mean(x*x)), ceiling / abs(x).max())


def band(x, rate, low, high):
    sos = signal.butter(3, [low, high], btype='bandpass', output='sos', fs=rate)
    return signal.sosfiltfilt(sos, x, axis=0)


def clip(track, begin, end, low, high, overlap=0, db=-19):
    with sf.SoundFile(recording(track)) as f:
        hz = f.samplerate
        # Decode the MP3 reservoir before the edit point, including the
        # encoder padding handled by libsndfile. Direct seeks can drop attacks.
        x = f.read(round(end*hz), always_2d=True)[round(begin*hz):]
    x = signal.resample_poly(x, RATE, hz, axis=0)
    if x.shape[1] == 1:
        x = x.repeat(2, axis=1)
    x = band(x, RATE, low, high)
    if overlap:
        n = round(RATE*overlap)
        # The last sample of the splice precedes x[n] in the original.
        t = np.linspace(0, np.pi/2, n)[:, None]
        x[-n:] = x[-n:]*np.cos(t) + x[:n]*np.sin(t)
        x = x[n:]
    else:
        x[:200] *= np.linspace(0, 1, 200)[:, None]
        x[-960:] *= np.linspace(1, 0, 960)[:, None]
    return level(x, db)


def quick_chime(chime, second):
    # Both notes must fit the 0.9 s door cycle at 4x. Keep their pitches.
    a = chime[:round(.36*RATE)].copy()
    b = chime[round(second*RATE):round((second+.395)*RATE)].copy()
    a[-480:] *= np.linspace(1, 0, 480)[:, None]
    b[:240] *= np.linspace(0, 1, 240)[:, None]
    b[-1200:] *= np.linspace(1, 0, 1200)[:, None]
    return np.vstack((a, b))


def build():
    # Doors are separate from the spoken warning. Leave the PA and any
    # station-specific words out of all repeated or pitched sound effects.
    bank = {
        'chime': clip(187315, 5.171, 6.207, 370, 3100, db=-17),
        'oldChime': clip(160532, 19.908, 21.715, 430, 3200, db=-17),
        'slide': clip(187315, 6.26, 7.51, 96, 7100),
        'shut': clip(187315, 7.511, 8.006, 58, 9700, db=-16),
        'farShut': clip(238303, 53.032, 53.426, 130, 8400, db=-17),
        'step1': clip(834027, .866, 1.252, 95, 7500),
        'step2': clip(834027, 1.788, 2.169, 95, 7500),
        'step3': clip(834027, 2.715, 3.095, 95, 7500),
        'step4': clip(834027, 4.544, 4.924, 95, 7500),
        'platform': clip(160535, 124.55, 145.09, 70, 8200, 2.65, -24),
        'street': clip(260192, 97.28, 120.7, 68, 8400, 3.15, -22),
        'pass': clip(160530, 12.73, 20.32, 54, 9400, 1.53),
        'rail': clip(570817, 6.8, 17.65, 42, 3700, 1.82),
    }
    bank['chimeFast'] = quick_chime(bank['chime'], .395)
    bank['oldChimeFast'] = quick_chime(bank['oldChime'], .833)
    regions, pieces, offset = {}, [], 0
    pad = np.zeros((96, 2))
    for key, x in bank.items():
        regions[key] = [offset, len(x)]
        print(f'{key:12s} {len(x)/RATE:6.2f}s  {10*np.log10(np.mean(x*x)):6.2f} dBFS')
        offset += len(x) + len(pad)
        pieces.extend((x, pad))
    sf.write(PUBLIC/'nyc.wav', np.vstack(pieces), RATE, subtype='PCM_16')
    (PUBLIC/'nyc.json').write_text(json.dumps(dict(rate=RATE, regions=regions), indent=2)+'\n')


if __name__ == '__main__':
    build()
