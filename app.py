import hashlib
import time
import wave
from pathlib import Path
import os
from threading import Lock, Thread
from flask import Flask, abort, request

root = Path(__file__).parent
app = Flask(__name__, static_folder='dist', static_url_path='')
model = root / 'aasist.onnx'
lock = Lock()
devices = []
runtime = None
gpu_runtime = None
gpu_state = 'Unavailable'
try:
    import numpy as np
    import openvino as ov
    core = ov.Core()
    devices = core.available_devices
    if hashlib.sha256(model.read_bytes()).hexdigest() != '130e536266b7c537f9a13029e1612a9f392fd1cc827783683b6d1c062a3db5e1':
        raise ValueError('Unknown model')
    net = core.read_model(model)
    net.reshape([1, 64600])
    runtime = core.compile_model(net, 'CPU', {'INFERENCE_PRECISION_HINT':'f32'})
except Exception:
    app.logger.exception('AASIST unavailable')


@app.get('/')
def home():
    return app.send_static_file('index.html')


@app.after_request
def cache_policy(response):
    response.headers['Cache-Control'] = 'no-store'
    response.headers['X-Content-Type-Options'] = 'nosniff'
    return response


@app.get('/health')
def health():
    ready = runtime is not None and all((root / 'dist/audio' / f'{i}.wav').is_file() for i in range(1,15))
    return {'ready':ready}, 200 if ready else 503


@app.get('/api/status')
def status(selected=None):
    active = selected if selected is not None else choose_runtime('AUTO')
    return dict(environment=os.getenv('GAME_ENV','Local server'), devices=devices, ready=runtime is not None,
                gpu=gpu_state, device=active.get_property('EXECUTION_DEVICES') if active is not None else [],
                cpu=core.get_property('CPU','FULL_DEVICE_NAME') if devices else '')


def load_audio(i):
    path = root / 'dist' / 'audio' / f'{i}.wav'
    if not path.exists():
        path = root / 'public' / 'audio' / f'{i}.wav'
    return read_pcm(path)


def read_pcm(path):
    with wave.open(str(path)) as f:
        if (f.getnchannels(),f.getsampwidth(),f.getframerate()) != (1,2,16000):
            raise ValueError()
        a = np.frombuffer(f.readframes(64600), '<i2').astype('float32') / 32768
        if not len(a):
            raise ValueError()
        return np.resize(a,(1,64600))


def timed(fn):
    start = time.perf_counter()
    result = fn()
    return result, round((time.perf_counter()-start)*1000,3)


def choose_runtime(preference):
    if runtime is not None and gpu_runtime is not None and preference in ('AUTO','GPU'):
        return gpu_runtime
    return runtime


def verify_gpu():
    global gpu_runtime, gpu_state
    try:
        candidate = core.compile_model(net, 'GPU', {'INFERENCE_PRECISION_HINT':'f32'})
        if not any(d.startswith('GPU') for d in candidate.get_property('EXECUTION_DEVICES')):
            raise ValueError('GPU device mismatch')
        for i in (1,5,12):
            x = load_audio(i)
            with lock:
                ref = runtime([x])[0].copy()
            for _ in range(3):
                y = candidate([x])[0]
                if not np.allclose(y,ref,rtol=0,atol=.001) or y.argmax()!=ref.argmax():
                    raise ValueError('GPU verification failed')
        gpu_runtime = candidate
        gpu_state = 'Verified'
    except Exception:
        gpu_state = 'Failed verification'
        app.logger.exception('GPU unavailable, continuing on CPU')


def execute(target,x):
    y, ms = timed(lambda: target([x])[0].copy())
    if y.shape != (1,2) or not np.isfinite(y).all():
        raise ValueError('Invalid logits')
    return y, ms


@app.get('/api/analyze/<int:i>')
def analyze(i):
    global gpu_runtime, gpu_state
    if not 1 <= i <= 14:
        abort(404)
    if runtime is None:
        return {'error':'Model offline'},503
    try:
        x, prep = timed(lambda: load_audio(i))
        with lock:
            active = choose_runtime(request.args.get('device','AUTO'))
            try:
                y, ms = execute(active,x)
            except Exception:
                if active is runtime:
                    raise
                app.logger.exception('GPU inference failed')
                gpu_runtime, gpu_state = None, 'Failed inference'
                active = runtime
                y, ms = execute(active,x)
        margin = float(y[0,0]-y[0,1])
        if not np.isfinite(margin):
            raise ValueError()
        return dict(**status(active), margin=round(margin,3), prep=prep, ms=ms)
    except Exception:
        app.logger.exception('Analysis failed')
        return {'error':'Audio analysis unavailable'},503


@app.post('/api/lab')
def lab():
    if runtime is None or not lock.acquire(False):
        return {'error':'Model busy or offline'},503
    try:
        from benchmark import benchmark
        return benchmark(selected=choose_runtime(request.args.get('device','AUTO')))
    except Exception:
        app.logger.exception('Benchmark failed')
        return {'error':'Benchmark unavailable'},503
    finally:
        lock.release()


if (runtime is not None and 'GPU' in devices and os.getenv('GAME_DEVICE','AUTO')!='CPU'
        and 'Intel' in core.get_property('GPU','FULL_DEVICE_NAME')):
    gpu_state = 'Verifying'
    Thread(target=verify_gpu,daemon=True).start()


if __name__ == '__main__':
    import sys
    sys.modules["app"] = sys.modules[__name__]
    from waitress import serve
    serve(app,host='127.0.0.1',port=5112)

