"""Download the source previews and make a local audition folder and ZIP."""
from html import escape
import json
from pathlib import Path
import re
import shutil
from zipfile import ZipFile

import numpy as np
import soundfile as sf

from field import CREDITS, PUBLIC, RATE, ROOT, clip, recording

OUT = ROOT/'artifacts/audio/NYC-Recordings'
# These are separate, natural-speed reference edits. Never add captured
# announcements or names to the repeating game sounds.
EXCERPTS = [
    ('Stand clear of the closing doors', 187315, 2.760, 5.177),
    ('R160 last stop and exit', 86938, .478, 5.21),
    ('50th Street', 187315, 0, 2.215),
    ('Union Square downtown 6 platform countdown', 123904, 0, 8.10),
    ('Queens-bound F local announcement', 160537, .93, 8.37),
    ('Montrose Avenue L platform call', 238303, 3.68, 17.82),
    ('L train next stop and door warning', 238303, 39.48, 49.67),
    ('Doors closing with chime and impact', 187315, 5.171, 8.027),
    ('L train accelerating away', 238303, 54.35, 67.45),
]
REGIONS = {
    'oldChime': ('SMEE chime', 160532),
    'chime': ('Newer car chime', 187315),
    'slide': ('Door slide', 187315),
    'shut': ('Door impact', 187315),
    'farShut': ('Door impact from the platform', 238303),
    'oldChimeFast': ('SMEE chime at 4x', 160532),
    'chimeFast': ('Newer car chime at 4x', 187315),
    'platform': ('Underground platform loop', 160535),
    'street': ('Myrtle-Broadway street loop', 260192),
    'pass': ('Passing train loop', 160530),
    'rail': ('Brooklyn Q rolling loop', 570817),
    **{f'step{i}': (f'Tile footstep {i}', 834027) for i in range(1, 5)},
}


def write_pack():
    files, sections = [], []
    notes = [
        '# NYC subway recordings', '',
        'Open index.html in a browser to audition the files offline. The WAVs use 24 kHz stereo PCM16. '
        'Source MP3s are the high-quality previews made available by Freesound, preserved byte for byte. '
        'The catalog includes full titles, original links, recordists, terms and SHA-256 checksums.', '',
        'This local listening collection includes captured announcements. Each license is the one supplied '
        'by the recordist. Separate rights to underlying announcements, incidental voices and other content '
        'have not been established. Review before publishing. The game uses the 50th Street recording '
        'for the closing warning and synthesizes station names. See the '
        '[MTA licensing program](https://www.mta.info/doing-business-with-us/licensing-program).', '',
        'Voice and departure excerpts were trimmed, band-limited, faded and level adjusted. Effects were '
        'extracted from the game bank, including crossfaded loops and shortened chimes. Car labels refer '
        'to game assignments. A recording does not establish the exact car series.', '',
    ]

    def section(name, folder):
        (OUT/folder).mkdir(parents=True, exist_ok=True)
        sections.append({'name': name, 'folder': folder, 'tracks': []})
        notes.extend(['', '## '+name, '', '| File | Source and recordist | Terms | Edit |', '|---|---|---|---|'])

    def track(name, key, edit, data=None):
        item = CREDITS[str(key)]
        ext = 'mp3' if data is None else 'wav'
        slug = re.sub('[^a-z0-9]+', '-', name.lower()).strip('-')
        rel = f"{sections[-1]['folder']}/{len(sections[-1]['tracks'])+1:02}-{slug}-{key}.{ext}"
        dest = OUT/rel
        if data is None:
            shutil.copyfile(recording(key), dest)
        else:
            sf.write(dest, data, RATE, subtype='PCM_16')
        license = 'CC0 1.0' if '/zero/' in item['license'] else 'CC BY 4.0'
        # Attenuate hot recordings in the listening page only. Preserve the
        # original MP3 bytes for download and avoid boosting room noise.
        samples, _ = sf.read(dest, dtype='float32')
        gain = min(1, .08 / np.sqrt(np.mean(samples*samples)), .85 / np.max(np.abs(samples)))
        info = dict(title=name, file=rel, id=str(key), length=round(sf.info(dest).duration, 3),
                    edit=edit, license=license, gain=round(float(gain), 3))
        sections[-1]['tracks'].append(info)
        files.append(rel)
        notes.append(f"| [{name}]({rel}) | [{item['creator']} · {key}]({item['source']}) | "
                     f"[{license}]({item['license']}) | {edit} |")

    section('Announcements and departures', 'Excerpts')
    for name, key, a, b in EXCERPTS:
        track(name, key, f'{a:.3f}–{b:.3f} s', clip(key, a, b, 190 if key != 238303 else 65, 8000))
    section('In-game effects', 'Effects')
    data, hz = sf.read(PUBLIC/'nyc.wav', dtype='int16')
    assert hz == RATE
    regions = json.loads((PUBLIC/'nyc.json').read_text())['regions']
    assert REGIONS.keys() == regions.keys()
    for key, (name, source) in REGIONS.items():
        a, n = regions[key]
        track(name, source, 'Game cue · '+key, data[a:a+n])
    section('Original MP3 previews', 'Sources')
    for key, item in CREDITS.items():
        track(item['label'], key, 'Unmodified')
    (OUT/'README.md').write_text('\n'.join(notes)+'\n')
    (OUT/'catalog.json').write_text(json.dumps(dict(sources=CREDITS, sections=sections), ensure_ascii=False, indent=2)+'\n')
    rows = []
    for group in sections:
        rows.append(f"<h2>{escape(group['name'])} <span>{len(group['tracks'])}</span></h2>")
        for i, item in enumerate(group['tracks']):
            meta = CREDITS[item['id']]
            label = escape(item['title'])
            rows.append(f"""<div class="track">
<button type="button" aria-label="Play {label}" data-file="{item['file']}" data-gain="{item['gain']}"><b>{i+1:02}</b> <span>{label}</span></button>
<small><a href="{meta['source']}">{escape(meta['creator'])}</a> · <a href="{meta['license']}">{item['license']}</a></small>
<time>{item['length']:.1f}s</time>
<a class="save" href="{item['file']}" download aria-label="Download {label}">{item['file'][-3:].upper()} ↓</a></div>""")
    template = Path(__file__).with_name('audition.html').read_text()
    (OUT/'index.html').write_text(template.replace('<!-- TRACKS -->', '\n'.join(rows)))
    archive = OUT.with_suffix('.zip')
    with ZipFile(archive, 'w') as z:
        for rel in ['index.html', 'README.md', 'catalog.json', *files]:
            z.write(OUT/rel, OUT.name+'/'+rel)
    with ZipFile(archive) as z:
        assert z.testzip() is None
    print(archive, len(files), 'tracks,', archive.stat().st_size, 'bytes')


if __name__ == '__main__':
    write_pack()
