import hashlib
import time
import wave
from pathlib import Path
import os
from threading import Lock
from flask import Flask, abort

root = Path(__file__).parent
app = Flask(__name__, static_folder='dist', static_url_path='')
model = root / 'aasist.onnx'
lock = Lock()
devices = []
runtime = None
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
def status():
    return dict(environment=os.getenv('GAME_ENV','Local server'), devices=devices, ready=runtime is not None,
                device=runtime.get_property('EXECUTION_DEVICES') if runtime else [],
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


@app.get('/api/analyze/<int:i>')
def analyze(i):
    if not 1 <= i <= 14:
        abort(404)
    if runtime is None:
        return {'error':'Model offline'},503
    try:
        x, prep = timed(lambda: load_audio(i))
        with lock:
            y, ms = timed(lambda: runtime([x])[0].copy())
        margin = float(y[0,0]-y[0,1])
        if not np.isfinite(margin):
            raise ValueError()
        return dict(**status(), margin=round(margin,3), prep=prep, ms=ms)
    except Exception:
        app.logger.exception('Analysis failed')
        return {'error':'Audio analysis unavailable'},503


@app.post('/api/lab')
def lab():
    if runtime is None or not lock.acquire(False):
        return {'error':'Model busy or offline'},503
    try:
        from benchmark import benchmark
        return benchmark()
    except Exception:
        app.logger.exception('Benchmark failed')
        return {'error':'Benchmark unavailable'},503
    finally:
        lock.release()


if __name__ == '__main__':
    import sys
    sys.modules["app"] = sys.modules[__name__]
    from waitress import serve
    serve(app,host='127.0.0.1',port=5112)

