"""Render the NYC PA offline. Only the indexed mono clips ship with the game."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess

from num2words import num2words
import numpy as np
import onnxruntime as ort
import soundfile as sf
from scipy import ndimage, signal

from field import band, clip, PUBLIC
from kokoro_onnx import Kokoro

ROOT = Path(__file__).resolve().parents[2]
CACHE = ROOT / '.cache/nyc-audio'
MODELS = CACHE / 'kokoro'
WAV = CACHE / 'voice'
# Use the same names as the trip card, including the manually surveyed corridor.
NETWORK = """
import {unionJourney} from './src/union.ts'
import {routes} from './src/nyc-services.ts'
const stops = routes.flatMap(k => unionJourney(k,1,false,true).line.stops)
console.log(JSON.stringify({routes, stops:Object.fromEntries(stops.map(s=>[s.code,s.name]))}))
"""
# Expand signage before speech. In particular, "St" at the start of a name
# can mean Saint, and Houston St in Manhattan is pronounced HOW-ston.
WORDS = {
    'St': 'Street', 'Sts': 'Streets', 'Av': 'Avenue', 'Avs': 'Avenues',
    'Sq': 'Square', 'Hts': 'Heights', 'Pl': 'Place', 'Pk': 'Park', 'Dr': 'Drive',
    'Pkwy': 'Parkway', 'Ln': 'Lane', 'Blvd': 'Boulevard', 'Hwy': 'Highway',
    'Tpke': 'Turnpike', 'Rd': 'Road', 'Ctr': 'Center', 'Mt': 'Mount', 'Wash': 'Washington',
    'WTC': 'World Trade Center', 'NY': 'New York', 'JFK': 'J F K', 'NYU': 'N Y U',
    'Houston': 'Howston', 'Schermerhorn': 'Skerm er horn', 'DeKalb': 'Dee Kalb',
    'Dyckman': 'Dike man', 'Kosciuszko': 'Koss ee uss koh', 'Canarsie': 'Can arsee',
    'Astor': 'Aster', 'Buhre': 'Bure', 'Throop': 'Troop', 'Gowanus': 'Guh wah nus',
    'Cortelyou': 'Cor tell you', 'Ditmars': 'Dit Mars', 'Elderts': 'Ell derts',
    'Nereid': 'Near ee ed', 'Rego': 'Ree go', 'Zerega': 'Zuh ree guh',
    'Baruch': 'Buh rook', 'Mosholu': 'Mosh oh loo', 'MetroTech': 'Metro Tech',
}
# A standalone A can be read as the indefinite article.
ROUTE = {'A': 'eh', 'A2': 'eh', '6X': 'six express', '7X': 'seven express', 'FX': 'F express'}


def spoken(name):
    name = re.sub(r'\bSt (?=George|Lawrence|Mary)', 'Saint ', name)
    name = name.replace('N Conduit', 'North Conduit').replace('Van Wyck', 'Van Wike')
    name = re.sub(r'\b([WE]) (?=\w)', lambda m: 'West ' if m[1] == 'W' else 'East ', name)
    name = re.sub(r'(\d+)–(\d+) Sts', r'\1 and \2 Streets', name)
    name = re.sub(r'\b\d+\b', lambda m: num2words(int(m[0]), to='ordinal').replace(' and ', ' '), name)
    name = re.sub(r'\b\w+\b', lambda m: WORDS.get(m[0], m[0]), name)
    return re.sub(r'[–/]| \(', ', ', name).replace(')', '') + '.'


def route_text(key):
    if key in ('SF', 'SR', 'S'):
        return 'This is the shuttle to'
    if key == 'SIR':
        return 'This is a Staten Island Railway train to'
    label = num2words(int(key)) if key.isdigit() else ROUTE.get(key, key)
    return f'This is the {label} train to'


def script():
    lines = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', NETWORK], cwd=ROOT))
    # Only the generated phrases go to TTS. The door warning is a field
    # recording in every pack, even when the optional terminal PA is off.
    cues = {'last': 'This is the last stop on this train. Please exit here.',
            'next': 'The next stop is', 'here': 'This is'}
    for route in lines['routes']:
        cues['NYC' + route] = route_text(route)
    for key, name in sorted(lines['stops'].items()):
        cues[key] = spoken(name)
    return cues


def render(cues):
    WAV.mkdir(exist_ok=True, parents=True)
    opts = ort.SessionOptions()
    opts.intra_op_num_threads = 3
    session = ort.InferenceSession(str(MODELS/'kokoro-v1.0.onnx'), sess_options=opts,
                                   providers=['CPUExecutionProvider'])
    synth = Kokoro.from_session(session, str(MODELS/'voices-v1.0.bin'))
    clips = {}
    for key, text in cues.items():
        voice = 'am_michael' if key == 'last' else 'af_bella'
        speed = 1.03
        digest = hashlib.sha256(f'{voice} {speed} {text}'.encode()).hexdigest()[:16]
        file = WAV / (digest + '.wav')
        if not file.is_file():
            audio, hz = synth.create(text, voice=voice, speed=speed)
            sf.write(file, audio, hz, subtype='PCM_16')
        print(key, file.name, text, flush=True)
        clips[key] = file
    return clips


# A mono, telephone-style mu-law bank can be read in-place in AudioWorklet.
# These are band-limited PA messages, with a separate stereo effects bank.
RATE = 12000
WARNING = (187315, 2.760, 5.177)
TERMINAL = (86938, .478, 5.210)


def recorded_warning():
    # Charlie Pellett's actual onboard warning at 50th Street. Leave the
    # following chime to the door mixer. Keep pitch, pauses and tempo intact.
    track, start, end = WARNING
    lead = .52
    x = clip(track, start-lead, end, 150, 5200).mean(1)
    freq, times, spectrum = signal.stft(x, 24000, nperseg=768, noverlap=576)
    # Match the noise floor to the quiet moment before "stand". A soft
    # spectral mask reduces ventilation without gating the quiet consonants.
    power = np.abs(spectrum)**2
    bed = np.median(power[:, (times > .045) & (times < lead-.04)], axis=1, keepdims=True) + 1e-11
    smooth = ndimage.gaussian_filter(power, (.75, 1.22))
    mask = np.clip(1 - 2.25*bed/(bed+smooth), .13, 1)
    presence = np.interp(freq, [0, 200, 450, 650, 980, 1700, 2480, 3460, 4900],
                         [.76, .85, .86, .82, 1.3, 1.65, 2.2, 2.2, 1.35])
    spectrum *= ndimage.gaussian_filter(mask, (.65, .66)) * presence[:, None]
    _, audio = signal.istft(spectrum, 24000, nperseg=768, noverlap=576)
    return audio[round(lead*24000):len(x)]


def pa_filter(x):
    x = signal.resample_poly(x, 1, 2)
    x = np.tanh(.27 * x / np.sqrt(np.mean(x*x)))
    x *= .15 / np.sqrt(np.mean(x*x))
    x[:78] *= np.linspace(0, 1, 78)
    x[-260:] *= np.linspace(1, 0, 260)
    return x


def pack(clips, recorded):
    folder = ROOT/'artifacts/audio/recorded' if recorded else PUBLIC
    folder.mkdir(exist_ok=True, parents=True)
    field = {'close': WARNING}
    if recorded:
        field['last'] = TERMINAL
    offsets, regions, tracks, cursor = {}, {}, [], 0
    sources = {}
    for key, (track, start, end) in field.items():
        raw = recorded_warning() if key == 'close' else clip(track, start, end, 240, 4400).mean(1)
        x = pa_filter(raw)
        assert len(x) == round((end-start)*RATE)
        sources[key] = dict(freesound=track, start=start, end=end)
        regions[key] = [cursor, len(x)]
        tracks.extend((x, np.zeros(48)))
        cursor += len(x) + 48
    for key, file in clips.items():
        if key in field:
            continue
        if file not in offsets:
            x, hz = sf.read(file)
            assert hz == 24000
            x = pa_filter(band(x, hz, 225, 4250))
            offsets[file] = [cursor, len(x)]
            tracks.extend((x, np.zeros(48)))
            cursor += len(x) + 48
        regions[key] = offsets[file]
    sf.write(folder/'pa.wav', np.concatenate(tracks), RATE, subtype='ULAW')
    (folder/'pa.json').write_text(json.dumps(dict(rate=RATE, regions=regions, recordings=sources), indent=2)+'\n')
    print(folder, len(regions), 'cues,', len(offsets)+len(field), 'unique recordings,', cursor/RATE, 'seconds')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--recorded', action='store_true', help='Also use the recorded R160 terminal call in a local pack')
    args = parser.parse_args()
    pack(render(script()), args.recorded)
