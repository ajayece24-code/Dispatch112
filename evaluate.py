"""Positive class is synthetic. Never infer labels from the story."""
import json
import os
if __name__=='__main__':
    os.environ['GAME_DEVICE']='CPU'
import numpy as np
from app import root, runtime, timed, read_pcm
from audio_tools import digest


def metrics(truth, predictions, times):
    matrix = np.zeros((2,2),dtype=int)
    for actual, predicted in zip(truth,predictions,strict=True):
        matrix[int(actual),int(predicted)] += 1
    (tn,fp),(fn,tp) = matrix.tolist()
    def ratio(x,y):
        return x/y if y else None
    return dict(n=len(truth), matrix=matrix.tolist(), accuracy=ratio(tp+tn,len(truth)),
                precision=ratio(tp,tp+fp), recall=ratio(tp,tp+fn),
                f1=ratio(2*tp,2*tp+fp+fn), fpr=ratio(fp,fp+tn), fnr=ratio(fn,fn+tp),
                mean_ms=float(np.mean(times)), median_ms=float(np.median(times)))


def evaluate(folder, rows):
    truth, guesses, times = [], [], []
    seen = set()
    for row in rows:
        path = folder/row['file']
        sha = digest(path)
        if sha != row['sha256'] or sha in seen or row['label'] not in ('human','synthetic'):
            raise ValueError(f'Invalid label, duplicate or changed file {path}')
        seen.add(sha)
        x = read_pcm(path)
        if not times:
            runtime([x])
        y, ms = timed(lambda:runtime([x])[0].copy())
        if not np.isfinite(y).all():
            raise ValueError('Invalid logits')
        truth.append(row['label']=='synthetic')
        guesses.append(y[0,0]>y[0,1])
        times.append(ms)
    return metrics(truth, guesses, times)


if __name__ == '__main__':
    demo = root/'public/audio'
    labels = json.loads((demo/'sources.json').read_text())
    rows = [dict(file=k+'.wav',label=v['source'],sha256=v['sha256']) for k,v in labels.items()]
    print('DEMO',json.dumps(evaluate(demo,rows)))
    external = root/'private/external'
    manifest = external/'labels.json'
    if manifest.exists():
        print('EXTERNAL',json.dumps(evaluate(external,json.loads(manifest.read_text()))))
    else:
        print('External test set absent. Run external.py to fetch it.')
