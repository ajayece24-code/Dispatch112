from pathlib import Path
import numpy as np
import wave

for i in [3,9]:
    path = Path(f'public/audio/{i}.wav')
    with wave.open(str(path)) as f:
        params = f.getparams()
        samples = np.frombuffer(f.readframes(f.getnframes()),'<i2')
    hiss = np.random.default_rng(i).normal(0, 390, len(samples))
    with wave.open(str(path),'wb') as f:
        f.setparams(params)
        f.writeframes(np.clip(samples+hiss,-32768,32767).astype('<i2').tobytes())

