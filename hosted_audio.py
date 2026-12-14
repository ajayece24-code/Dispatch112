"""Build-time narration for a public synthetic-only exercise."""
import json
import subprocess
import tempfile
from pathlib import Path
from audio_tools import AUDIO, ROOT, convert

AUDIO.mkdir(parents=True,exist_ok=True)
with tempfile.TemporaryDirectory() as tmp:
    raw = Path(tmp)/'line.wav'
    for mission in json.loads((ROOT/'missions.json').read_text(encoding='utf8')):
        for call in mission['calls']:
            i = call['id']
            subprocess.run(['espeak-ng','-v','en-us+'+('f3' if i%2 else 'm2'),
                            '-s',str(145+i%4*10),'-w',str(raw),call['line']],check=True)
            convert(raw,AUDIO/f'{i}.wav')
