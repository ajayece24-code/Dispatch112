"""Download public test excerpts for private evaluation only."""
import json
import urllib.request
from audio_tools import ROOT, convert, digest

folder = ROOT/'private/external'
folder.mkdir(parents=True,exist_ok=True)
rows = []
for label, repo, config in [('human','openslr/librispeech_asr','clean'),
                            ('synthetic','ivandirndrio/english-synthetic-speech-corpus','batch1')]:
    url = f'https://datasets-server.huggingface.co/rows?dataset={repo}&config={config}&split=test&offset=0&length=10'
    data = json.load(urllib.request.urlopen(url, timeout=45))
    for entry in data['rows']:
        row = entry['row']
        path = folder/f"{label}-{entry['row_idx']}.wav"
        if not path.exists():
            raw = folder/'sample.flac'
            with urllib.request.urlopen(row['audio'][0]['src'],timeout=45) as resp:
                raw.write_bytes(resp.read())
            convert(raw,path)
        rows.append(dict(file=path.name, label=label, repo=repo, id=row['id'], sha256=digest(path)))
        print(path.name,flush=True)
reference = json.loads((ROOT/'evaluation-samples.json').read_text())
if rows != reference:
    raise ValueError('Dataset order, contents or converter output changed. Inspect before comparing results.')
if len(rows)!=20:
    raise ValueError('Incomplete splits')
(folder/'labels.json').write_text(json.dumps(rows,indent=2))
