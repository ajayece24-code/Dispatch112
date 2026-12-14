"""Frozen first 100 ASVspoof2019 LA eval rows. Never use story labels."""
import json
import subprocess
import sys
import urllib.request
import wave
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from audio_tools import ROOT, digest

folder = ROOT/'private/asv2019'
url = ('https://datasets-server.huggingface.co/rows?dataset=SpeechAntiSpoofingBenchmarks/'
       'ASVspoof2019_LA&config=default&split=test&offset=0&length=100')


def fetch():
    import imageio_ffmpeg
    folder.mkdir(parents=True,exist_ok=True)
    data = json.load(urllib.request.urlopen(url,timeout=45))
    labels = next(f['type']['names'] for f in data['features'] if f['name']=='label')
    assert set(labels)=={'bonafide','spoof'}
    print(labels,len(data['rows']),flush=True)
    def convert(entry):
        row = entry['row']
        path = folder/(Path(row['path']).stem+'.wav')
        if not path.exists():
            with urllib.request.urlopen(row['audio'][0]['src'],timeout=60) as response:
                raw = response.read()
            subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),'-v','error','-i','pipe:0',
                            '-c:a','pcm_s16le','-y',str(path)],input=raw,check=True)
        with wave.open(str(path)) as f:
            assert f.getparams()[:3]==(1,2,16000)
        return dict(file=path.name,sha256=digest(path),
                    label='human' if labels[row['label']]=='bonafide' else 'synthetic')
    with ThreadPoolExecutor(5) as pool:
        rows=list(pool.map(convert,data['rows']))
    assert len(rows)==100
    (folder/'labels.json').write_text(json.dumps(rows,indent=2))


if __name__=='__main__':
    if '--fetch' in sys.argv:
        fetch()
    else:
        import os
        os.environ['GAME_DEVICE']='CPU'
        import numpy as np
        import onnxruntime as ort
        from app import model, read_pcm, runtime
        from evaluate import evaluate
        base=ort.InferenceSession(str(model),providers=['CPUExecutionProvider'])
        for group in [ROOT/'private/external',folder]:
            rows=json.loads((group/'labels.json').read_text())
            print(group.name,evaluate(group,rows),flush=True)
            errors=[]
            for row in rows:
                x=read_pcm(group/row['file'])
                assert x.shape==(1,64600) and x.dtype==np.float32
                y=runtime([x])[0]
                ref=base.run(None,{'wav':x})[0]
                errors.append(float(np.max(abs(y-ref))))
                p=np.exp(y-y.max())
                assert y.argmax()==ref.argmax()==p.argmax()
            print('Max logit delta',max(errors),flush=True)
