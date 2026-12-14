import json
import numpy as np



def benchmark(gpu=False, selected=None):
    from app import core, net, devices, runtime, load_audio, timed, model, status
    import onnxruntime as ort
    base = ort.InferenceSession(str(model),providers=['CPUExecutionProvider'])
    active = runtime if selected is None else selected
    runners = {'baseline':lambda x:base.run(None,{'wav':x})[0],
               'openvino':lambda x:active([x])[0]}
    data = status(active)
    if gpu and 'GPU' in devices:
        try:
            igpu = core.compile_model(net,'GPU',{'INFERENCE_PRECISION_HINT':'f32'})
            runners['gpu'] = lambda x:igpu([x])[0]
            data['graphics'] = core.get_property('GPU','FULL_DEVICE_NAME')
        except Exception as exc:
            data['gpuError'] = str(exc)[:350]
    x = load_audio(1)
    measurements = {name:[] for name in runners}
    for name, run in runners.items():
        for _ in range(3):
            y = run(x)
        data[name+'Logits'] = y.tolist()
    names = list(runners)
    for i in range(20):
        for name in names[i%len(names):]+names[:i%len(names)]:
            _, ms = timed(lambda:runners[name](x))
            measurements[name].append(ms)
    samples = [load_audio(i) for i in range(1,15)]
    ref = [runners['baseline'](x) for x in samples]
    for name, values in measurements.items():
        data[name] = float(np.median(values))
        data[name+'P95'] = float(np.percentile(values,95))
        data[name+'Delta'] = float(np.max(np.abs(np.array(ref)-[runners[name](x) for x in samples])))
    return data


if __name__=='__main__':
    import os
    os.environ['GAME_DEVICE']='CPU'
    print(json.dumps(benchmark(True)))
