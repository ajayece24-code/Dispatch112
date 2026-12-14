"""Offline conversion. Source labels require explicit speaker confirmation."""
import argparse
import hashlib
import json
import shutil
import subprocess
import tempfile
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent
AUDIO = ROOT / 'public/audio'
BACKUP = ROOT / 'private/synthetic'
IMPORT = ROOT / 'private/recordings'
TARGETS = (1, 3, 4, 7, 9, 11, 12)


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def convert(src, dst, human=False):
    import imageio_ffmpeg
    cmd = [imageio_ffmpeg.get_ffmpeg_exe(), '-nostdin', '-v', 'error', '-xerror',
           '-protocol_whitelist', 'file', '-i', str(src), '-vn', '-ac', '1',
           '-ar', '16000', '-t', '31', '-f', 's16le', 'pipe:1']
    pcm = subprocess.run(cmd, check=True, capture_output=True, timeout=45).stdout
    a = np.frombuffer(pcm, '<i2').astype(float)
    if not 16000 <= len(a) <= 480000 or np.std(a) < 30:
        raise ValueError(f'{src.name} requires 1–30 s of audible speech')
    if human and np.mean(abs(a) >= 32767) > .01:
        raise ValueError(f'Rerecord clipped audio for {src.name}')
    with wave.open(str(dst), 'wb') as out:
        out.setparams((1, 2, 16000, 0, 'NONE', 'NONE'))
        out.writeframes(pcm)


def prepare(mode, confirmed=False):
    BACKUP.mkdir(parents=True, exist_ok=True)
    IMPORT.mkdir(parents=True, exist_ok=True)
    labels = AUDIO / 'sources.json'
    previous = json.loads(labels.read_text()) if labels.exists() else {}
    with tempfile.TemporaryDirectory(dir=BACKUP.parent) as tmp:
        updates = {}
        for i in range(1, 15):
            name = f'{i}.wav'
            current, backup = AUDIO/name, BACKUP/name
            if not backup.exists():
                if previous.get(str(i), {}).get('source') == 'human':
                    raise ValueError('Restore missing backups before proceeding')
                shutil.copy2(current, backup)
            if mode == 'restore':
                updates[i] = backup
            elif mode == 'import' and i in TARGETS:
                files = [p for p in IMPORT.glob(f'{i}.*') if p.suffix.lower() in
                         ('.wav','.m4a','.mp3','.flac','.ogg','.webm')]
                if not files:
                    continue
                if len(files) != 1 or not confirmed:
                    raise ValueError('One take per ID and --confirm-consent required')
                converted = Path(tmp)/name
                convert(files[0], converted, True)
                if digest(files[0]) in {digest(p) for p in BACKUP.glob('*.wav')} or digest(converted) in {digest(p) for p in BACKUP.glob('*.wav')}:
                    raise ValueError('Synthetic backup submitted as human')
                updates[i] = converted
        if mode == 'import' and not updates:
            raise ValueError('No numbered takes in private/recordings')
        records = {}
        for i in range(1,15):
            path = AUDIO/f'{i}.wav'
            sha = digest(updates.get(i,path))
            old = previous.get(str(i),{})
            if i in updates and mode == 'import':
                source = 'human'
            elif sha == digest(BACKUP/path.name):
                source = 'synthetic'
            elif sha == old.get('sha256'):
                source = old['source']
            else:
                raise ValueError(f'Untracked audio change for call {i}')
            records[str(i)] = dict(source=source, sha256=sha)
        if len({v['sha256'] for v in records.values()}) != 14:
            raise ValueError('Duplicate audio files')
        for i, path in updates.items():
            shutil.copy2(path, AUDIO/f'{i}.wav')
        labels.write_text(json.dumps(records,indent=2))
        print('Human takes still needed:', [i for i in TARGETS if records[str(i)]['source']!='human'])


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('mode', choices=['backup','import','restore'])
    parser.add_argument('--confirm-consent', action='store_true')
    args = parser.parse_args()
    prepare(args.mode,args.confirm_consent)
